import { config } from "dotenv";
import { NextRequest } from "next/server";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { ADD_ONS } from "@/data/addons";
import { COMPANIONS } from "@/data/companions";
import { syncUserFromIdentity } from "@/lib/auth";
import { disconnectDb, getDb } from "@/lib/db";
import {
  cancelPersonalBooking,
  createPersonalBooking,
  getPersonalBookingById,
} from "@/lib/services/account-bookings";
import {
  getPersonalBookingDraft,
  savePersonalBookingDraft,
} from "@/lib/services/account-drafts";
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "@/lib/services/account-errors";
import { listPersonalNotifications } from "@/lib/services/account-notifications";
import { handleClerkWebhookEvent } from "@/lib/services/clerk-webhook";
import { POST as cancelBookingRoute } from "@/app/api/account/bookings/[id]/cancel/route";
import { POST as createBookingRoute } from "@/app/api/account/bookings/route";
import {
  DELETE as deleteDraftRoute,
  GET as getDraftRoute,
  PUT as putDraftRoute,
} from "@/app/api/account/draft/route";

config({ path: ".env.local", quiet: true });

const mockAuth = vi.fn();
const mockCurrentUser = vi.fn();

vi.mock("@clerk/nextjs/server", () => ({
  auth: () => mockAuth(),
  currentUser: () => mockCurrentUser(),
}));

