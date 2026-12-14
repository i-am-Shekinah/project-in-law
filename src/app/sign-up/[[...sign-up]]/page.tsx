import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";
import Link from "next/link";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { Badge } from "@/components/ui/badge";
import { BRAND } from "@/lib/constants";

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <AnnouncementBar />
      <PublicNavbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex w-full max-w-md flex-col items-center gap-6">
          <div className="space-y-2 text-center">
            <Badge variant="gold">Create Personal Account</Badge>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-emerald-deep">
              Join the Concierge Desk
            </h1>
            <p className="text-sm text-muted-foreground">
              Save your festive bookings across devices, or{" "}
              <Link
                href="/portal"
                className="font-medium text-emerald-deep underline decoration-champagne underline-offset-4 hover:text-emerald-rich"
              >
                browse the Demo Portal
              </Link>{" "}
              anytime.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="h-[460px] w-full animate-pulse rounded-xl border border-beige-muted bg-white" />
            }
          >
            <SignUp
              appearance={{
                elements: {
                  rootBox: "w-full flex justify-center",
                  cardBox: "w-full shadow-sm border border-beige-muted rounded-xl",
                },
              }}
            />
          </Suspense>

          <p className="max-w-sm text-center text-xs leading-relaxed text-muted-foreground">
            {BRAND.disclaimer}
          </p>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
