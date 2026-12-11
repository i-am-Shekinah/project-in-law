"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Ban, Printer, SearchX } from "lucide-react";
import { getCompanionById } from "@/data/companions";
import { TIER_MAP } from "@/data/packages";
import { useHydrated } from "@/hooks/use-hydrated";
import {
  getEffectiveBookingStatus,
  isBookingCancellable,
} from "@/lib/booking-lifecycle";
import { useAppStore } from "@/store/app-store";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast-provider";
import { BookingReceipt } from "@/components/booking/BookingReceipt";
import { CompanionPortrait } from "@/components/companions/CompanionCard";
import { BookingStatusBadge } from "@/components/portal/BookingStatusBadge";

export default function PortalBookingDetailPage() {
  const params = useParams<{ id: string }>();
  const hydrated = useHydrated();
  const { toast } = useToast();

  const bookings = useAppStore((s) => s.bookings);
  const customer = useAppStore((s) => s.customer);
  const cancelBooking = useAppStore((s) => s.cancelBooking);

  const [cancelOpen, setCancelOpen] = React.useState(false);

  const booking = React.useMemo(
    () => bookings.find((b) => b.id === params.id),
    [bookings, params.id]
  );

  if (!hydrated) {
    return <div className="h-96 animate-pulse rounded-xl bg-neutral-soft" />;
  }

  if (!booking) {
    return (
      <div className="rounded-xl border border-beige-muted bg-white p-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-ivory text-burgundy">
          <SearchX className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-serif text-2xl font-bold text-emerald-deep">
          Booking Not Found
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          That fictional booking record is not present in your browser storage.
        </p>
        <Link
          href="/portal/bookings"
          className={cn(buttonVariants({ variant: "default" }), "mt-6")}
        >
          Return to Bookings
        </Link>
      </div>
    );
  }

  const companion = getCompanionById(booking.companionId);
  const canCancel = isBookingCancellable(booking);
  const effectiveStatus = getEffectiveBookingStatus(booking);

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/portal/bookings"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-deep hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Return to Bookings</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Print Receipt</span>
          </Button>
          {canCancel ? (
            <Button
              type="button"
              variant="burgundy"
              size="sm"
              onClick={() => setCancelOpen(true)}
            >
              <Ban className="h-4 w-4" aria-hidden="true" />
              <span>Cancel Booking</span>
            </Button>
          ) : null}
        </div>
      </div>

      {companion ? (
        <div className="no-print flex flex-col gap-4 rounded-xl border border-beige-muted bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-neutral-soft">
              <CompanionPortrait
                src={companion.image}
                name={companion.name}
                tier={companion.tier}
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-serif text-2xl font-bold text-emerald-deep">
                  {companion.name}
                </h1>
                <BookingStatusBadge status={effectiveStatus} />
              </div>
              <p className="text-sm text-muted-foreground">
                {companion.occupation} • {TIER_MAP[companion.tier].name}
              </p>
              <p className="mt-1 text-xs italic text-charcoal/80">
                “{companion.tagline}”
              </p>
            </div>
          </div>

          <Link
            href={`/companions/${companion.slug}`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "shrink-0")}
          >
            View Full Profile
          </Link>
        </div>
      ) : null}

      <BookingReceipt booking={booking} customerName={customer.displayName} />

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel This Fictional Booking?"
        description={`Reference ${booking.reference} will be marked as cancelled and remain visible in your booking history.`}
        confirmLabel="Yes, Cancel Booking"
        cancelLabel="Keep Booking"
        onConfirm={() => {
          const ok = cancelBooking(booking.id);
          if (ok) {
            toast({
              title: "Fictional booking cancelled",
              description: `Reference ${booking.reference} remains in your history as cancelled.`,
            });
          }
        }}
      />
    </div>
  );
}
