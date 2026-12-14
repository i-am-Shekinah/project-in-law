import { config } from "dotenv";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  deriveDisplayName,
  getOrCreateUser,
  syncUserFromIdentity,
  UnauthenticatedError,
  type SyncUserDbClient,
} from "@/lib/auth";
import { disconnectDb, getDb } from "@/lib/db";
import { handleClerkWebhookEvent } from "@/lib/services/clerk-webhook";

config({ path: ".env.local", quiet: true });

const mockAuth = vi.fn();
const mockCurrentUser = vi.fn();

vi.mock("@clerk/nextjs/server", () => ({
  auth: () => mockAuth(),
  currentUser: () => mockCurrentUser(),
}));

describe("Phase 2 identity sync and Clerk webhook lifecycle (unit)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects getOrCreateUser when no authenticated Clerk session exists", async () => {
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });

    await expect(getOrCreateUser()).rejects.toBeInstanceOf(UnauthenticatedError);
    expect(mockCurrentUser).not.toHaveBeenCalled();
  });

  it("derives display names from Clerk identity without using demo persona names", () => {
    expect(
      deriveDisplayName({
        clerkUserId: "user_1",
        email: "ada@example.com",
        firstName: "Ada",
        lastName: "Obi",
      })
    ).toBe("Ada Obi");

    expect(
      deriveDisplayName({
        clerkUserId: "user_2",
        email: "zainab@example.com",
        firstName: null,
        lastName: null,
      })
    ).toBe("zainab");

    const fallback = deriveDisplayName({
      clerkUserId: "user_3",
      email: null,
      firstName: null,
      lastName: null,
    });
    expect(fallback).toBe("Distinguished Client");
    expect(fallback).not.toContain("Princess of Ibadan");
  });

  it("syncs user idempotently and recovers cleanly from a P2002 race", async () => {
    const now = new Date("2026-12-14T10:00:00.000Z");
    const storedUser = {
      id: "usr_1",
      clerkUserId: "clerk_race_1",
      email: "tunde@example.com",
      firstName: "Tunde",
      lastName: "Bakare",
      createdAt: now,
      updatedAt: now,
      profile: {
        id: "prof_1",
        userId: "usr_1",
        displayName: "Tunde Bakare",
        preferredTier: null,
        preferredDressCode: "Traditional Attire",
        createdAt: now,
        updatedAt: now,
      },
    };

    const findUnique = vi
      .fn()
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(storedUser)
      .mockResolvedValueOnce(storedUser);
    const create = vi.fn().mockRejectedValueOnce({ code: "P2002" });

    const fakeDb: SyncUserDbClient = {
      user: {
        findUnique,
        create,
      } as unknown as SyncUserDbClient["user"],
      profile: {
        create: vi.fn(),
        findUnique: vi.fn(),
      } as unknown as SyncUserDbClient["profile"],
    };

    const first = await syncUserFromIdentity(
      {
        clerkUserId: "clerk_race_1",
        email: "tunde@example.com",
        firstName: "Tunde",
        lastName: "Bakare",
      },
      fakeDb
    );

    const second = await syncUserFromIdentity(
      {
        clerkUserId: "clerk_race_1",
        email: "tunde@example.com",
        firstName: "Tunde",
        lastName: "Bakare",
      },
      fakeDb
    );

    expect(first.user.id).toBe("usr_1");
    expect(first.profile.displayName).toBe("Tunde Bakare");
    expect(second.user.id).toBe("usr_1");
    expect(create).toHaveBeenCalledTimes(1);
  });

  it("handles user.deleted idempotently inside a transaction", async () => {
    const deleteUser = vi
      .fn()
      .mockResolvedValueOnce({ count: 1 })
      .mockResolvedValueOnce({ count: 0 });

    const fakeDb = {
      user: {} as never,
      profile: {} as never,
      $transaction: async <T>(
        fn: (tx: unknown) => Promise<T>
      ): Promise<T> =>
        fn({
          user: { deleteMany: deleteUser },
        }),
    } as unknown as Parameters<typeof handleClerkWebhookEvent>[1];

    const deletedResult = await handleClerkWebhookEvent(
      {
        type: "user.deleted",
        data: { id: "clerk_del_1", deleted: true, object: "user" },
        object: "event",
        timestamp: Date.now(),
      } as never,
      fakeDb
    );

    expect(deletedResult).toEqual({
      handled: true,
      type: "user.deleted",
      deleted: true,
    });
    expect(deleteUser).toHaveBeenCalledWith({
      where: { clerkUserId: "clerk_del_1" },
    });

    // Repeat webhook delivery must succeed idempotently
    const repeatResult = await handleClerkWebhookEvent(
      {
        type: "user.deleted",
        data: { id: "clerk_del_1", deleted: true, object: "user" },
        object: "event",
        timestamp: Date.now(),
      } as never,
      fakeDb
    );

    expect(repeatResult).toEqual({
      handled: true,
      type: "user.deleted",
      deleted: false,
    });
  });
});

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDatabaseUrl)(
  "Phase 2 Neon PostgreSQL connectivity & persistence round-trip",
  () => {
    afterAll(async () => {
      await disconnectDb();
    });

    it(
      "connects to Neon, syncs user idempotently, and cascades user.deleted cleanup",
      async () => {
      const db = getDb();
      const clerkId = `test_clerk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      // 1. Connectivity probe
      const ping = await db.$queryRaw<Array<{ ok: number }>>`SELECT 1 AS ok`;
      expect(ping[0]?.ok).toBe(1);

      try {
        // 2. Idempotent user creation
        const first = await syncUserFromIdentity(
          {
            clerkUserId: clerkId,
            email: `${clerkId}@example.com`,
            firstName: "Amara",
            lastName: "Okafor",
          },
          db
        );

        const second = await syncUserFromIdentity(
          {
            clerkUserId: clerkId,
            email: `${clerkId}@example.com`,
            firstName: "Amara",
            lastName: "Okafor",
          },
          db
        );

        expect(second.user.id).toBe(first.user.id);
        expect(second.profile.id).toBe(first.profile.id);
        expect(first.profile.displayName).toBe("Amara Okafor");

        // 3. Create child records across all tables to verify cascade deletion
        const booking = await db.booking.create({
          data: {
            userId: first.user.id,
            bookingReference: `GNNS-TEST-${Date.now()}`,
            companionId: "comp-nathaniel",
            companionNameSnapshot: "Nathaniel",
            companionOccupationSnapshot: "Management Consultant",
            companionTierSnapshot: "devoted",
            occasion: "christmas-dinner",
            venuePreference: "family-home",
            bookingDate: "2026-12-25",
            startTime: "15:00",
            durationHours: 3,
            dressCode: "Traditional Attire",
            interactionPreferences: ["Speak respectfully to elders"],
            hourlyRateSnapshot: 100000,
            addOnTotal: 5000,
            totalPrice: 305000,
            status: "confirmed",
            addOns: {
              create: [
                {
                  addOnId: "family-greetings",
                  nameSnapshot: "Professional Family Greetings",
                  priceSnapshot: 5000,
                },
              ],
            },
          },
        });

        await db.bookingDraft.create({
          data: {
            userId: first.user.id,
            payload: { companionId: "comp-chuka", currentStep: 2 },
          },
        });

        await db.notification.create({
          data: {
            userId: first.user.id,
            title: "Test Confirmation",
            message: "Database persistence test notification.",
            category: "confirmation",
          },
        });

        // 4. Delete via webhook handler and verify full cascade + idempotency
        const deleteRes = await handleClerkWebhookEvent(
          {
            type: "user.deleted",
            data: { id: clerkId, deleted: true, object: "user" },
            object: "event",
            timestamp: Date.now(),
          } as never,
          db
        );
        expect(deleteRes).toEqual({
          handled: true,
          type: "user.deleted",
          deleted: true,
        });

        expect(
          await db.user.findUnique({ where: { id: first.user.id } })
        ).toBeNull();
        expect(
          await db.profile.findUnique({ where: { id: first.profile.id } })
        ).toBeNull();
        expect(
          await db.booking.findUnique({ where: { id: booking.id } })
        ).toBeNull();
        expect(
          await db.bookingAddOn.count({ where: { bookingId: booking.id } })
        ).toBe(0);
        expect(
          await db.bookingDraft.count({ where: { userId: first.user.id } })
        ).toBe(0);
        expect(
          await db.notification.count({ where: { userId: first.user.id } })
        ).toBe(0);
      } finally {
        // Safety cleanup in case an assertion failed mid-test
        await db.user.deleteMany({ where: { clerkUserId: clerkId } });
      }
    },
    60_000
    );
  }
);
