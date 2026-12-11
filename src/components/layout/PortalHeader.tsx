"use client";

import * as React from "react";
import Link from "next/link";
import { Bell, Menu, PlusCircle, Sparkles, X } from "lucide-react";
import { useAppStore } from "@/store/app-store";
import { useHydrated } from "@/hooks/use-hydrated";
import { Badge } from "@/components/ui/badge";
import { PortalNavLinks } from "@/components/layout/PortalSidebar";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export function PortalHeader() {
  const hydrated = useHydrated();
  const customer = useAppStore((s) => s.customer);
  const notifications = useAppStore((s) => s.notifications);
  const markNotificationRead = useAppStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead);

  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);

  const unreadCount = hydrated
    ? notifications.filter((item) => !item.read).length
    : 0;

  return (
    <>
      <header className="no-print sticky top-0 z-30 border-b border-beige-muted bg-white/95 backdrop-blur-md">
        <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open portal navigation"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-beige-muted bg-ivory text-emerald-deep lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2.5">
              <span className="font-serif text-base font-semibold text-emerald-deep sm:text-lg">
                {hydrated ? customer.displayName : "Client Concierge"}
              </span>
              <Badge variant="burgundy" className="hidden sm:inline-flex">
                Demo Experience
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-expanded={notifOpen}
                aria-label={`Notifications (${unreadCount} unread)`}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-md border border-beige-muted bg-ivory text-emerald-deep hover:bg-neutral-soft"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 ? (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-burgundy px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                ) : null}
              </button>

              {notifOpen ? (
                <div
                  role="dialog"
                  aria-label="Fictional notifications"
                  className="absolute right-0 mt-2 w-80 rounded-lg border border-beige-muted bg-white p-4 shadow-xl sm:w-96"
                >
                  <div className="flex items-center justify-between border-b border-beige-muted pb-2.5">
                    <div>
                      <p className="font-serif text-sm font-semibold text-emerald-deep">
                        Concierge Updates
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        All alerts are fictional & local
                      </p>
                    </div>
                    {unreadCount > 0 ? (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-medium text-emerald-deep hover:underline"
                      >
                        Mark all read
                      </button>
                    ) : null}
                  </div>
                  <div className="mt-2 max-h-72 space-y-2 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-muted-foreground">
                        No fictional alerts right now.
                      </p>
                    ) : (
                      notifications.slice(0, 6).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => markNotificationRead(item.id)}
                          className={cn(
                            "w-full rounded-md border p-2.5 text-left transition-colors",
                            item.read
                              ? "border-neutral-soft bg-ivory/40"
                              : "border-champagne/60 bg-champagne/10"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-emerald-deep">
                              {item.title}
                            </p>
                            {!item.read ? (
                              <span className="h-2 w-2 rounded-full bg-burgundy" />
                            ) : null}
                          </div>
                          <p className="mt-1 text-xs text-charcoal/80 leading-relaxed">
                            {item.message}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            <Link
              href="/book"
              className={cn(
                buttonVariants({ variant: "default", size: "sm" }),
                "hidden sm:inline-flex"
              )}
            >
              <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Book Gentleman</span>
            </Link>
          </div>
        </div>
      </header>

      {drawerOpen ? (
        <div
          className="no-print fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Portal mobile navigation"
        >
          <div
            className="fixed inset-0 bg-charcoal/60"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col justify-between bg-emerald-deep p-6 text-ivory shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-champagne" />
                  <span className="font-serif text-sm font-bold">
                    Client Portal
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close portal navigation"
                  className="rounded p-1 text-ivory/80 hover:text-ivory"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <Badge variant="gold-dark" className="w-full justify-center py-1 text-[11px]">
                Demo Experience • Fictional Data
              </Badge>
              <PortalNavLinks onNavigate={() => setDrawerOpen(false)} />
              <Link
                href="/book"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center justify-center gap-2 rounded-md bg-champagne px-4 py-2.5 text-sm font-semibold text-emerald-deep"
              >
                <PlusCircle className="h-4 w-4" />
                <span>New Fictional Booking</span>
              </Link>
            </div>
            <Link
              href="/"
              onClick={() => setDrawerOpen(false)}
              className="text-xs text-champagne hover:underline"
            >
              ← Return to Public Website
            </Link>
          </div>
        </div>
      ) : null}
    </>
  );
}
