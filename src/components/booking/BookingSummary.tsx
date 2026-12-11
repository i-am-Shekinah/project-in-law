"use client";

import { Calendar, Clock, RotateCcw, Sparkles, UserCheck } from "lucide-react";
import { ADD_ONS, ADD_ON_MAP } from "@/data/addons";
import { getCompanionById } from "@/data/companions";
import { OCCASION_OPTIONS, TIER_MAP, VENUE_OPTIONS } from "@/data/packages";
import {
  formatBookingDate,
  formatDuration,
  formatNGN,
  formatTimeWAT,
} from "@/lib/formatters";
import { calculateBookingPricing } from "@/lib/pricing";
import type { BookingDraft } from "@/types";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export function BookingSummary({
  draft,
  onRequestAbandon,
}: {
  draft: BookingDraft;
  onRequestAbandon: () => void;
}) {
  const companion = draft.companionId
    ? getCompanionById(draft.companionId)
    : undefined;
  const occasionMeta = OCCASION_OPTIONS.find((o) => o.id === draft.occasion);
  const venueMeta = VENUE_OPTIONS.find((v) => v.id === draft.venuePreference);

  const pricing = calculateBookingPricing(
    companion?.hourlyRate ?? 0,
    draft.durationHours,
    draft.addOnIds,
    ADD_ONS
  );

  const hasAnySelection =
    Boolean(draft.companionId) ||
    Boolean(draft.occasion) ||
    draft.addOnIds.length > 0;

  return (
    <aside
      aria-label="Booking summary"
      className="rounded-xl border border-beige-muted bg-white p-6 shadow-xs space-y-5 lg:sticky lg:top-24"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-champagne">
            Fictional Concierge Summary
          </p>
          <h2 className="font-serif text-xl font-semibold text-emerald-deep">
            Your Festive Arrangement
          </h2>
        </div>
        {hasAnySelection ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onRequestAbandon}
            className="h-8 px-2 text-xs text-burgundy hover:text-burgundy"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Abandon</span>
          </Button>
        ) : null}
      </div>

      <Separator />

      <div className="space-y-3.5 text-sm">
        <div className="flex items-start gap-3">
          <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-champagne" aria-hidden="true" />
          <div className="flex-1">
            <p className="text-xs text-muted-foreground">Gentleman</p>
            {companion ? (
              <div>
                <p className="font-serif font-semibold text-emerald-deep">
                  {companion.name} — {companion.occupation}
                </p>
                <p className="text-xs text-muted-foreground">
                  {TIER_MAP[companion.tier].name} ({formatNGN(companion.hourlyRate)}/hr)
                </p>
              </div>
            ) : (
              <p className="text-xs italic text-muted-foreground">Not selected yet</p>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-champagne" aria-hidden="true" />
          <div className="flex-1">
            <p className="text-xs text-muted-foreground">Occasion & Venue</p>
            <p className="font-medium text-charcoal">
              {occasionMeta ? occasionMeta.label : "Not selected yet"}
            </p>
            {venueMeta ? (
              <p className="text-xs text-muted-foreground">Venue: {venueMeta.label}</p>
            ) : null}
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-champagne" aria-hidden="true" />
          <div className="flex-1">
            <p className="text-xs text-muted-foreground">Date & Time (WAT)</p>
            <p className="font-medium text-charcoal">
              {draft.date ? formatBookingDate(draft.date) : "Not selected"}
            </p>
            <p className="text-xs text-muted-foreground">
              {draft.startTime ? formatTimeWAT(draft.startTime) : "—"}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-champagne" aria-hidden="true" />
          <div className="flex-1">
            <p className="text-xs text-muted-foreground">Duration & Dress Code</p>
            <p className="font-medium text-charcoal">
              {formatDuration(draft.durationHours)} •{" "}
              {draft.dressCode || "Standard Attire"}
            </p>
          </div>
        </div>
      </div>

      {draft.addOnIds.length > 0 ? (
        <>
          <Separator />
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Selected Add-ons
            </p>
            <ul className="space-y-1.5 text-xs">
              {draft.addOnIds.map((id) => {
                const addon = ADD_ON_MAP[id];
                if (!addon) return null;
                return (
                  <li key={id} className="flex items-center justify-between gap-2">
                    <span className="text-charcoal/90">{addon.name}</span>
                    <span className="font-medium tabular-nums text-emerald-deep">
                      {formatNGN(addon.price)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </>
      ) : null}

      <Separator />

      <div className="space-y-2 text-sm">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Service ({formatNGN(pricing.hourlyRate)} × {pricing.durationHours}h)
          </span>
          <span className="tabular-nums font-medium text-charcoal">
            {formatNGN(pricing.serviceSubtotal)}
          </span>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Add-ons Subtotal</span>
          <span className="tabular-nums font-medium text-charcoal">
            {formatNGN(pricing.addOnSubtotal)}
          </span>
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-neutral-soft">
          <span className="font-serif text-base font-semibold text-emerald-deep">
            Simulated Total
          </span>
          <span className="font-serif text-xl font-bold tabular-nums text-emerald-deep">
            {formatNGN(pricing.total)}
          </span>
        </div>
      </div>

      <p className="rounded-md border border-beige-muted bg-ivory px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
        No payment is collected. Drafts save automatically in your browser.
      </p>
    </aside>
  );
}
