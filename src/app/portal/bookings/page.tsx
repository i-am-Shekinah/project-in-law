"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CalendarX, PlusCircle } from "lucide-react";
import { getCompanionById } from "@/data/companions";
import { OCCASION_OPTIONS } from "@/data/packages";
import { useHydrated } from "@/hooks/use-hydrated";
import { getEffectiveBookingStatus } from "@/lib/booking-lifecycle";
import { formatDuration, formatNGN, formatShortDate } from "@/lib/formatters";
import { useAppStore } from "@/store/app-store";
import type { EffectiveBookingStatus } from "@/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { BookingStatusBadge } from "@/components/portal/BookingStatusBadge";

type FilterTab = "all" | EffectiveBookingStatus;

const TABS: Array<{ id: FilterTab; label: string }> = [
  { id: "all", label: "All" },
  { id: "upcoming", label: "Upcoming" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

export default function PortalBookingsPage() {
  const hydrated = useHydrated();
  const bookings = useAppStore((s) => s.bookings);
  const [filter, setFilter] = React.useState<FilterTab>("all");

  const filteredBookings = React.useMemo(() => {
    if (filter === "all") return bookings;
    return bookings.filter((b) => getEffectiveBookingStatus(b) === filter);
  }, [bookings, filter]);

  if (!hydrated) {
    return <div className="h-72 animate-pulse rounded-xl bg-neutral-soft" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Badge variant="ivory">Simulated History</Badge>
          <h1 className="mt-2 font-serif text-3xl font-bold text-emerald-deep">
            My Fictional Bookings
          </h1>
          <p className="text-sm text-muted-foreground">
            Inspect receipts, upcoming appearances, and cancelled reservations.
          </p>
        </div>

        <Link
          href="/book"
          className={cn(buttonVariants({ variant: "default" }), "shrink-0")}
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          <span>New Booking</span>
        </Link>
      </div>

      <div
        role="tablist"
        aria-label="Filter bookings by status"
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
                "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer",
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
            No bookings in this view
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Switch tabs above or configure a new fictional Christmas appearance.
          </p>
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
                  const companion = getCompanionById(booking.companionId);
                  const occasion =
                    OCCASION_OPTIONS.find((o) => o.id === booking.occasion)
                      ?.label ?? booking.occasion;
                  return (
                    <tr key={booking.id} className="hover:bg-ivory/40">
                      <td className="px-5 py-4 font-mono text-xs font-semibold text-emerald-deep">
                        {booking.reference}
                      </td>
                      <td className="px-5 py-4 font-medium text-charcoal">
                        {companion?.name ?? booking.companionId}
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">
                        {occasion}
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">
                        {formatShortDate(booking.date)}
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">
                        {formatDuration(booking.durationHours)}
                      </td>
                      <td className="px-5 py-4 font-semibold tabular-nums text-emerald-deep">
                        {formatNGN(booking.total)}
                      </td>
                      <td className="px-5 py-4">
                        <BookingStatusBadge
                          status={getEffectiveBookingStatus(booking)}
                        />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/portal/bookings/${booking.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-deep hover:underline"
                        >
                          <span>Details</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="divide-y divide-neutral-soft md:hidden">
            {filteredBookings.map((booking) => {
              const companion = getCompanionById(booking.companionId);
              const occasion =
                OCCASION_OPTIONS.find((o) => o.id === booking.occasion)?.label ??
                booking.occasion;

              return (
                <div key={booking.id} className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-emerald-deep">
                      {booking.reference}
                    </span>
                    <BookingStatusBadge
                      status={getEffectiveBookingStatus(booking)}
                    />
                  </div>
                  <div>
                    <p className="font-serif text-lg font-semibold text-emerald-deep">
                      {companion?.name ?? booking.companionId}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {occasion} • {formatShortDate(booking.date)} •{" "}
                      {formatDuration(booking.durationHours)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-serif text-base font-bold tabular-nums text-emerald-deep">
                      {formatNGN(booking.total)}
                    </span>
                    <Link
                      href={`/portal/bookings/${booking.id}`}
                      className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                    >
                      View Details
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
