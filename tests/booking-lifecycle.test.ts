import { describe, expect, it } from "vitest";
import {
  getBookingDashboardMetrics,
  getEffectiveBookingStatus,
  isBookingCancellable,
} from "@/lib/booking-lifecycle";
import type { Booking } from "@/types";

function makeBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: "bk-1",
    reference: "GNNS-2026-TEST1",
    companionId: "comp-nathaniel",
    occasion: "christmas-dinner",
    date: "2026-12-25",
    startTime: "15:00",
    durationHours: 6,
    venuePreference: "family-home",
    addOnIds: [],
    addOns: [],
    dressCode: "Traditional Attire",
    interactionPreferences: ["Speak respectfully to elders"],
    hourlyRate: 100000,
    addOnTotal: 0,
    total: 600000,
    status: "confirmed",
    createdAt: "2026-12-08T10:30:00.000Z",
    isDemo: true,
    ...overrides,
  };
}

describe("booking lifecycle and Africa/Lagos expiry calculations", () => {
  it("classifies a future confirmed booking as upcoming", () => {
    const booking = makeBooking({
      date: "2026-12-25",
      startTime: "15:00",
      durationHours: 6,
      status: "confirmed",
    });
    const now = new Date("2026-12-25T13:00:00.000Z"); // 14:00 WAT (before 15:00 WAT)

    expect(getEffectiveBookingStatus(booking, now)).toBe("upcoming");
    expect(isBookingCancellable(booking, now)).toBe(true);
  });

  it("keeps an active in-progress booking as upcoming until full duration elapses", () => {
    const booking = makeBooking({
      date: "2026-12-25",
      startTime: "15:00",
      durationHours: 6, // ends 21:00 WAT = 20:00 UTC
      status: "confirmed",
    });
    const midEngagement = new Date("2026-12-25T19:59:00.000Z"); // 20:59 WAT

    expect(getEffectiveBookingStatus(booking, midEngagement)).toBe("upcoming");
    expect(isBookingCancellable(booking, midEngagement)).toBe(true);
  });

  it("treats an expired confirmed booking as completed without mutating the record", () => {
    const booking = makeBooking({
      date: "2026-12-25",
      startTime: "15:00",
      durationHours: 6, // ends 21:00 WAT = 20:00 UTC
      status: "confirmed",
    });
    const afterEnd = new Date("2026-12-25T20:00:00.000Z"); // 21:00 WAT

    expect(getEffectiveBookingStatus(booking, afterEnd)).toBe("completed");
    expect(isBookingCancellable(booking, afterEnd)).toBe(false);
    expect(booking.status).toBe("confirmed");
  });

  it("handles 24-hour bookings spanning across midnight in Africa/Lagos", () => {
    const booking = makeBooking({
      date: "2026-12-25",
      startTime: "20:00",
      durationHours: 24, // ends 2026-12-26 20:00 WAT = 19:00 UTC
      status: "confirmed",
    });

    const nextMorning = new Date("2026-12-26T10:00:00.000Z"); // 11:00 WAT
    const after24Hours = new Date("2026-12-26T19:05:00.000Z"); // 20:05 WAT

    expect(getEffectiveBookingStatus(booking, nextMorning)).toBe("upcoming");
    expect(getEffectiveBookingStatus(booking, after24Hours)).toBe("completed");
  });

  it("keeps dashboard metrics aligned with filtered lifecycle buckets", () => {
    const bookings: Booking[] = [
      makeBooking({
        id: "b-future",
        date: "2026-12-25",
        startTime: "15:00",
        durationHours: 6,
        status: "confirmed",
      }),
      makeBooking({
        id: "b-expired-confirmed",
        date: "2026-12-10",
        startTime: "12:00",
        durationHours: 3,
        status: "confirmed",
      }),
      makeBooking({
        id: "b-completed",
        date: "2026-12-06",
        startTime: "09:30",
        durationHours: 3,
        status: "completed",
      }),
      makeBooking({
        id: "b-cancelled",
        date: "2026-12-28",
        startTime: "18:00",
        durationHours: 12,
        status: "cancelled",
      }),
    ];

    const now = new Date("2026-12-11T12:00:00.000Z");
    const metrics = getBookingDashboardMetrics(bookings, now);

    expect(metrics.totalCount).toBe(4);
    expect(metrics.upcomingCount).toBe(1);
    expect(metrics.completedCount).toBe(2);
    expect(metrics.cancelledCount).toBe(1);
    expect(metrics.totalHoursBooked).toBe(12); // 6 + 3 + 3 (excludes cancelled 12h)
    expect(metrics.nextUpcoming?.id).toBe("b-future");
  });
});
