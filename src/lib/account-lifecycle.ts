import {
  getBookingStartDate,
  getEffectiveBookingStatus,
  isBookingCancellable,
} from "@/lib/booking-lifecycle";
import type { EffectiveBookingStatus } from "@/types";
import type { PersonalBooking } from "@/types/account";

export function getPersonalBookingEffectiveStatus(
  booking: Pick<
    PersonalBooking,
    "status" | "bookingDate" | "startTime" | "durationHours"
  >,
  now: Date = new Date()
): EffectiveBookingStatus {
  return getEffectiveBookingStatus(
    {
      status: booking.status,
      date: booking.bookingDate,
      startTime: booking.startTime,
      durationHours: booking.durationHours,
    },
    now
  );
}

export function isPersonalBookingCancellable(
  booking: Pick<
    PersonalBooking,
    "status" | "bookingDate" | "startTime" | "durationHours"
  >,
  now: Date = new Date()
): boolean {
  return isBookingCancellable(
    {
      status: booking.status,
      date: booking.bookingDate,
      startTime: booking.startTime,
      durationHours: booking.durationHours,
    },
    now
  );
}

export type PersonalBookingDashboardMetrics = {
  totalCount: number;
  upcomingCount: number;
  completedCount: number;
  cancelledCount: number;
  totalHoursBooked: number;
  upcomingBookings: PersonalBooking[];
  completedBookings: PersonalBooking[];
  cancelledBookings: PersonalBooking[];
  nextUpcoming: PersonalBooking | null;
};

export function getPersonalBookingDashboardMetrics(
  bookings: PersonalBooking[],
  now: Date = new Date()
): PersonalBookingDashboardMetrics {
  const upcomingBookings: PersonalBooking[] = [];
  const completedBookings: PersonalBooking[] = [];
  const cancelledBookings: PersonalBooking[] = [];

  for (const booking of bookings) {
    const effective = getPersonalBookingEffectiveStatus(booking, now);
    if (effective === "upcoming") {
      upcomingBookings.push(booking);
    } else if (effective === "completed") {
      completedBookings.push(booking);
    } else {
      cancelledBookings.push(booking);
    }
  }

  const sortedUpcoming = [...upcomingBookings].sort((a, b) => {
    const startA =
      getBookingStartDate({
        date: a.bookingDate,
        startTime: a.startTime,
      })?.getTime() ?? Number.MAX_SAFE_INTEGER;
    const startB =
      getBookingStartDate({
        date: b.bookingDate,
        startTime: b.startTime,
      })?.getTime() ?? Number.MAX_SAFE_INTEGER;
    return startA - startB;
  });

  const totalHoursBooked = bookings
    .filter((b) => getPersonalBookingEffectiveStatus(b, now) !== "cancelled")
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
