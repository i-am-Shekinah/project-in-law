import { config } from "dotenv";
import { NextRequest } from "next/server";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { syncUserFromIdentity } from "@/lib/auth";
import { disconnectDb, getDb } from "@/lib/db";
import { getPersonalBookingDashboardMetrics } from "@/lib/account-lifecycle";
import {
  getPersonalBookingById,
  listPersonalBookings,
} from "@/lib/services/account-bookings";
import {
  DatabaseUnavailableError,
  NotFoundError,
  ValidationError,
} from "@/lib/services/account-errors";
import {
  listPersonalNotifications,
  markAllPersonalNotificationsRead,
  markPersonalNotificationRead,
} from "@/lib/services/account-notifications";
import {
  getPersonalProfile,
  updatePersonalProfile,
} from "@/lib/services/account-profile";
import { handleClerkWebhookEvent } from "@/lib/services/clerk-webhook";
import { GET as getBookingsRoute } from "@/app/api/account/bookings/route";
import { GET as getBookingDetailRoute } from "@/app/api/account/bookings/[id]/route";
import { POST as markAllNotifsRoute } from "@/app/api/account/notifications/read-all/route";
import { POST as markNotifRoute } from "@/app/api/account/notifications/read/route";
import { GET as getNotifsRoute } from "@/app/api/account/notifications/route";
import {
  GET as getProfileRoute,
  PATCH as patchProfileRoute,
} from "@/app/api/account/profile/route";

config({ path: ".env.local", quiet: true });

const mockAuth = vi.fn();
const mockCurrentUser = vi.fn();

vi.mock("@clerk/nextjs/server", () => ({
  auth: () => mockAuth(),
  currentUser: () => mockCurrentUser(),
}));

