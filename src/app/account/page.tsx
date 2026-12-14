import Link from "next/link";
import { auth, currentUser } from "@clerk/nextjs/server";
import { UserButton } from "@clerk/nextjs";
import { ArrowRight, PlusCircle, ShieldCheck } from "lucide-react";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default async function PersonalAccountPage() {
  const { userId } = await auth.protect();
  const user = await currentUser();

  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    user?.username ||
    "Distinguished Client";
  const primaryEmail = user?.primaryEmailAddress?.emailAddress ?? null;

  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <AnnouncementBar />
      <PublicNavbar />
      <main className="flex-1">
        <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-beige-muted bg-white p-6 shadow-xs sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="gold">Authenticated Personal Account</Badge>
                <span className="inline-flex items-center gap-1 text-xs text-emerald-deep">
                  <ShieldCheck className="h-3.5 w-3.5 text-champagne" aria-hidden="true" />
                  Protected Session
                </span>
              </div>
              <h1 className="font-serif text-3xl font-bold text-emerald-deep">
                Welcome, {fullName}
              </h1>
              <p className="text-sm text-muted-foreground">
                {primaryEmail
                  ? `Signed in as ${primaryEmail}. `
                  : ""}
                Your private concierge dashboard is authenticated and isolated from the public demo portal.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-center">
              <UserButton
                showName
                appearance={{
                  elements: {
                    avatarBox: "h-10 w-10 ring-1 ring-champagne/60",
                  },
                }}
              />
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Personal Portal Status (Phase 1 — Authentication Ready)</CardTitle>
              <CardDescription>
                Clerk identity verified (`{userId}`). Database-backed bookings, profile preferences, and notifications will be connected in the next phase.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/book"
                className={cn(buttonVariants({ variant: "default" }))}
              >
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                <span>Browse Booking Wizard</span>
              </Link>
              <Link
                href="/portal"
                className={cn(buttonVariants({ variant: "outline" }))}
              >
                <span>Visit Public Demo Portal</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
