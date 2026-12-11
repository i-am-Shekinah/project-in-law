"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  CheckCircle2,
  LayoutDashboard,
  PlusCircle,
  Printer,
  SearchX,
} from "lucide-react";
import { useHydrated } from "@/hooks/use-hydrated";
import { useAppStore } from "@/store/app-store";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { BookingReceipt } from "@/components/booking/BookingReceipt";
import { cn } from "@/lib/utils";

export default function BookingConfirmationPage() {
  const params = useParams<{ id: string }>();
  const hydrated = useHydrated();
  const bookings = useAppStore((s) => s.bookings);
  const customer = useAppStore((s) => s.customer);

  const booking = React.useMemo(
    () => bookings.find((item) => item.id === params.id),
    [bookings, params.id]
  );

  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <AnnouncementBar />
      <PublicNavbar />
      <main className="flex-1">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          {!hydrated ? (
            <div className="space-y-4">
              <div className="h-36 animate-pulse rounded-xl bg-neutral-soft" />
              <div className="h-96 animate-pulse rounded-xl bg-neutral-soft" />
            </div>
          ) : !booking ? (
            <div className="rounded-xl border border-beige-muted bg-white p-10 text-center shadow-xs">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-ivory text-burgundy">
                <SearchX className="h-6 w-6" aria-hidden="true" />
              </div>
              <h1 className="mt-4 font-serif text-2xl font-bold text-emerald-deep">
                Fictional Booking Not Found
              </h1>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                We could not locate that booking reference in your browser&apos;s local storage. It may have been cleared during a demo reset.
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href="/portal"
                  className={cn(buttonVariants({ variant: "default" }))}
                >
                  View My Dashboard
                </Link>
                <Link
                  href="/book"
                  className={cn(buttonVariants({ variant: "outline" }))}
                >
                  Create New Fictional Booking
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="no-print rounded-xl border border-champagne/50 bg-emerald-deep p-6 text-center text-ivory shadow-md sm:p-10">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-champagne/50 bg-emerald-rich text-champagne motion-safe:animate-bounce">
                  <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
                </div>
                <div className="mt-4 flex justify-center">
                  <Badge variant="gold-dark">Simulated Confirmation • {booking.reference}</Badge>
                </div>
                <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight sm:text-4xl">
                  Congratulations! Your family gathering has been upgraded.
                </h1>
                <p className="mx-auto mt-2 max-w-xl text-sm text-ivory/85 sm:text-base">
                  Your imaginary gentleman has been assigned. Please prepare your family.
                </p>

                <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                  <Link
                    href="/portal"
                    className={cn(buttonVariants({ variant: "gold", size: "default" }))}
                  >
                    <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                    <span>View My Dashboard</span>
                  </Link>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => window.print()}
                    className="border-champagne/50 bg-transparent text-ivory hover:bg-emerald-rich hover:text-champagne"
                  >
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    <span>Print Receipt</span>
                  </Button>
                  <Link
                    href="/book"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "default" }),
                      "border-champagne/35 bg-transparent text-ivory hover:bg-emerald-rich hover:text-champagne"
                    )}
                  >
                    <PlusCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Book Another Gentleman</span>
                  </Link>
                </div>
              </div>

              <BookingReceipt
                booking={booking}
                customerName={customer.displayName}
              />
            </div>
          )}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
