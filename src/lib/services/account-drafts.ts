import type { PrismaClient } from "@/generated/prisma/client";
import { getDb } from "@/lib/db";
import { persistedDraftSchema } from "@/lib/persistence-schema";
import {
  DatabaseUnavailableError,
  ValidationError,
} from "@/lib/services/account-errors";
import type { BookingDraft } from "@/types";
import type { PersonalBookingDraft } from "@/types/account";

export type AccountDraftDb = Pick<PrismaClient, "bookingDraft">;

function serializeDraft(record: {
  id: string;
  userId: string;
  payload: unknown;
  createdAt: Date;
  updatedAt: Date;
}): PersonalBookingDraft | null {
  const parsed = persistedDraftSchema.safeParse(record.payload);
  if (!parsed.success) {
    return null;
  }

  return {
    id: record.id,
    userId: record.userId,
    payload: parsed.data,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

/**
 * Retrieves the authenticated user's persisted booking draft, if any.
 */
export async function getPersonalBookingDraft(
  userId: string,
  db: AccountDraftDb = getDb()
): Promise<PersonalBookingDraft | null> {
  if (!userId) {
    throw new ValidationError("Authenticated user ID is required.");
  }

  try {
    const record = await db.bookingDraft.findUnique({
      where: { userId },
    });
    return record ? serializeDraft(record) : null;
  } catch {
    throw new DatabaseUnavailableError();
  }
}

/**
 * Validates and saves the authenticated user's active booking draft.
 */
export async function savePersonalBookingDraft(
  userId: string,
  rawDraft: unknown,
  db: AccountDraftDb = getDb()
): Promise<PersonalBookingDraft> {
  if (!userId) {
    throw new ValidationError("Authenticated user ID is required.");
  }

  const parsed = persistedDraftSchema.safeParse(rawDraft);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid booking draft payload."
    );
  }

  const payload: BookingDraft = parsed.data;

  try {
    const saved = await db.bookingDraft.upsert({
      where: { userId },
      create: {
        userId,
        payload,
      },
      update: {
        payload,
      },
    });

    const serialized = serializeDraft(saved);
    if (!serialized) {
      throw new ValidationError("Unable to store invalid booking draft.");
    }
    return serialized;
  } catch (error) {
    if (error instanceof ValidationError) {
      throw error;
    }
    throw new DatabaseUnavailableError();
  }
}

/**
 * Clears any saved booking draft belonging to the authenticated user.
 */
export async function deletePersonalBookingDraft(
  userId: string,
  db: AccountDraftDb = getDb()
): Promise<void> {
  if (!userId) {
    throw new ValidationError("Authenticated user ID is required.");
  }

  try {
    await db.bookingDraft.deleteMany({
      where: { userId },
    });
  } catch {
    throw new DatabaseUnavailableError();
  }
}
