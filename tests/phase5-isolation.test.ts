import { config } from "dotenv";
import { NextRequest } from "next/server";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  INITIAL_CUSTOMER,
  SEED_BOOKINGS,
  SEED_NOTIFICATIONS,
} from "@/data/seed";
import { loadProtectedAccount, syncUserFromIdentity } from "@/lib/auth";
import { disconnectDb, getDb } from "@/lib/db";
import { listPersonalBookings } from "@/lib/services/account-bookings";
import { listPersonalNotifications } from "@/lib/services/account-notifications";
import { handleClerkWebhookEvent } from "@/lib/services/clerk-webhook";
import { GET as getAccountBookingsRoute } from "@/app/api/account/bookings/route";
import { GET as getAccountProfileRoute } from "@/app/api/account/profile/route";
import { GET as getAccountNotificationsRoute } from "@/app/api/account/notifications/route";
import PersonalAccountOverviewPage from "@/app/account/page";

config({ path: ".env.local", quiet: true });

const mockAuth = vi.fn();
const mockAuthProtect = vi.fn();
const mockCurrentUser = vi.fn();

vi.mock("@clerk/nextjs/server", () => {
  const authFn = Object.assign(() => mockAuth(), {
    protect: () => mockAuthProtect(),
  });
  return {
    auth: authFn,
    currentUser: () => mockCurrentUser(),
  };
});

describe("Phase 5 demo vs personal isolation and regression guards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("never falls back to demo data when the database is unavailable for /account", async () => {
    mockAuthProtect.mockResolvedValue({ userId: "clerk_outage_1" });
    mockAuth.mockResolvedValue({
      isAuthenticated: true,
      userId: "clerk_outage_1",
    });

    const originalDbUrl = process.env.DATABASE_URL;
    await disconnectDb();
    delete process.env.DATABASE_URL;

    try {
      const accountResult = await loadProtectedAccount();
      expect(accountResult.ok).toBe(false);

      const resBookings = await getAccountBookingsRoute();
      expect(resBookings.status).toBe(503);
      const bookingsBody = await resBookings.json();
      expect(JSON.stringify(bookingsBody)).not.toContain("Princess of Ibadan");
      expect(JSON.stringify(bookingsBody)).not.toContain("GNNS-2026-XMAS1");

      const resProfile = await getAccountProfileRoute();
      expect(resProfile.status).toBe(503);

      const resNotifs = await getAccountNotificationsRoute();
      expect(resNotifs.status).toBe(503);

      // Server page component renders error state instead of throwing or showing demo data
      const pageElement = await PersonalAccountOverviewPage();
      const serializedPage = JSON.stringify(pageElement);
      expect(serializedPage).not.toContain("Princess of Ibadan");
      expect(serializedPage).not.toContain("GNNS-2026-XMAS1");
    } finally {
      if (originalDbUrl !== undefined) {
        process.env.DATABASE_URL = originalDbUrl;
      }
      await disconnectDb();
    }
  });

  it("enforces auth.protect() on /account page before loading any account data", async () => {
    const redirectError = new Error("NEXT_REDIRECT:/sign-in");
    mockAuthProtect.mockRejectedValue(redirectError);

    await expect(PersonalAccountOverviewPage()).rejects.toThrow(
      "NEXT_REDIRECT:/sign-in"
    );
    expect(mockAuth).not.toHaveBeenCalled();
  });

  it("keeps demo seed data independent and free of Clerk/database coupling", async () => {
    expect(INITIAL_CUSTOMER.displayName).toBe("Princess of Ibadan");
    expect(SEED_BOOKINGS.every((b) => b.isDemo === true)).toBe(true);
    expect(SEED_NOTIFICATIONS.length).toBeGreaterThan(0);

    // Ensure malformed/unauthenticated /api/account requests cannot leak demo data
    mockAuth.mockResolvedValue({ isAuthenticated: false, userId: null });
    const req = new NextRequest("http://localhost/api/account/bookings");
    expect(req.method).toBe("GET");
    const res = await getAccountBookingsRoute();
    expect(res.status).toBe(401);
  });
});

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);

describe.skipIf(!hasDatabaseUrl)(
  "Phase 5 database-backed personal accounts never receive demo seed records",
  () => {
    afterAll(async () => {
      await disconnectDb();
    });

    it(
      "provisions new personal users with empty bookings and notifications and no Princess of Ibadan profile",
      async () => {
        const db = getDb();
        const clerkId = `test_p5_iso_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

        try {
          const account = await syncUserFromIdentity(
            {
              clerkUserId: clerkId,
              email: `${clerkId}@example.com`,
              firstName: "Folake",
              lastName: "Williams",
            },
            db
          );

          expect(account.profile.displayName).toBe("Folake Williams");
          expect(account.profile.displayName).not.toBe(
            INITIAL_CUSTOMER.displayName
          );

          const [bookings, notifications] = await Promise.all([
            listPersonalBookings(account.user.id, db),
            listPersonalNotifications(account.user.id, db),
          ]);

          expect(bookings).toEqual([]);
          expect(notifications).toEqual([]);

          const seedIdsInDb = await db.booking.count({
            where: {
              bookingReference: {
                in: SEED_BOOKINGS.map((b) => b.reference),
              },
            },
          });
          expect(seedIdsInDb).toBe(0);
        } finally {
          await handleClerkWebhookEvent(
            {
              type: "user.deleted",
              data: { id: clerkId, deleted: true, object: "user" },
              object: "event",
              timestamp: Date.now(),
            } as never,
            db
          );
        }
      },
      60_000
    );
  }
);