describe("Phase 3 API route authorization and error handling", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });
  });

  it("rejects all protected /api/account endpoints with 401 when unauthenticated", async () => {
    const resProfileGet = await getProfileRoute();
    expect(resProfileGet.status).toBe(401);

    const resProfilePatch = await patchProfileRoute(
      new NextRequest("http://localhost/api/account/profile", {
        method: "PATCH",
        body: JSON.stringify({
          displayName: "Unauthorized",
          preferredTier: null,
          preferredDressCode: "Traditional Attire",
        }),
      })
    );
    expect(resProfilePatch.status).toBe(401);

    const resBookings = await getBookingsRoute();
    expect(resBookings.status).toBe(401);

    const resBookingDetail = await getBookingDetailRoute(
      new Request("http://localhost/api/account/bookings/bk_1"),
      { params: Promise.resolve({ id: "bk_1" }) }
    );
    expect(resBookingDetail.status).toBe(401);

    const resNotifs = await getNotifsRoute();
    expect(resNotifs.status).toBe(401);

    const resMarkNotif = await markNotifRoute(
      new NextRequest("http://localhost/api/account/notifications/read", {
        method: "POST",
        body: JSON.stringify({ notificationId: "notif_1" }),
      })
    );
    expect(resMarkNotif.status).toBe(401);

    const resMarkAll = await markAllNotifsRoute();
    expect(resMarkAll.status).toBe(401);
  });

  it("validates profile and notification inputs and classifies DB failures without demo fallback", async () => {
    const failingProfileDb = {
      profile: {
        findUnique: vi.fn().mockRejectedValue(new Error("ECONNREFUSED")),
        updateMany: vi.fn().mockRejectedValue(new Error("ECONNREFUSED")),
      },
    } as unknown as Parameters<typeof getPersonalProfile>[1];

    await expect(
      getPersonalProfile("usr_1", failingProfileDb)
    ).rejects.toBeInstanceOf(DatabaseUnavailableError);

    await expect(
      updatePersonalProfile(
        "usr_1",
        {
          displayName: "A", // too short
          preferredTier: null,
          preferredDressCode: "Traditional Attire",
        },
        failingProfileDb
      )
    ).rejects.toBeInstanceOf(ValidationError);

    const failingBookingDb = {
      booking: {
        findMany: vi.fn().mockRejectedValue(new Error("DB down")),
        findFirst: vi.fn().mockRejectedValue(new Error("DB down")),
      },
    } as unknown as Parameters<typeof listPersonalBookings>[1];

    await expect(
      listPersonalBookings("usr_1", failingBookingDb)
    ).rejects.toBeInstanceOf(DatabaseUnavailableError);

    const failingNotifDb = {
      notification: {
        findMany: vi.fn().mockRejectedValue(new Error("DB down")),
        findFirst: vi.fn(),
        updateMany: vi.fn(),
      },
    } as unknown as Parameters<typeof listPersonalNotifications>[1];

    await expect(
      listPersonalNotifications("usr_1", failingNotifDb)
    ).rejects.toBeInstanceOf(DatabaseUnavailableError);

    await expect(
      markPersonalNotificationRead("usr_1", "", failingNotifDb)
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it("computes personal dashboard metrics using Africa/Lagos lifecycle rules", () => {
    const now = new Date("2026-12-11T12:00:00.000Z");
    const metrics = getPersonalBookingDashboardMetrics(
      [
        {
          id: "pb_1",
          userId: "u1",
          bookingReference: "GNNS-2026-P001",
          companionId: "comp-nathaniel",
          companionNameSnapshot: "Nathaniel",
          companionOccupationSnapshot: "Management Consultant",
          companionTierSnapshot: "devoted",
          occasion: "christmas-dinner",
          venuePreference: "family-home",
          bookingDate: "2026-12-25",
          startTime: "15:00",
          durationHours: 6,
          dressCode: "Traditional Attire",
          interactionPreferences: ["Speak respectfully to elders"],
          hourlyRateSnapshot: 100000,
          addOnTotal: 0,
          totalPrice: 600000,
          status: "confirmed",
          notes: null,
          createdAt: "2026-12-10T10:00:00.000Z",
          updatedAt: "2026-12-10T10:00:00.000Z",
          addOns: [],
        },
        {
          id: "pb_2",
          userId: "u1",
          bookingReference: "GNNS-2026-P002",
          companionId: "comp-chuka",
          companionNameSnapshot: "Chuka",
          companionOccupationSnapshot: "Software Developer",
          companionTierSnapshot: "nonchalant",
          occasion: "ex-revenge",
          venuePreference: "somewhere-dramatic",
          bookingDate: "2026-12-09",
          startTime: "18:00",
          durationHours: 3,
          dressCode: "Smart Casual",
          interactionPreferences: ["Remain mysterious and sophisticated"],
          hourlyRateSnapshot: 5000,
          addOnTotal: 0,
          totalPrice: 15000,
          status: "cancelled",
          notes: null,
          createdAt: "2026-12-08T10:00:00.000Z",
          updatedAt: "2026-12-08T10:00:00.000Z",
          addOns: [],
        },
      ],
      now
    );

    expect(metrics.totalCount).toBe(2);
    expect(metrics.upcomingCount).toBe(1);
    expect(metrics.cancelledCount).toBe(1);
    expect(metrics.totalHoursBooked).toBe(6);
    expect(metrics.nextUpcoming?.id).toBe("pb_1");
  });
});

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDatabaseUrl)(
  "Phase 3 two-user isolation against Neon PostgreSQL",
  () => {
    afterAll(async () => {
      await disconnectDb();
    });

    it(
      "enforces strict user scoping across bookings, profiles, and notifications",
      async () => {
        const db = getDb();
        const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const clerkUserA = `test_iso_a_${suffix}`;
        const clerkUserB = `test_iso_b_${suffix}`;

        try {
          const accountA = await syncUserFromIdentity(
            {
              clerkUserId: clerkUserA,
              email: `${clerkUserA}@example.com`,
              firstName: "Ngozi",
              lastName: "Adeyemi",
            },
            db
          );
          const accountB = await syncUserFromIdentity(
            {
              clerkUserId: clerkUserB,
              email: `${clerkUserB}@example.com`,
              firstName: "Zainab",
              lastName: "Bello",
            },
            db
          );

          const bookingA = await db.booking.create({
            data: {
              userId: accountA.user.id,
              bookingReference: `GNNS-ISO-A-${suffix}`,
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
              addOnTotal: 0,
              totalPrice: 300000,
              status: "confirmed",
            },
          });

          const bookingB = await db.booking.create({
            data: {
              userId: accountB.user.id,
              bookingReference: `GNNS-ISO-B-${suffix}`,
              companionId: "comp-alexander",
              companionNameSnapshot: "Alexander",
              companionOccupationSnapshot: "Venture Capitalist",
              companionTierSnapshot: "ceo",
              occasion: "introduction",
              venuePreference: "restaurant",
              bookingDate: "2026-12-27",
              startTime: "18:00",
              durationHours: 3,
              dressCode: "Corporate Suit",
              interactionPreferences: ["Discuss career and business"],
              hourlyRateSnapshot: 1000000,
              addOnTotal: 0,
              totalPrice: 3000000,
              status: "confirmed",
            },
          });

          const notifA = await db.notification.create({
            data: {
              userId: accountA.user.id,
              title: "User A Alert",
              message: "Belongs to User A.",
              category: "confirmation",
            },
          });

          const notifB = await db.notification.create({
            data: {
              userId: accountB.user.id,
              title: "User B Secret Alert",
              message: "Belongs strictly to User B.",
              category: "assignment",
            },
          });

          // 1. Booking isolation
          const bookingsForA = await listPersonalBookings(accountA.user.id, db);
          expect(bookingsForA.map((b) => b.id)).toEqual([bookingA.id]);
          expect(
            await getPersonalBookingById(accountA.user.id, bookingB.id, db)
          ).toBeNull();
          expect(
            await getPersonalBookingById(accountB.user.id, bookingB.id, db)
          ).not.toBeNull();

          // 2. Profile isolation
          const updatedProfileA = await updatePersonalProfile(
            accountA.user.id,
            {
              displayName: "Chief Ngozi",
              preferredTier: "ceo",
              preferredDressCode: "Corporate Suit",
            },
            db
          );
          expect(updatedProfileA.displayName).toBe("Chief Ngozi");

          const profileB = await getPersonalProfile(accountB.user.id, db);
          expect(profileB.displayName).toBe("Zainab Bello");
          expect(profileB.preferredTier).toBeNull();

          // 3. Notification isolation
          const notifsForA = await listPersonalNotifications(
            accountA.user.id,
            db
          );
          expect(notifsForA.map((n) => n.id)).toEqual([notifA.id]);

          await expect(
            markPersonalNotificationRead(accountA.user.id, notifB.id, db)
          ).rejects.toBeInstanceOf(NotFoundError);

          await markAllPersonalNotificationsRead(accountA.user.id, db);
          const notifsForB = await listPersonalNotifications(
            accountB.user.id,
            db
          );
          expect(notifsForB[0]?.readAt).toBeNull();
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