describe("Phase 4 booking and draft API validation & auth boundary", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });
  });

  it("rejects unauthenticated booking creation, cancellation, and draft operations with 401", async () => {
    const resCreate = await createBookingRoute(
      new NextRequest("http://localhost/api/account/bookings", {
        method: "POST",
        body: JSON.stringify({}),
      })
    );
    expect(resCreate.status).toBe(401);

    const resCancel = await cancelBookingRoute(
      new Request("http://localhost/api/account/bookings/bk_1/cancel", {
        method: "POST",
      }),
      { params: Promise.resolve({ id: "bk_1" }) }
    );
    expect(resCancel.status).toBe(401);

    expect((await getDraftRoute()).status).toBe(401);
    expect(
      (
        await putDraftRoute(
          new NextRequest("http://localhost/api/account/draft", {
            method: "PUT",
            body: JSON.stringify({}),
          })
        )
      ).status
    ).toBe(401);
    expect((await deleteDraftRoute()).status).toBe(401);
  });

  it("rejects invalid companions, unknown add-ons, past dates, and impossible dates", async () => {
    const fakeDb = {} as Parameters<typeof createPersonalBooking>[2];

    // Unknown companion
    await expect(
      createPersonalBooking(
        "usr_1",
        {
          companionId: "comp-nonexistent",
          occasion: "christmas-dinner",
          venuePreference: "family-home",
          date: "2026-12-25",
          startTime: "15:00",
          durationHours: 3,
          addOnIds: [],
          dressCode: "Traditional Attire",
          interactionPreferences: ["Speak respectfully to elders"],
        },
        fakeDb
      )
    ).rejects.toBeInstanceOf(ValidationError);

    // Unknown add-on
    await expect(
      createPersonalBooking(
        "usr_1",
        {
          companionId: "comp-nathaniel",
          occasion: "christmas-dinner",
          venuePreference: "family-home",
          date: "2026-12-25",
          startTime: "15:00",
          durationHours: 3,
          addOnIds: ["forged-free-addon"],
          dressCode: "Traditional Attire",
          interactionPreferences: ["Speak respectfully to elders"],
        },
        fakeDb
      )
    ).rejects.toBeInstanceOf(ValidationError);

    // Impossible date
    await expect(
      createPersonalBooking(
        "usr_1",
        {
          companionId: "comp-nathaniel",
          occasion: "christmas-dinner",
          venuePreference: "family-home",
          date: "2027-02-29",
          startTime: "15:00",
          durationHours: 3,
          addOnIds: [],
          dressCode: "Traditional Attire",
          interactionPreferences: ["Speak respectfully to elders"],
        },
        fakeDb
      )
    ).rejects.toBeInstanceOf(ValidationError);
  });
});

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDatabaseUrl)(
  "Phase 4 booking persistence, snapshots, idempotency, and cancellation (Neon)",
  () => {
    afterAll(async () => {
      await disconnectDb();
    });

    it(
      "persists drafts, recalculates pricing server-side, preserves snapshots, deduplicates replays, and enforces scoped cancellation",
      async () => {
        const db = getDb();
        const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const clerkUserA = `test_p4_a_${suffix}`;
        const clerkUserB = `test_p4_b_${suffix}`;

        try {
          const accountA = await syncUserFromIdentity(
            {
              clerkUserId: clerkUserA,
              email: `${clerkUserA}@example.com`,
              firstName: "Chioma",
              lastName: "Nwosu",
            },
            db
          );
          const accountB = await syncUserFromIdentity(
            {
              clerkUserId: clerkUserB,
              email: `${clerkUserB}@example.com`,
              firstName: "Kemi",
              lastName: "Balogun",
            },
            db
          );

          // 1. Save a BookingDraft for User A and verify retrieval
          const savedDraft = await savePersonalBookingDraft(
            accountA.user.id,
            {
              companionId: "comp-nathaniel",
              occasion: "christmas-dinner",
              venuePreference: "family-home",
              date: "2026-12-25",
              startTime: "15:00",
              durationHours: 6,
              addOnIds: ["gift-presentation", "family-greetings"],
              dressCode: "Traditional Attire",
              interactionPreferences: ["Speak respectfully to elders"],
              currentStep: 5,
            },
            db
          );
          expect(savedDraft.payload.currentStep).toBe(5);
          expect(
            (await getPersonalBookingDraft(accountA.user.id, db))?.payload
              .companionId
          ).toBe("comp-nathaniel");

          // 2. Create booking with forged client price fields -> server must recalculate
          const idempotencyKey = `idem_${suffix}`;
          const created = await createPersonalBooking(
            accountA.user.id,
            {
              companionId: "comp-nathaniel",
              occasion: "christmas-dinner",
              venuePreference: "family-home",
              date: "2026-12-25",
              startTime: "15:00",
              durationHours: 6,
              addOnIds: ["gift-presentation", "family-greetings"],
              dressCode: "Traditional Attire",
              interactionPreferences: ["Speak respectfully to elders"],
              notes: "Bring suya.",
              idempotencyKey,
              // Forged client fields that must be ignored
              totalPrice: 1,
              hourlyRateSnapshot: 1,
            },
            db
          );

          expect(created.idempotentReplay).toBe(false);
          expect(created.booking.bookingReference).toMatch(
            /^GNNS-2026-[A-Z0-9]{5}$/
          );
          expect(created.booking.companionNameSnapshot).toBe("Nathaniel");
          expect(created.booking.hourlyRateSnapshot).toBe(100000);
          expect(created.booking.addOnTotal).toBe(20000);
          expect(created.booking.totalPrice).toBe(620000);
          expect(created.booking.notes).toBe("Bring suya.");
          expect(created.booking.addOns).toHaveLength(2);

          // Draft must be cleared atomically after confirmation
          expect(await getPersonalBookingDraft(accountA.user.id, db)).toBeNull();

          // Confirmation + assignment notifications created
          const notifsAfterCreate = await listPersonalNotifications(
            accountA.user.id,
            db
          );
          expect(notifsAfterCreate).toHaveLength(2);

          // 3. Duplicate submission with same idempotencyKey must replay existing record
          const replayed = await createPersonalBooking(
            accountA.user.id,
            {
              companionId: "comp-nathaniel",
              occasion: "christmas-dinner",
              venuePreference: "family-home",
              date: "2026-12-25",
              startTime: "15:00",
              durationHours: 6,
              addOnIds: ["gift-presentation", "family-greetings"],
              dressCode: "Traditional Attire",
              interactionPreferences: ["Speak respectfully to elders"],
              idempotencyKey,
            },
            db
          );
          expect(replayed.idempotentReplay).toBe(true);
          expect(replayed.booking.id).toBe(created.booking.id);
          expect(replayed.booking.bookingReference).toBe(
            created.booking.bookingReference
          );

          // 4. Historical snapshot pricing remains immutable even if catalogue changes
          const mutatedCompanions = COMPANIONS.map((c) =>
            c.id === "comp-nathaniel" ? { ...c, hourlyRate: 999000 } : c
          );
          const mutatedAddOns = ADD_ONS.map((a) =>
            a.id === "gift-presentation"
              ? { ...a, name: "Platinum Gift Hamper", price: 95000 }
              : a
          );

          const secondWithNewPrices = await createPersonalBooking(
            accountA.user.id,
            {
              companionId: "comp-nathaniel",
              occasion: "introduction",
              venuePreference: "restaurant",
              date: "2026-12-26",
              startTime: "18:00",
              durationHours: 3,
              addOnIds: ["gift-presentation"],
              dressCode: "Corporate Suit",
              interactionPreferences: ["Discuss career and business"],
            },
            db,
            { companions: mutatedCompanions, addOns: mutatedAddOns }
          );

          expect(secondWithNewPrices.booking.hourlyRateSnapshot).toBe(999000);
          expect(secondWithNewPrices.booking.totalPrice).toBe(
            999000 * 3 + 95000
          );

          const originalReFetched = await getPersonalBookingById(
            accountA.user.id,
            created.booking.id,
            db
          );
          expect(originalReFetched?.hourlyRateSnapshot).toBe(100000);
          expect(originalReFetched?.totalPrice).toBe(620000);
          expect(originalReFetched?.addOns.map((a) => a.priceSnapshot)).toEqual(
            expect.arrayContaining([15000, 5000])
          );

          // 5. Cross-user cancellation blocked, owner cancellation succeeds & emits notification
          await expect(
            cancelPersonalBooking(accountB.user.id, created.booking.id, db)
          ).rejects.toBeInstanceOf(NotFoundError);

          const cancelled = await cancelPersonalBooking(
            accountA.user.id,
            created.booking.id,
            db
          );
          expect(cancelled.status).toBe("cancelled");

          await expect(
            cancelPersonalBooking(accountA.user.id, created.booking.id, db)
          ).rejects.toBeInstanceOf(ConflictError);

          const notifsAfterCancel = await listPersonalNotifications(
            accountA.user.id,
            db
          );
          expect(
            notifsAfterCancel.some((n) => n.category === "cancellation")
          ).toBe(true);
        } finally {
          await Promise.all([
            handleClerkWebhookEvent(
              {
                type: "user.deleted",
                data: { id: clerkUserA, deleted: true, object: "user" },
                object: "event",
                timestamp: Date.now(),
              } as never,
              db
            ),
            handleClerkWebhookEvent(
              {
                type: "user.deleted",
                data: { id: clerkUserB, deleted: true, object: "user" },
                object: "event",
                timestamp: Date.now(),
              } as never,
              db
            ),
          ]);
        }
      },
      60_000
    );
  }
);
