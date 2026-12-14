"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AccountErrorState({
  title = "Unable to Reach Your Account Database",
  message = "We could not load your personal records right now. Your data has not been modified, and no demo records are shown here.",
}: {
  title?: string;
  message?: string;
}) {
  const router = useRouter();

  return (
    <div
      role="alert"
      className="rounded-xl border border-burgundy/30 bg-white p-8 text-center shadow-xs sm:p-10"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-burgundy/10 text-burgundy">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="mt-4 font-serif text-2xl font-bold text-emerald-deep">
        {title}
      </h1>
      <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">
        {message}
      </p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Button type="button" onClick={() => router.refresh()}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Try Again</span>
        </Button>
        <Link href="/" className={cn(buttonVariants({ variant: "outline" }))}>
          Return Home
        </Link>
      </div>
    </div>
  );
}
