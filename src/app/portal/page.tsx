"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Layers,
  PlusCircle,
} from "lucide-react";
import { getCompanionById } from "@/data/companions";
import { OCCASION_OPTIONS } from "@/data/packages";
import { useHydrated } from "@/hooks/use-hydrated";
import { formatNGN, formatShortDate } from "@/lib/formatters";
import { useAppStore } from "@/store/app-store";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookingStatusBadge } from "@/components/portal/BookingStatusBadge";
import { DashboardStatCard } from "@/components/portal/DashboardStatCard";
import { NotificationItem } from "@/components/portal/NotificationItem";
import { UpcomingBookingCard } from "@/components/portal/UpcomingBookingCard";

export default function PortalDashboardPage() {
  const hydrated = useHydrated();
  const customer = useAppStore((s) => s.customer);
  const bookings = useAppStore((s) => s.bookings);
  const notifications = useAppStore((s) => s.notifications);
  const markNotificationRead = useAppStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead);

  if (!hydrated) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-xl bg-neutral-soft" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-28 animate-pulse rounded-xl bg-neutral-soft" />
          ))}
        </div>
        <div className="h-48 animate-pulse rounded-xl bg-neutral-soft" />
      </div>
    );
  }

  const upcomingBookings = bookings.filter((b) => b.status === "confirmed");
  const completedBookings = bookings.filter((b) => b.status === "completed");
  const totalHoursBooked = bookings
    .filter((b) => b.status !== "cancelled")
    .reduce((sum, b) => sum + b.durationHours, 0);

  const nextUpcoming = [...upcomingBookings].sort((a, b) =>
    a.date.localeCompare(b.date)
  )[0];

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-beige-muted bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="gold">Demo Experience • Local Persistence</Badge>
            <span className="text-xs text-muted-foreground">
              No login required
            </span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-emerald-deep">
            Welcome back, {customer.displayName}
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your fictional festive appearances, souvenir receipts, and auntie-silencing metrics below.
          </p>
        </div>

        <Link
          href="/book"
          className={cn(buttonVariants({ variant: "default", size: "default" }), "shrink-0")}
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          <span>Book Another Gentleman</span>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardStatCard
          label="Total Bookings"
          value={bookings.length}
          hint="All simulated history"
          icon={Layers}
        />
        <DashboardStatCard
          label="Upcoming"
          value={upcomingBookings.length}
          hint="Confirmed appearances"
          icon={CalendarCheck}
        />
        <DashboardStatCard
          label="Completed"
          value={completedBookings.length}
          hint="Past holiday rescues"
          icon={CheckCircle2}
        />
        <DashboardStatCard
          label="Total Hours Booked"
          value={`${totalHoursBooked}h`}
          hint="Active & completed hours"
          icon={Clock}
        />
      </div>

      {nextUpcoming ? (
        <UpcomingBookingCard booking={nextUpcoming} />
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-between gap-4 p-6 text-center sm:flex-row sm:text-left">
            <div>
              <h2 className="font-serif text-xl font-semibold text-emerald-deep">
                No upcoming fictional engagements
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Your Christmas calendar is currently unprotected against extended family interrogation.
              </p>
            </div>
            <Link
              href="/book"
              className={cn(buttonVariants({ variant: "gold" }), "shrink-0")}
            >
              Schedule a Gentleman
            </Link>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle>Recent Activity</CardTitle>
            <Link
              href="/portal/bookings"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-deep hover:underline"
            >
              <span>All bookings</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {bookings.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No simulated bookings yet.
              </p>
            ) : (
              bookings.slice(0, 4).map((booking) => {
                const companion = getCompanionById(booking.companionId);
                const occasion =
                  OCCASION_OPTIONS.find((o) => o.id === booking.occasion)
                    ?.label ?? booking.occasion;

                return (
                  <Link
                    key={booking.id}
                    href={`/portal/bookings/${booking.id}`}
                    className="flex flex-col justify-between gap-2 rounded-lg border border-neutral-soft bg-ivory/50 p-3.5 transition-colors hover:border-champagne sm:flex-row sm:items-center"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-emerald-deep">
                          {booking.reference}
                        </span>
                        <BookingStatusBadge status={booking.status} />
                      </div>
                      <p className="text-sm font-medium text-charcoal">
                        {companion?.name ?? booking.companionId} • {occasion}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatShortDate(booking.date)} ({booking.durationHours}h)
                      </p>
                    </div>
                    <span className="font-serif text-base font-bold tabular-nums text-emerald-deep">
                      {formatNGN(booking.total)}
                    </span>
                  </Link>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Fictional Notifications</CardTitle>
              <p className="text-xs text-muted-foreground">
                {unreadCount} unread updates
              </p>
            </div>
            {unreadCount > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={markAllNotificationsRead}
              >
                Mark all read
              </Button>
            ) : null}
          </CardHeader>
          <CardContent className="space-y-2.5">
            {notifications.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                All caught up.
              </p>
            ) : (
              notifications.slice(0, 5).map((item) => (
                <NotificationItem
                  key={item.id}
                  notification={item}
                  onMarkRead={markNotificationRead}
                />
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
