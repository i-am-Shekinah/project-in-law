import type { PrismaClient } from "@/generated/prisma/client";
import { getDb } from "@/lib/db";
import {
  DatabaseUnavailableError,
  NotFoundError,
  ValidationError,
} from "@/lib/services/account-errors";
import { personalProfileUpdateSchema } from "@/lib/validation";
import type { PersonalProfile } from "@/types/account";
import type { CompanionTier, DressCode } from "@/types";

export type AccountProfileDb = Pick<PrismaClient, "profile">;

function serializeProfile(record: {
  id: string;
  userId: string;
  displayName: string;
  preferredTier: string | null;
  preferredDressCode: string;
  createdAt: Date;
  updatedAt: Date;
}): PersonalProfile {
  return {
    id: record.id,
    userId: record.userId,
    displayName: record.displayName,
    preferredTier: (record.preferredTier as CompanionTier | null) ?? null,
    preferredDressCode: record.preferredDressCode as DressCode,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

/**
 * Retrieves the authenticated user's database-backed profile, strictly scoped by userId.
 */
export async function getPersonalProfile(
  userId: string,
  db: AccountProfileDb = getDb()
): Promise<PersonalProfile> {
  if (!userId) {
    throw new ValidationError("Authenticated user ID is required.");
  }

  let record;
  try {
    record = await db.profile.findUnique({
      where: { userId },
    });
  } catch {
    throw new DatabaseUnavailableError();
  }

  if (!record) {
    throw new NotFoundError("Personal profile not found.");
  }

  return serializeProfile(record);
}

/**
 * Validates and updates the authenticated user's database-backed profile.
 */
export async function updatePersonalProfile(
  userId: string,
  rawInput: unknown,
  db: AccountProfileDb = getDb()
): Promise<PersonalProfile> {
  if (!userId) {
    throw new ValidationError("Authenticated user ID is required.");
  }

  const parsed = personalProfileUpdateSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid profile update payload."
    );
  }

  try {
    const result = await db.profile.updateMany({
      where: { userId },
      data: {
        displayName: parsed.data.displayName,
        preferredTier: parsed.data.preferredTier,
        preferredDressCode: parsed.data.preferredDressCode,
      },
    });

    if (result.count === 0) {
      throw new NotFoundError("Personal profile not found.");
    }

    const updated = await db.profile.findUnique({
      where: { userId },
    });

    if (!updated) {
      throw new NotFoundError("Personal profile not found.");
    }

    return serializeProfile(updated);
  } catch (error) {
    if (error instanceof NotFoundError || error instanceof ValidationError) {
      throw error;
    }
    throw new DatabaseUnavailableError();
  }
}
