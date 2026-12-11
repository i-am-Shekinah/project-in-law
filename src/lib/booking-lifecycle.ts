import { addHours } from "date-fns";
import { TZDate } from "@date-fns/tz";
import { LAGOS_TIMEZONE } from "@/lib/constants";
import type { Booking, EffectiveBookingStatus } from "@/types";

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidCalendarDate(dateStr: string): boolean {
  const match = DATE_RE.exec(dateStr);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;

  const candidate = new TZDate(year, month - 1, day, 12, 0, 0, LAGOS_TIMEZONE);
  return (
    candidate.getFullYear() === year &&
    candidate.getMonth() === month - 1 &&
    candidate.getDate() === day
  );
}

export function isValidTimeString(timeStr: string): boolean {
  return TIME_RE.test(timeStr);
}

export function parseLagosDateTime(
  dateStr: string,
  timeStr: string
): TZDate | null {
  if (!isValidCalendarDate(dateStr) || !isValidTimeString(timeStr)) {
    return null;
  }

  const [year, month, day] = dateStr.split("-").map(Number);
  const [hours, minutes] = timeStr.split(":").map(Number);

  return new TZDate(year, month - 1, day, hours, minutes, 0, LAGOS_TIMEZONE);
}

export function getBookingStartDate(
  booking: Pick<Booking, "date" | "startTime">
): TZDate | null {
  return parseLagosDateTime(booking.date, booking.startTime);
}

export function getBookingEndDate(
  booking: Pick<Booking, "date" | "startTime" | "durationHours">
): TZDate | null {
  const start = getBookingStartDate(booking);
  if (!start || booking.durationHours <= 0) return null;
  return new TZDate(addHours(start, booking.durationHours), LAGOS_TIMEZONE);
}

export function getEffectiveBookingStatus(
  booking: Pick<Booking, "status" | "date" | "startTime" | "durationHours">,
  now: Date = new Date()
): EffectiveBookingStatus {
  if (booking.status === "cancelled") {
    return "cancelled";
  }
  if (booking.status === "completed") {
    return "completed";
  }

  const endDate = getBookingEndDate(booking);
  if (!endDate) {
    return "completed";
  }

  return now.getTime() >= endDate.getTime() ? "completed" : "upcoming";
}

export function isBookingUpcoming(
  booking: Pick<Booking, "status" | "date" | "startTime" | "durationHours">,
  now: Date = new Date()
): boolean {
  return getEffectiveBookingStatus(booking, now) === "upcoming";
}

export function isBookingCompleted(
  booking: Pick<Booking, "status" | "date" | "startTime" | "durationHours">,
  now: Date = new Date()
): boolean {
  return getEffectiveBookingStatus(booking, now) === "completed";
}

export function isBookingCancellable(
  booking: Pick<Booking, "status" | "date" | "startTime" | "durationHours">,
  now: Date = new Date()
): boolean {
  return (
    booking.status === "confirmed" &&
    getEffectiveBookingStatus(booking, now) === "upcoming"
  );
}

export type BookingDashboardMetrics = {
  totalCount: number;
  upcomingCount: number;
  completedCount: number;
  cancelledCount: number;
  totalHoursBooked: number;
  upcomingBookings: Booking[];
  completedBookings: Booking[];
  cancelledBookings: Booking[];
  nextUpcoming: Booking | null;
};

export function getBookingDashboardMetrics(
  bookings: Booking[],
  now: Date = new Date()
): BookingDashboardMetrics {
  const upcomingBookings: Booking[] = [];
  const completedBookings: Booking[] = [];
  const cancelledBookings: Booking[] = [];

  for (const booking of bookings) {
    const effective = getEffectiveBookingStatus(booking, now);
    if (effective === "upcoming") {
      upcomingBookings.push(booking);
    } else if (effective === "completed") {
      completedBookings.push(booking);
    } else {
      cancelledBookings.push(booking);
    }
  }

  const sortedUpcoming = [...upcomingBookings].sort((a, b) => {
    const startA = getBookingStartDate(a)?.getTime() ?? Number.MAX_SAFE_INTEGER;
    const startB = getBookingStartDate(b)?.getTime() ?? Number.MAX_SAFE_INTEGER;
    return startA - startB;
  });

  const totalHoursBooked = bookings
    .filter((b) => getEffectiveBookingStatus(b, now) !== "cancelled")
    .reduce((sum, b) => sum + b.durationHours, 0);

  return {
    totalCount: bookings.length,
    upcomingCount: upcomingBookings.length,
    completedCount: completedBookings.length,
    cancelledCount: cancelledBookings.length,
    totalHoursBooked,
    upcomingBookings: sortedUpcoming,
    completedBookings,
    cancelledBookings,
    nextUpcoming: sortedUpcoming[0] ?? null,
  };
}
