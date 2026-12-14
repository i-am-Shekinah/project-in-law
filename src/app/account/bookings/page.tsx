import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { loadProtectedAccount } from "@/lib/auth";
import { listPersonalBookings } from "@/lib/services/account-bookings";
import { cn } from "@/lib/utils";
import { AccountBookingsClient } from "@/components/account/AccountBookingsClient";
import { AccountErrorState } from "@/components/account/AccountErrorState";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

export default async function PersonalAccountBookingsPage() {
  const accountResult = await loadProtectedAccount();
  if (!accountResult.ok) {
    return <AccountErrorState message={accountResult.error} />;
  }

  let bookings;
  try {
    bookings = await listPersonalBookings(accountResult.account.user.id);
  } catch (error) {
    return (
      <AccountErrorState
        message={
          error instanceof Error
            ? error.message
            : "Unable to retrieve your booking history."
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Badge variant="gold">Personal History</Badge>
          <h1 className="mt-2 font-serif text-3xl font-bold text-emerald-deep">
            My Bookings
          </h1>
          <p className="text-sm text-muted-foreground">
            Inspect saved souvenir receipts, upcoming appearances, and past bookings.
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

      <AccountBookingsClient bookings={bookings} />
    </div>
  );
}
