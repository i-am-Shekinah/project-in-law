import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Layers,
  PlusCircle,
} from "lucide-react";
import { OCCASION_OPTIONS } from "@/data/packages";
import { loadProtectedAccount } from "@/lib/auth";
import { formatNGN, formatShortDate } from "@/lib/formatters";
import {
  getPersonalBookingDashboardMetrics,
  getPersonalBookingEffectiveStatus,
} from "@/lib/account-lifecycle";
import { listPersonalBookings } from "@/lib/services/account-bookings";
import { listPersonalNotifications } from "@/lib/services/account-notifications";
import { cn } from "@/lib/utils";
import { AccountErrorState } from "@/components/account/AccountErrorState";
import { AccountNotificationsClient } from "@/components/account/AccountNotificationsClient";
import { AccountUpcomingBookingCard } from "@/components/account/AccountUpcomingBookingCard";
import { BookingStatusBadge } from "@/components/portal/BookingStatusBadge";
import { DashboardStatCard } from "@/components/portal/DashboardStatCard";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function PersonalAccountOverviewPage() {
  const accountResult = await loadProtectedAccount();
  if (!accountResult.ok) {
    return <AccountErrorState message={accountResult.error} />;
  }

  const { user, profile } = accountResult.account;

  let bookings;
  let notifications;
  try {
    [bookings, notifications] = await Promise.all([
      listPersonalBookings(user.id),
      listPersonalNotifications(user.id),
    ]);
  } catch (error) {
    return (
      <AccountErrorState
        message={
          error instanceof Error
            ? error.message
            : "Unable to load your bookings and notifications right now."
        }
      />
    );
  }

  const metrics = getPersonalBookingDashboardMetrics(bookings);
  const unreadCount = notifications.filter((n) => !n.readAt).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-beige-muted bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="gold">Private Account • Database Persisted</Badge>
            {user.email ? (
              <span className="text-xs text-muted-foreground">{user.email}</span>
            ) : null}
          </div>
          <h1 className="font-serif text-3xl font-bold text-emerald-deep">
            Welcome back, {profile.displayName}
          </h1>
          <p className="text-sm text-muted-foreground">
            Your personal Christmas bookings, souvenir receipts, and account notifications follow you across devices.
          </p>
        </div>

        <Link
          href="/book"
          className={cn(buttonVariants({ variant: "default", size: "default" }), "shrink-0")}
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          <span>Book a Gentleman</span>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DashboardStatCard
          label="Total Bookings"
          value={metrics.totalCount}
          hint="All saved bookings"
          icon={Layers}
        />
        <DashboardStatCard
          label="Upcoming"
          value={metrics.upcomingCount}
          hint="Active & scheduled"
          icon={CalendarCheck}
        />
        <DashboardStatCard
          label="Completed"
          value={metrics.completedCount}
          hint="Elapsed & past engagements"
          icon={CheckCircle2}
        />
        <DashboardStatCard
          label="Total Hours Booked"
          value={`${metrics.totalHoursBooked}h`}
          hint="Active & completed hours"
          icon={Clock}
        />
      </div>

      {metrics.nextUpcoming ? (
        <AccountUpcomingBookingCard booking={metrics.nextUpcoming} />
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-between gap-4 p-6 text-center sm:flex-row sm:text-left">
            <div>
              <h2 className="font-serif text-xl font-semibold text-emerald-deep">
                No upcoming personal bookings yet
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Your personal Christmas calendar is ready whenever you wish to configure a gentleman.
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
              href="/account/bookings"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-deep hover:underline"
            >
              <span>All bookings</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {bookings.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No personal bookings saved yet.
              </p>
            ) : (
              bookings.slice(0, 4).map((booking) => {
                const occasion =
                  OCCASION_OPTIONS.find((o) => o.id === booking.occasion)
                    ?.label ?? booking.occasion;
                return (
                  <Link
                    key={booking.id}
                    href={`/account/bookings/${booking.id}`}
                    className="flex flex-col justify-between gap-2 rounded-lg border border-neutral-soft bg-ivory/50 p-3.5 transition-colors hover:border-champagne sm:flex-row sm:items-center"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-emerald-deep">
                          {booking.bookingReference}
                        </span>
                        <BookingStatusBadge
                          status={getPersonalBookingEffectiveStatus(booking)}
                        />
                      </div>
                      <p className="text-sm font-medium text-charcoal">
                        {booking.companionNameSnapshot} • {occasion}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatShortDate(booking.bookingDate)} ({booking.durationHours}h)
                      </p>
                    </div>
                    <span className="font-serif text-base font-bold tabular-nums text-emerald-deep">
                      {formatNGN(booking.totalPrice)}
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
              <CardTitle>Notifications</CardTitle>
              <p className="text-xs text-muted-foreground">
                {unreadCount} unread updates
              </p>
            </div>
            <Link
              href="/account/notifications"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-deep hover:underline"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent>
            <AccountNotificationsClient
              initialNotifications={notifications}
              limit={5}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
