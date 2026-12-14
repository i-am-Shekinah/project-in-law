import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";
import { getCompanionById } from "@/data/companions";
import { TIER_MAP } from "@/data/packages";
import { loadProtectedAccount } from "@/lib/auth";
import {
  getPersonalBookingEffectiveStatus,
  isPersonalBookingCancellable,
} from "@/lib/account-lifecycle";
import { getPersonalBookingById } from "@/lib/services/account-bookings";
import { cn } from "@/lib/utils";
import { AccountErrorState } from "@/components/account/AccountErrorState";
import { CancelPersonalBookingButton } from "@/components/account/CancelPersonalBookingButton";
import { PersonalBookingReceipt } from "@/components/account/PersonalBookingReceipt";
import { PrintReceiptButton } from "@/components/account/PrintReceiptButton";
import { CompanionPortrait } from "@/components/companions/CompanionCard";
import { BookingStatusBadge } from "@/components/portal/BookingStatusBadge";
import { buttonVariants } from "@/components/ui/button";

export default async function PersonalAccountBookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const accountResult = await loadProtectedAccount();
  if (!accountResult.ok) {
    return <AccountErrorState message={accountResult.error} />;
  }

  const { id } = await params;
  const { user, profile } = accountResult.account;

  let booking;
  try {
    booking = await getPersonalBookingById(user.id, id);
  } catch (error) {
    return (
      <AccountErrorState
        message={
          error instanceof Error
            ? error.message
            : "Unable to retrieve this booking receipt."
        }
      />
    );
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
          We could not find that booking under your personal account.
        </p>
        <Link
          href="/account/bookings"
          className={cn(buttonVariants({ variant: "default" }), "mt-6")}
        >
          Return to My Bookings
        </Link>
      </div>
    );
  }

  const companion = getCompanionById(booking.companionId);
  const tierMeta = TIER_MAP[booking.companionTierSnapshot];
  const effectiveStatus = getPersonalBookingEffectiveStatus(booking);
  const canCancel = isPersonalBookingCancellable(booking);

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/account/bookings"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-deep hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Return to My Bookings</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <PrintReceiptButton />
          {canCancel ? (
            <CancelPersonalBookingButton
              bookingId={booking.id}
              bookingReference={booking.bookingReference}
            />
          ) : null}
        </div>
      </div>

      <div className="no-print flex flex-col gap-4 rounded-xl border border-beige-muted bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {companion ? (
            <div className="h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-neutral-soft">
              <CompanionPortrait
                src={companion.image}
                name={booking.companionNameSnapshot}
                tier={booking.companionTierSnapshot}
              />
            </div>
          ) : null}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-serif text-2xl font-bold text-emerald-deep">
                {booking.companionNameSnapshot}
              </h1>
              <BookingStatusBadge status={effectiveStatus} />
            </div>
            <p className="text-sm text-muted-foreground">
              {booking.companionOccupationSnapshot} •{" "}
              {tierMeta?.name ?? booking.companionTierSnapshot}
            </p>
            {companion ? (
              <p className="mt-1 text-xs italic text-charcoal/80">
                “{companion.tagline}”
              </p>
            ) : null}
          </div>
        </div>

        {companion ? (
          <Link
            href={`/companions/${companion.slug}`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "shrink-0")}
          >
            View Full Profile
          </Link>
        ) : null}
      </div>

      <PersonalBookingReceipt
        booking={booking}
        customerName={profile.displayName}
      />
    </div>
  );
}
