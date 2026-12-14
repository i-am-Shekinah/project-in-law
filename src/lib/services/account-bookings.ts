import crypto from "node:crypto";
import { ADD_ONS } from "@/data/addons";
import { COMPANIONS } from "@/data/companions";
import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import { isPersonalBookingCancellable } from "@/lib/account-lifecycle";
import { getDb } from "@/lib/db";
import { calculateBookingPricing } from "@/lib/pricing";
import {
  ConflictError,
  DatabaseUnavailableError,
  NotFoundError,
  ValidationError,
} from "@/lib/services/account-errors";
import {
  personalBookingCreateSchema,
  resourceIdSchema,
} from "@/lib/validation";
import type {
  AddOn,
  BookingStatus,
  Companion,
  CompanionTier,
  DressCode,
  InteractionPreference,
  Occasion,
  VenuePreference,
} from "@/types";
import type {
  PersonalBooking,
  PersonalBookingAddOnSnapshot,
} from "@/types/account";

export type AccountBookingDb = Pick<PrismaClient, "booking">;

export type AccountBookingWriteDb = Pick<
  PrismaClient,
  "booking" | "$transaction"
>;

type RawBookingRecord = {
  id: string;
  userId: string;
  bookingReference: string;
  companionId: string;
  companionNameSnapshot: string;
  companionOccupationSnapshot: string;
  companionTierSnapshot: string;
  occasion: string;
  venuePreference: string;
  bookingDate: string;
  startTime: string;
  durationHours: number;
  dressCode: string;
  interactionPreferences: unknown;
  hourlyRateSnapshot: number;
  addOnTotal: number;
  totalPrice: number;
  status: string;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
  addOns: Array<{
    id: string;
    addOnId: string;
    nameSnapshot: string;
    priceSnapshot: number;
    createdAt: Date;
  }>;
};

function serializeBookingAddOn(
  record: RawBookingRecord["addOns"][number]
): PersonalBookingAddOnSnapshot {
  return {
    id: record.id,
    addOnId: record.addOnId,
    nameSnapshot: record.nameSnapshot,
    priceSnapshot: record.priceSnapshot,
    createdAt: record.createdAt.toISOString(),
  };
}

export function serializePersonalBooking(
  record: RawBookingRecord
): PersonalBooking {
  const interactionPreferences = Array.isArray(record.interactionPreferences)
    ? (record.interactionPreferences.filter(
        (item): item is InteractionPreference => typeof item === "string"
      ) as InteractionPreference[])
    : [];

  return {
    id: record.id,
    userId: record.userId,
    bookingReference: record.bookingReference,
    companionId: record.companionId,
    companionNameSnapshot: record.companionNameSnapshot,
    companionOccupationSnapshot: record.companionOccupationSnapshot,
    companionTierSnapshot: record.companionTierSnapshot as CompanionTier,
    occasion: record.occasion as Occasion,
    venuePreference: record.venuePreference as VenuePreference,
    bookingDate: record.bookingDate,
    startTime: record.startTime,
    durationHours: record.durationHours,
    dressCode: record.dressCode as DressCode,
    interactionPreferences,
    hourlyRateSnapshot: record.hourlyRateSnapshot,
    addOnTotal: record.addOnTotal,
    totalPrice: record.totalPrice,
    status: record.status as BookingStatus,
    notes: record.notes,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
    addOns: record.addOns.map(serializeBookingAddOn),
  };
}

const REFERENCE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateServerBookingReference(): string {
  const bytes = crypto.randomBytes(5);
  let suffix = "";
  for (let i = 0; i < 5; i += 1) {
    suffix += REFERENCE_ALPHABET[bytes[i]! % REFERENCE_ALPHABET.length];
  }
  return `GNNS-2026-${suffix}`;
}

function isUniqueConstraintError(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    return error.code === "P2002";
  }
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

/**
 * Lists all personal bookings belonging exclusively to the given userId.
 */
