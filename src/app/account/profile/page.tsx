import { loadProtectedAccount } from "@/lib/auth";
import { AccountErrorState } from "@/components/account/AccountErrorState";
import { AccountProfileForm } from "@/components/account/AccountProfileForm";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function PersonalAccountProfilePage() {
  const accountResult = await loadProtectedAccount();
  if (!accountResult.ok) {
    return <AccountErrorState message={accountResult.error} />;
  }

  const { user, profile } = accountResult.account;

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <Badge variant="gold">Personal Preferences</Badge>
        <h1 className="mt-2 font-serif text-3xl font-bold text-emerald-deep">
          Profile &amp; Preferences
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update how your name and default gentleman preferences appear across your signed-in sessions.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Identity Summary</CardTitle>
          <CardDescription>
            Authentication email and security credentials are managed through your Clerk account menu in the top bar.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">Email Address</p>
            <p className="font-medium text-charcoal">
              {user.email ?? "No email on record"}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Clerk Account Name</p>
            <p className="font-medium text-charcoal">
              {[user.firstName, user.lastName].filter(Boolean).join(" ") ||
                "Managed via Clerk"}
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Concierge Preferences</CardTitle>
          <CardDescription>
            Saved to your database profile and preserved across devices.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AccountProfileForm initialProfile={profile} />
        </CardContent>
      </Card>
    </div>
  );
}
