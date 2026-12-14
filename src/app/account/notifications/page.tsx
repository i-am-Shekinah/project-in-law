import { loadProtectedAccount } from "@/lib/auth";
import { listPersonalNotifications } from "@/lib/services/account-notifications";
import { AccountErrorState } from "@/components/account/AccountErrorState";
import { AccountNotificationsClient } from "@/components/account/AccountNotificationsClient";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function PersonalAccountNotificationsPage() {
  const accountResult = await loadProtectedAccount();
  if (!accountResult.ok) {
    return <AccountErrorState message={accountResult.error} />;
  }

  let notifications;
  try {
    notifications = await listPersonalNotifications(accountResult.account.user.id);
  } catch (error) {
    return (
      <AccountErrorState
        message={
          error instanceof Error
            ? error.message
            : "Unable to retrieve your notifications."
        }
      />
    );
  }

  const unreadCount = notifications.filter((n) => !n.readAt).length;

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <Badge variant="gold">Concierge Alerts</Badge>
        <h1 className="mt-2 font-serif text-3xl font-bold text-emerald-deep">
          Notifications
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {unreadCount} unread update{unreadCount === 1 ? "" : "s"} saved to your personal account.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Activity Feed</CardTitle>
          <CardDescription>
            Booking confirmations, assignments, and status updates appear here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AccountNotificationsClient initialNotifications={notifications} />
        </CardContent>
      </Card>
    </div>
  );
}
