import { OCCASION_OPTIONS, TIER_MAP, VENUE_OPTIONS } from "@/data/packages";
import { BRAND } from "@/lib/constants";
import {
  formatBookingDate,
  formatDuration,
  formatNGN,
  formatTimeWAT,
} from "@/lib/formatters";
import { getPersonalBookingEffectiveStatus } from "@/lib/account-lifecycle";
import type { PersonalBooking } from "@/types/account";
import { BookingStatusBadge } from "@/components/portal/BookingStatusBadge";
import { Separator } from "@/components/ui/separator";

export function PersonalBookingReceipt({
  booking,
  customerName,
}: {
  booking: PersonalBooking;
  customerName: string;
}) {
  const tierMeta = TIER_MAP[booking.companionTierSnapshot];
  const occasionLabel =
    OCCASION_OPTIONS.find((o) => o.id === booking.occasion)?.label ??
    booking.occasion;
  const venueLabel =
    VENUE_OPTIONS.find((v) => v.id === booking.venuePreference)?.label ??
    booking.venuePreference;
  const effectiveStatus = getPersonalBookingEffectiveStatus(booking);
  const serviceSubtotal = booking.hourlyRateSnapshot * booking.durationHours;

  return (
    <div className="print-receipt space-y-6 rounded-xl border border-beige-muted bg-white p-6 shadow-xs sm:p-8">
      <div className="flex flex-col justify-between gap-4 border-b border-beige-muted pb-6 sm:flex-row sm:items-start">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne">
            Official Personal Souvenir Receipt
          </p>
          <h2 className="font-serif text-2xl font-bold text-emerald-deep">
            {BRAND.name}
          </h2>
          <p className="text-xs text-muted-foreground">
            Client: <strong className="text-charcoal">{customerName}</strong>
          </p>
        </div>

        <div className="space-y-1.5 sm:text-right">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            Booking Reference
          </p>
          <p className="font-mono text-base font-bold text-emerald-deep">
            {booking.bookingReference}
          </p>
          <div>
            <BookingStatusBadge status={effectiveStatus} />
          </div>
        </div>
      </div>

      <div className="grid gap-6 text-sm sm:grid-cols-2">
        <div className="space-y-3">
          <div>
            <p className="text-xs text-muted-foreground">Assigned Gentleman</p>
            <p className="font-serif text-lg font-semibold text-emerald-deep">
              {booking.companionNameSnapshot} ({booking.companionOccupationSnapshot})
            </p>
            <p className="text-xs text-muted-foreground">
              {tierMeta?.name ?? booking.companionTierSnapshot}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Occasion & Venue</p>
            <p className="font-medium text-charcoal">{occasionLabel}</p>
            <p className="text-xs text-muted-foreground">
              Fictional Venue: {venueLabel}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <p className="text-xs text-muted-foreground">Schedule (Africa/Lagos)</p>
            <p className="font-medium text-charcoal">
              {formatBookingDate(booking.bookingDate)}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatTimeWAT(booking.startTime)} •{" "}
              {formatDuration(booking.durationHours)}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Dress Code</p>
            <p className="font-medium text-charcoal">{booking.dressCode}</p>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Interaction Directives
        </p>
        <div className="flex flex-wrap gap-2">
          {booking.interactionPreferences.map((pref) => (
            <span
              key={pref}
              className="rounded-md border border-beige-muted bg-ivory px-2.5 py-1 text-xs text-charcoal"
            >
              {pref}
            </span>
          ))}
        </div>
      </div>

      {booking.notes ? (
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Client Notes
          </p>
          <p className="rounded-md border border-beige-muted bg-ivory/60 px-3 py-2 text-xs text-charcoal">
            {booking.notes}
          </p>
        </div>
      ) : null}

      <Separator />

      <div className="space-y-2.5 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-charcoal/85">
            Companion Appearance ({formatNGN(booking.hourlyRateSnapshot)} ×{" "}
            {formatDuration(booking.durationHours)})
          </span>
          <span className="font-medium tabular-nums text-charcoal">
            {formatNGN(serviceSubtotal)}
          </span>
        </div>

        {booking.addOns.length > 0 ? (
          <div className="space-y-1.5 border-l-2 border-neutral-soft pl-3">
            {booking.addOns.map((addon) => (
              <div
                key={addon.id}
                className="flex items-center justify-between text-xs text-muted-foreground"
              >
                <span>Add-on: {addon.nameSnapshot}</span>
                <span className="tabular-nums">{formatNGN(addon.priceSnapshot)}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Add-on Services</span>
            <span>{formatNGN(0)}</span>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-beige-muted pt-3">
          <span className="font-serif text-lg font-bold text-emerald-deep">
            Simulated Invoice Total
          </span>
          <span className="font-serif text-2xl font-bold tabular-nums text-emerald-deep">
            {formatNGN(booking.totalPrice)}
          </span>
        </div>
      </div>

      <div className="rounded-lg border border-champagne/40 bg-ivory p-3.5 text-xs leading-relaxed text-charcoal/80">
        <strong className="text-emerald-deep">Fictional Confirmation Notice:</strong>{" "}
        This document is a satirical keepsake saved to your GOD NO GO SHAME US™ personal account. No real person has been dispatched, and ₦0 in real currency was charged.
      </div>
    </div>
  );
}
