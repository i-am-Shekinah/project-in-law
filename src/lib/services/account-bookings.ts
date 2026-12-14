import type { PrismaClient } from "@/generated/prisma/client";
import { getDb } from "@/lib/db";
import {
  DatabaseUnavailableError,
  ValidationError,
} from "@/lib/services/account-errors";
import { resourceIdSchema } from "@/lib/validation";
import type {
  PersonalBooking,
  PersonalBookingAddOnSnapshot,
} from "@/types/account";
import type {
  BookingStatus,
  CompanionTier,
  DressCode,
  InteractionPreference,
  Occasion,
  VenuePreference,
} from "@/types";

export type AccountBookingDb = Pick<PrismaClient, "booking">;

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

function serializeBookingAddOn(record: RawBookingRecord["addOns"][number]): PersonalBookingAddOnSnapshot {
  return {
    id: record.id,
    addOnId: record.addOnId,
    nameSnapshot: record.nameSnapshot,
    priceSnapshot: record.priceSnapshot,
    createdAt: record.createdAt.toISOString(),
  };
}

export function serializePersonalBooking(record: RawBookingRecord): PersonalBooking {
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
