import Link from "next/link";
import { ArrowRight, Calendar, Clock, Sparkles } from "lucide-react";
import { getCompanionById } from "@/data/companions";
import { OCCASION_OPTIONS, TIER_MAP, VENUE_OPTIONS } from "@/data/packages";
import { getEffectiveBookingStatus } from "@/lib/booking-lifecycle";
import {
  formatBookingDate,
  formatDuration,
  formatNGN,
  formatTimeWAT,
} from "@/lib/formatters";
import type { Booking } from "@/types";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { CompanionPortrait } from "@/components/companions/CompanionCard";
import { BookingStatusBadge } from "@/components/portal/BookingStatusBadge";

export function UpcomingBookingCard({ booking }: { booking: Booking }) {
  const companion = getCompanionById(booking.companionId);
  const occasionLabel =
    OCCASION_OPTIONS.find((o) => o.id === booking.occasion)?.label ??
    booking.occasion;
  const venueLabel =
    VENUE_OPTIONS.find((v) => v.id === booking.venuePreference)?.label ??
    booking.venuePreference;

  return (
    <div className="rounded-xl border border-champagne/60 bg-emerald-deep p-6 text-ivory shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-champagne">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Next Upcoming Engagement</span>
        </div>
        <BookingStatusBadge status={getEffectiveBookingStatus(booking)} />
      </div>

      <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
        {companion ? (
          <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-champagne/40 bg-emerald-rich">
            <CompanionPortrait
              src={companion.image}
              name={companion.name}
              tier={companion.tier}
            />
          </div>
        ) : null}

        <div className="flex-1 space-y-2">
          <div>
            <p className="font-mono text-xs text-champagne">{booking.reference}</p>
            <h3 className="font-serif text-2xl font-bold">
              {companion
                ? `${companion.name} — ${companion.occupation}`
                : booking.companionId}
            </h3>
            {companion ? (
              <p className="text-xs text-ivory/75">
                {TIER_MAP[companion.tier].name} • {occasionLabel} ({venueLabel})
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-ivory/85">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-champagne" aria-hidden="true" />
              {formatBookingDate(booking.date)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-champagne" aria-hidden="true" />
              {formatTimeWAT(booking.startTime)} •{" "}
              {formatDuration(booking.durationHours)}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end">
          <div className="sm:text-right">
            <p className="text-[11px] uppercase tracking-wider text-ivory/65">
              Simulated Total
            </p>
            <p className="font-serif text-2xl font-bold tabular-nums text-champagne">
              {formatNGN(booking.total)}
            </p>
          </div>
          <Link
            href={`/portal/bookings/${booking.id}`}
            className={cn(buttonVariants({ variant: "gold", size: "sm" }))}
          >
            <span>Manage Booking</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