export async function listPersonalBookings(
  userId: string,
  db: AccountBookingDb = getDb()
): Promise<PersonalBooking[]> {
  if (!userId) {
    throw new ValidationError("Authenticated user ID is required.");
  }

  try {
    const records = await db.booking.findMany({
      where: { userId },
      include: {
        addOns: {
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return records.map(serializePersonalBooking);
  } catch {
    throw new DatabaseUnavailableError();
  }
}

/**
 * Retrieves a single personal booking scoped strictly to both bookingId and userId.
 * Returns null when the booking does not exist or belongs to another user.
 */
export async function getPersonalBookingById(
  userId: string,
  bookingId: string,
  db: AccountBookingDb = getDb()
): Promise<PersonalBooking | null> {
  if (!userId) {
    throw new ValidationError("Authenticated user ID is required.");
  }

  const parsedId = resourceIdSchema.safeParse(bookingId);
  if (!parsedId.success) {
    return null;
  }

  try {
    const record = await db.booking.findFirst({
      where: {
        id: parsedId.data,
        userId,
      },
      include: {
        addOns: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    return record ? serializePersonalBooking(record) : null;
  } catch {
    throw new DatabaseUnavailableError();
  }
}

export type CreatePersonalBookingResult = {
  booking: PersonalBooking;
  idempotentReplay: boolean;
};

/**
 * Validates booking input, recalculates pricing from trusted server catalogues,
 * and transactionally persists the Booking, BookingAddOn snapshots, and Notifications.
 */
export async function createPersonalBooking(
  userId: string,
  rawInput: unknown,
  db: AccountBookingWriteDb = getDb(),
  catalogs: { companions?: Companion[]; addOns?: AddOn[] } = {}
): Promise<CreatePersonalBookingResult> {
  if (!userId) {
    throw new ValidationError("Authenticated user ID is required.");
  }

  const parsed = personalBookingCreateSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid booking details."
    );
  }

  const input = parsed.data;
  const companions = catalogs.companions ?? COMPANIONS;
  const addOnCatalog = catalogs.addOns ?? ADD_ONS;

  const companion = companions.find((c) => c.id === input.companionId);
  if (!companion) {
    throw new ValidationError("Selected gentleman was not found.");
  }

  const validAddOnIds = new Set(addOnCatalog.map((item) => item.id));
  const uniqueRequestedAddOnIds = Array.from(new Set(input.addOnIds));
  for (const addOnId of uniqueRequestedAddOnIds) {
    if (!validAddOnIds.has(addOnId)) {
      throw new ValidationError(`Unknown booking add-on: ${addOnId}.`);
    }
  }

  const pricing = calculateBookingPricing(
    companion.hourlyRate,
    input.durationHours,
    uniqueRequestedAddOnIds,
    addOnCatalog
  );

  const normalizedNotes =
    input.notes && input.notes.trim().length > 0 ? input.notes.trim() : null;
  const idempotencyKey = input.idempotencyKey ?? null;

  if (idempotencyKey) {
    try {
      const existing = await db.booking.findUnique({
        where: {
          userId_idempotencyKey: {
            userId,
            idempotencyKey,
          },
        },
        include: {
          addOns: {
            orderBy: { createdAt: "asc" },
          },
        },
      });
      if (existing) {
        return {
          booking: serializePersonalBooking(existing),
          idempotentReplay: true,
        };
      }
    } catch {
      throw new DatabaseUnavailableError();
    }
  }

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const bookingReference = generateServerBookingReference();

    try {
      const created = await db.$transaction(
        async (tx) => {
          const booking = await tx.booking.create({
            data: {
              userId,
              bookingReference,
              companionId: companion.id,
              companionNameSnapshot: companion.name,
              companionOccupationSnapshot: companion.occupation,
              companionTierSnapshot: companion.tier,
              occasion: input.occasion,
              venuePreference: input.venuePreference,
              bookingDate: input.date,
              startTime: input.startTime,
              durationHours: pricing.durationHours,
              dressCode: input.dressCode,
              interactionPreferences: input.interactionPreferences,
              hourlyRateSnapshot: pricing.hourlyRate,
              addOnTotal: pricing.addOnSubtotal,
              totalPrice: pricing.total,
              status: "confirmed",
              notes: normalizedNotes,
              idempotencyKey,
              addOns: {
                create: pricing.addOns.map((addon) => ({
                  addOnId: addon.id,
                  nameSnapshot: addon.name,
                  priceSnapshot: addon.price,
                })),
              },
            },
            include: {
              addOns: {
                orderBy: { createdAt: "asc" },
              },
            },
          });

          await tx.notification.createMany({
            data: [
              {
                userId,
                title: "Booking Confirmation Ready",
                message: `Reference ${bookingReference} with ${companion.name} is saved to your personal account. Please prepare your family.`,
                category: "confirmation",
              },
              {
                userId,
                title: "Your Christmas Gentleman Has Been Assigned",
                message: `${companion.name} (${companion.occupation}) has accepted your fictional December itinerary.`,
                category: "assignment",
              },
            ],
          });

          await tx.bookingDraft.deleteMany({
            where: { userId },
          });

          return booking;
        },
        { maxWait: 10_000, timeout: 20_000 }
      );

      return {
        booking: serializePersonalBooking(created),
        idempotentReplay: false,
      };
    } catch (error) {
      if (isUniqueConstraintError(error)) {
        if (idempotencyKey) {
          const replayed = await db.booking.findUnique({
            where: {
              userId_idempotencyKey: {
                userId,
                idempotencyKey,
              },
            },
            include: {
              addOns: {
                orderBy: { createdAt: "asc" },
              },
            },
          });
          if (replayed) {
            return {
              booking: serializePersonalBooking(replayed),
              idempotentReplay: true,
            };
          }
        }
        // Retry with a fresh bookingReference if reference collided
        continue;
      }

      throw new DatabaseUnavailableError();
    }
  }

  throw new ConflictError(
    "Unable to generate a unique booking reference. Please try again."
  );
}

/**
 * Cancels an upcoming confirmed personal booking owned by userId inside a transaction,
 * preserving the record in booking history and recording a cancellation notification.
 */
export async function cancelPersonalBooking(
  userId: string,
  bookingId: string,
  db: AccountBookingWriteDb = getDb()
): Promise<PersonalBooking> {
  if (!userId) {
    throw new ValidationError("Authenticated user ID is required.");
  }

  const parsedId = resourceIdSchema.safeParse(bookingId);
  if (!parsedId.success) {
    throw new ValidationError("Invalid booking identifier.");
  }

  try {
    return await db.$transaction(
      async (tx) => {
        const existing = await tx.booking.findFirst({
          where: {
            id: parsedId.data,
            userId,
          },
          include: {
            addOns: {
              orderBy: { createdAt: "asc" },
            },
          },
        });

        if (!existing) {
          throw new NotFoundError("Booking not found.");
        }

        const serialized = serializePersonalBooking(existing);
        if (!isPersonalBookingCancellable(serialized)) {
          throw new ConflictError(
            "Only upcoming confirmed bookings can be cancelled."
          );
        }

        const updatedCount = await tx.booking.updateMany({
          where: {
            id: existing.id,
            userId,
            status: "confirmed",
          },
          data: {
            status: "cancelled",
          },
        });

        if (updatedCount.count === 0) {
          throw new ConflictError(
            "Only upcoming confirmed bookings can be cancelled."
          );
        }

        await tx.notification.create({
          data: {
            userId,
            title: "Booking Cancelled",
            message: `Personal booking ${existing.bookingReference} with ${existing.companionNameSnapshot} has been marked as cancelled.`,
            category: "cancellation",
          },
        });

        const refreshed = await tx.booking.findFirst({
          where: {
            id: existing.id,
            userId,
          },
          include: {
            addOns: {
              orderBy: { createdAt: "asc" },
            },
          },
        });

        if (!refreshed) {
          throw new NotFoundError("Booking not found.");
        }

        return serializePersonalBooking(refreshed);
      },
      { maxWait: 10_000, timeout: 20_000 }
    );
  } catch (error) {
    if (
      error instanceof NotFoundError ||
      error instanceof ConflictError ||
      error instanceof ValidationError
    ) {
      throw error;
    }
    throw new DatabaseUnavailableError();
  }
}
