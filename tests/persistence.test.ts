import { describe, expect, it } from "vitest";
import {
  INITIAL_BOOKING_DRAFT,
  INITIAL_CUSTOMER,
  SEED_BOOKINGS,
  SEED_NOTIFICATIONS,
} from "@/data/seed";
import { migrateAndValidatePersistedState } from "@/lib/persistence-schema";
import { safeLocalStorage } from "@/lib/storage";

describe("persisted storage validation and migration", () => {
  it("falls back cleanly to seed defaults when persisted payload is malformed or primitive", () => {
    expect(migrateAndValidatePersistedState(null)).toEqual({
      customer: INITIAL_CUSTOMER,
      bookings: SEED_BOOKINGS,
      draft: INITIAL_BOOKING_DRAFT,
      notifications: SEED_NOTIFICATIONS,
    });

    expect(migrateAndValidatePersistedState("corrupted-string")).toEqual({
      customer: INITIAL_CUSTOMER,
      bookings: SEED_BOOKINGS,
      draft: INITIAL_BOOKING_DRAFT,
      notifications: SEED_NOTIFICATIONS,
    });
  });

  it("migrates legacy v1 bookings without addOns array while preserving historical totals", () => {
    const legacyBooking = {
      id: "bk-legacy-1",
      reference: "GNNS-2026-LEG01",
      companionId: "comp-nathaniel",
      occasion: "christmas-dinner",
      date: "2026-12-25",
      startTime: "15:00",
      durationHours: 3,
      venuePreference: "family-home",
      addOnIds: ["gift-presentation", "family-greetings"],
      dressCode: "Traditional Attire",
      interactionPreferences: ["Speak respectfully to elders"],
      hourlyRate: 100000,
      addOnTotal: 20000,
      total: 320000,
      status: "confirmed",
      createdAt: "2026-12-01T10:00:00.000Z",
      isDemo: true,
    };

    const migrated = migrateAndValidatePersistedState({
      customer: INITIAL_CUSTOMER,
      bookings: [legacyBooking],
      draft: INITIAL_BOOKING_DRAFT,
      notifications: SEED_NOTIFICATIONS,
    });

    expect(migrated.bookings).toHaveLength(1);
    expect(migrated.bookings[0].addOns).toEqual([
      {
        id: "gift-presentation",
        name: "Premium Gift Presentation",
        price: 15000,
      },
      {
        id: "family-greetings",
        name: "Professional Family Greetings",
        price: 5000,
      },
    ]);
    expect(migrated.bookings[0].total).toBe(320000);
  });

  it("salvages valid bookings while filtering out individually corrupted entries", () => {
    const validBooking = SEED_BOOKINGS[0];
    const corruptedBooking = {
      id: "bk-bad",
      reference: "BAD",
      date: "2026-02-30", // impossible calendar date
      total: "not-a-number",
    };

    const result = migrateAndValidatePersistedState({
      customer: { bad: true },
      bookings: [validBooking, corruptedBooking],
      draft: { currentStep: 999 },
      notifications: [{ bad: true }],
    });

    expect(result.customer).toEqual(INITIAL_CUSTOMER);
    expect(result.bookings).toEqual([validBooking]);
    expect(result.draft).toEqual(INITIAL_BOOKING_DRAFT);
    expect(result.notifications).toEqual(SEED_NOTIFICATIONS);
  });

  it("handles unavailable or throwing window.localStorage safely without SSR crashes", () => {
    // In Node without window, safeLocalStorage must return null / no-op safely
    expect(safeLocalStorage.getItem("gnns-app-v1")).toBeNull();
    expect(() => safeLocalStorage.setItem("gnns-app-v1", "{}")).not.toThrow();
    expect(() => safeLocalStorage.removeItem("gnns-app-v1")).not.toThrow();

    // Simulate throwing browser localStorage
    const originalWindow = (globalThis as { window?: unknown }).window;
    Object.defineProperty(globalThis, "window", {
      value: {
        localStorage: {
          getItem: () => {
            throw new Error("SecurityError");
          },
          setItem: () => {
            throw new Error("QuotaExceededError");
          },
          removeItem: () => {
            throw new Error("SecurityError");
          },
        },
      },
      writable: true,
      configurable: true,
    });

    try {
      expect(safeLocalStorage.getItem("gnns-app-v1")).toBeNull();
      expect(() => safeLocalStorage.setItem("gnns-app-v1", "{}")).not.toThrow();
      expect(() => safeLocalStorage.removeItem("gnns-app-v1")).not.toThrow();
    } finally {
      if (originalWindow === undefined) {
        delete (globalThis as { window?: unknown }).window;
      } else {
        Object.defineProperty(globalThis, "window", {
          value: originalWindow,
          writable: true,
          configurable: true,
        });
      }
    }
  });
});
