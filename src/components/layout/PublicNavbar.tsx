"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Show, UserButton } from "@clerk/nextjs";
import { Menu, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/companions", label: "Companions" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/faq", label: "FAQ" },
  { href: "/portal", label: "Demo Portal" },
];

export function PublicNavbar() {
  const pathname = usePathname();
  const [openPathname, setOpenPathname] = React.useState<string | null>(null);
  const mobileOpen = openPathname === pathname;

  React.useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPathname(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-beige-muted/80 bg-ivory/95 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne rounded-sm"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-champagne/60 bg-emerald-deep text-champagne transition-transform group-hover:scale-105">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-serif text-base font-bold tracking-tight text-emerald-deep sm:text-lg">
              GOD NO GO SHAME US™
            </span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Christmas Concierge
            </span>
          </div>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : item.href.startsWith("/#")
                  ? false
                  : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-emerald-deep",
                  isActive
                    ? "text-emerald-deep underline decoration-champagne decoration-2 underline-offset-8"
                    : "text-charcoal/80"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <Show when="signed-out">
            <Link
              href="/sign-in"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
            >
              Sign In
            </Link>
            <Link
              href="/sign-up"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Create Account
            </Link>
          </Show>

          <Show when="signed-in">
            <Link
              href="/account"
              className={cn(
                buttonVariants({
                  variant: pathname.startsWith("/account") ? "gold" : "outline",
                  size: "sm",
                })
              )}
            >
              My Account
            </Link>
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "h-9 w-9 ring-1 ring-champagne/60",
                },
              }}
            />
          </Show>

          <Link
            href="/book"
            className={cn(buttonVariants({ variant: "default", size: "default" }))}
          >
            Find My Boyfriend
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-beige-muted bg-white text-emerald-deep lg:hidden"
          onClick={() => setOpenPathname(mobileOpen ? null : pathname)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation-drawer"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div
          id="mobile-navigation-drawer"
          className="border-t border-beige-muted bg-ivory px-4 pb-6 pt-4 shadow-lg lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : item.href.startsWith("/#")
                    ? false
                    : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpenPathname(null)}
                  className={cn(
                    "rounded-md px-3 py-3 text-base font-medium transition-colors",
                    isActive
                      ? "bg-emerald-deep text-ivory"
                      : "text-charcoal hover:bg-neutral-soft"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="mt-3 space-y-2.5 border-t border-beige-muted pt-3">
              <Show when="signed-out">
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/sign-in"
                    onClick={() => setOpenPathname(null)}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "default" }),
                      "w-full"
                    )}
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/sign-up"
                    onClick={() => setOpenPathname(null)}
                    className={cn(
                      buttonVariants({ variant: "gold", size: "default" }),
                      "w-full"
                    )}
                  >
                    Create Account
                  </Link>
                </div>
              </Show>

              <Show when="signed-in">
                <div className="flex items-center justify-between gap-3 rounded-md border border-beige-muted bg-white px-3 py-2">
                  <Link
                    href="/account"
                    onClick={() => setOpenPathname(null)}
                    className="text-sm font-semibold text-emerald-deep hover:underline"
                  >
                    My Account
                  </Link>
                  <UserButton showName />
                </div>
              </Show>

              <Link
                href="/book"
                onClick={() => setOpenPathname(null)}
                className={cn(
                  buttonVariants({ variant: "gold", size: "lg" }),
                  "w-full"
                )}
              >
                Find My Boyfriend
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
