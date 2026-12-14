import { auth } from "@clerk/nextjs/server";
import { AccountHeader } from "@/components/account/AccountHeader";
import { AccountSidebar } from "@/components/account/AccountSidebar";
import { getOrCreateUser } from "@/lib/auth";
import { listPersonalNotifications } from "@/lib/services/account-notifications";
import type { PersonalNotification } from "@/types/account";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let displayName = "Personal Account";
  let notifications: PersonalNotification[] = [];

  const { isAuthenticated } = await auth();
  if (isAuthenticated) {
    try {
      const account = await getOrCreateUser();
      displayName = account.profile.displayName;
      notifications = await listPersonalNotifications(account.user.id);
    } catch {
      // Pages render dedicated DB error states without falling back to demo data
    }
  }

  return (
    <div className="flex min-h-screen bg-ivory">
      <AccountSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <AccountHeader displayName={displayName} notifications={notifications} />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
