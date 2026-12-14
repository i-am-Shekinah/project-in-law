"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CalendarX } from "lucide-react";
import { OCCASION_OPTIONS } from "@/data/packages";
import { formatDuration, formatNGN, formatShortDate } from "@/lib/formatters";
import { getPersonalBookingEffectiveStatus } from "@/lib/account-lifecycle";
import { cn } from "@/lib/utils";
import type { EffectiveBookingStatus } from "@/types";
import type { PersonalBooking } from "@/types/account";
import { BookingStatusBadge } from "@/components/portal/BookingStatusBadge";
import { buttonVariants } from "@/components/ui/button";

type FilterTab = "all" | EffectiveBookingStatus;

const TABS: Array<{ id: FilterTab; label: string }> = [
  { id: "all", label: "All" },
  { id: "upcoming", label: "Upcoming" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

export function AccountBookingsClient({
  bookings,
}: {
  bookings: PersonalBooking[];
}) {
  const [filter, setFilter] = React.useState<FilterTab>("all");

  const filteredBookings = React.useMemo(() => {
    if (filter === "all") return bookings;
    return bookings.filter(
      (b) => getPersonalBookingEffectiveStatus(b) === filter
    );
  }, [bookings, filter]);

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Filter personal bookings by status"
        className="flex flex-wrap gap-2"
      >
        {TABS.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.id)}
              className={cn(
                "cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "border-emerald-deep bg-emerald-deep text-ivory"
                  : "border-beige-muted bg-white text-charcoal hover:bg-neutral-soft"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filteredBookings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-beige-muted bg-white p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-ivory text-emerald-deep">
            <CalendarX className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-serif text-xl font-semibold text-emerald-deep">
            {bookings.length === 0
              ? "No bookings saved to your account yet"
              : "No bookings in this view"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {bookings.length === 0
              ? "Configure a gentleman in the booking wizard and confirm to save your first personal receipt."
              : "Switch tabs above or schedule a new Christmas appearance."}
          </p>
          <div className="mt-5">
            <Link href="/book" className={cn(buttonVariants({ variant: "gold" }))}>
              Book a Gentleman
            </Link>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-beige-muted bg-white shadow-xs">
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-beige-muted bg-ivory/70 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">Reference</th>
                  <th className="px-5 py-3.5">Companion</th>
                  <th className="px-5 py-3.5">Occasion</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Duration</th>
                  <th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-soft">
                {filteredBookings.map((booking) => {
                  const occasion =
                    OCCASION_OPTIONS.find((o) => o.id === booking.occasion)
                      ?.label ?? booking.occasion;
                  return (
                    <tr key={booking.id} className="hover:bg-ivory/40">
                      <td className="px-5 py-4 font-mono text-xs font-semibold text-emerald-deep">
                        {booking.bookingReference}
                      </td>
                      <td className="px-5 py-4 font-medium text-charcoal">
                        {booking.companionNameSnapshot}
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">
                        {occasion}
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">
                        {formatShortDate(booking.bookingDate)}
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">
                        {formatDuration(booking.durationHours)}
                      </td>
                      <td className="px-5 py-4 font-semibold tabular-nums text-emerald-deep">
                        {formatNGN(booking.totalPrice)}
                      </td>
                      <td className="px-5 py-4">
                        <BookingStatusBadge
                          status={getPersonalBookingEffectiveStatus(booking)}
                        />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/account/bookings/${booking.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-deep hover:underline"
                        >
                          <span>Receipt</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-neutral-soft md:hidden">
            {filteredBookings.map((booking) => {
              const occasion =
                OCCASION_OPTIONS.find((o) => o.id === booking.occasion)
                  ?.label ?? booking.occasion;
              return (
                <div key={booking.id} className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-emerald-deep">
                      {booking.bookingReference}
                    </span>
                    <BookingStatusBadge
                      status={getPersonalBookingEffectiveStatus(booking)}
                    />
                  </div>
                  <div>
                    <p className="font-serif text-lg font-semibold text-emerald-deep">
                      {booking.companionNameSnapshot}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {occasion} • {formatShortDate(booking.bookingDate)} •{" "}
                      {formatDuration(booking.durationHours)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-serif text-base font-bold tabular-nums text-emerald-deep">
                      {formatNGN(booking.totalPrice)}
                    </span>
                    <Link
                      href={`/account/bookings/${booking.id}`}
                      className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                    >
                      View Receipt
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
