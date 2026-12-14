import { auth, currentUser } from "@clerk/nextjs/server";
import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import { getDb } from "@/lib/db";
import { DatabaseUnavailableError } from "@/lib/services/account-errors";
import type {
  AuthenticatedAccountUser,
  PersonalProfile,
  PersonalUser,
} from "@/types/account";
import type { CompanionTier, DressCode } from "@/types";

export class UnauthenticatedError extends Error {
  readonly status = 401;

  constructor(message = "Authentication required.") {
    super(message);
    this.name = "UnauthenticatedError";
  }
}

export type TrustedClerkIdentity = {
  clerkUserId: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  username?: string | null;
};

const DEFAULT_DISPLAY_NAME = "Distinguished Client";
const DEFAULT_DRESS_CODE: DressCode = "Traditional Attire";

/**
 * Derives an initial display name from trusted Clerk identity fields without using demo persona names.
 */
export function deriveDisplayName(identity: TrustedClerkIdentity): string {
  const fullName = [identity.firstName, identity.lastName]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join(" ")
    .trim();

  if (fullName) {
    return fullName.slice(0, 50);
  }

  if (identity.username && identity.username.trim()) {
    return identity.username.trim().slice(0, 50);
  }

  if (identity.email && identity.email.includes("@")) {
    const localPart = identity.email.split("@")[0]?.trim();
    if (localPart && localPart.length >= 2) {
      return localPart.slice(0, 50);
    }
  }

  return DEFAULT_DISPLAY_NAME;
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

function serializeUserRecord(record: {
  id: string;
  clerkUserId: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  createdAt: Date;
  updatedAt: Date;
}): PersonalUser {
  return {
    id: record.id,
    clerkUserId: record.clerkUserId,
    email: record.email,
    firstName: record.firstName,
    lastName: record.lastName,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

function serializeProfileRecord(record: {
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

export type SyncUserDbClient = Pick<PrismaClient, "user" | "profile">;

/**
 * Idempotently finds or creates the application User and Profile for a trusted Clerk identity.
 * Safe against concurrent first-request races via P2002 fallback re-read.
 */
export async function syncUserFromIdentity(
  identity: TrustedClerkIdentity,
  db: SyncUserDbClient = getDb()
): Promise<AuthenticatedAccountUser> {
  const existing = await db.user.findUnique({
    where: { clerkUserId: identity.clerkUserId },
    include: { profile: true },
  });

  if (existing) {
    if (existing.profile) {
      return {
        user: serializeUserRecord(existing),
        profile: serializeProfileRecord(existing.profile),
      };
    }

    try {
      const createdProfile = await db.profile.create({
        data: {
          userId: existing.id,
          displayName: deriveDisplayName(identity),
          preferredTier: null,
          preferredDressCode: DEFAULT_DRESS_CODE,
        },
      });
      return {
        user: serializeUserRecord(existing),
        profile: serializeProfileRecord(createdProfile),
      };
    } catch (error) {
      if (!isUniqueConstraintError(error)) {
        throw error;
      }
      const refetchedProfile = await db.profile.findUnique({
        where: { userId: existing.id },
      });
      if (!refetchedProfile) {
        throw error;
      }
      return {
        user: serializeUserRecord(existing),
        profile: serializeProfileRecord(refetchedProfile),
      };
    }
  }

  try {
    const created = await db.user.create({
      data: {
        clerkUserId: identity.clerkUserId,
        email: identity.email,
        firstName: identity.firstName,
        lastName: identity.lastName,
        profile: {
          create: {
            displayName: deriveDisplayName(identity),
            preferredTier: null,
            preferredDressCode: DEFAULT_DRESS_CODE,
          },
        },
      },
      include: { profile: true },
    });

    return {
      user: serializeUserRecord(created),
      profile: serializeProfileRecord(created.profile!),
    };
  } catch (error) {
    if (!isUniqueConstraintError(error)) {
      throw error;
    }

    const raced = await db.user.findUnique({
      where: { clerkUserId: identity.clerkUserId },
      include: { profile: true },
    });

    if (!raced) {
      throw error;
    }

    if (raced.profile) {
      return {
        user: serializeUserRecord(raced),
        profile: serializeProfileRecord(raced.profile),
      };
    }

    const profile = await db.profile.create({
      data: {
        userId: raced.id,
        displayName: deriveDisplayName(identity),
        preferredTier: null,
        preferredDressCode: DEFAULT_DRESS_CODE,
      },
    });

    return {
      user: serializeUserRecord(raced),
      profile: serializeProfileRecord(profile),
    };
  }
}

/**
 * Resolves the authenticated Clerk session on the server and idempotently returns
 * or creates the corresponding application User and Profile.
 */
export async function getOrCreateUser(): Promise<AuthenticatedAccountUser> {
  const { isAuthenticated, userId } = await auth();
  if (!isAuthenticated || !userId) {
    throw new UnauthenticatedError();
  }

  let db: PrismaClient;
  let existing;
  try {
    db = getDb();
    existing = await db.user.findUnique({
      where: { clerkUserId: userId },
      include: { profile: true },
    });
  } catch {
    throw new DatabaseUnavailableError();
  }

  if (existing && existing.profile) {
    return {
      user: serializeUserRecord(existing),
      profile: serializeProfileRecord(existing.profile),
    };
  }

  const clerkUser = await currentUser();
  if (!clerkUser || clerkUser.id !== userId) {
    throw new UnauthenticatedError("Unable to resolve Clerk user identity.");
  }

  const primaryEmail =
    clerkUser.emailAddresses.find(
      (entry) => entry.id === clerkUser.primaryEmailAddressId
    )?.emailAddress ??
    clerkUser.emailAddresses[0]?.emailAddress ??
    null;

  try {
    return await syncUserFromIdentity(
      {
        clerkUserId: userId,
        email: primaryEmail,
        firstName: clerkUser.firstName ?? null,
        lastName: clerkUser.lastName ?? null,
        username: clerkUser.username ?? null,
      },
      db
    );
  } catch (error) {
    if (error instanceof UnauthenticatedError) {
      throw error;
    }
    throw new DatabaseUnavailableError();
  }
}

export type ProtectedAccountLoadResult =
  | { ok: true; account: AuthenticatedAccountUser }
  | { ok: false; error: string };

/**
 * Enforces Clerk authentication on Server Component pages (`auth.protect()`)
 * and resolves the database-backed user without falling back to demo data.
 */
export async function loadProtectedAccount(): Promise<ProtectedAccountLoadResult> {
  await auth.protect();

  try {
    const account = await getOrCreateUser();
    return { ok: true, account };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Unable to load your personal account right now.",
    };
  }
}
