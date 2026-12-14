"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { Bell, Menu, PlusCircle, Sparkles, X } from "lucide-react";
import { AccountNavLinks } from "@/components/account/AccountSidebar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast-provider";
import { cn } from "@/lib/utils";
import type { PersonalNotification } from "@/types/account";

export function AccountHeader({
  displayName,
  notifications,
}: {
  displayName: string;
  notifications: PersonalNotification[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);
  const [readOverrides, setReadOverrides] = React.useState<Record<string, string>>({});
  const [busy, setBusy] = React.useState(false);

  const items = React.useMemo(
    () =>
      notifications.map((n) => ({
        ...n,
        readAt: n.readAt ?? readOverrides[n.id] ?? readOverrides["*"] ?? null,
      })),
    [notifications, readOverrides]
  );

  const unreadCount = items.filter((item) => !item.readAt).length;

  const markRead = async (notificationId: string) => {
    setBusy(true);
    try {
      const res = await fetch("/api/account/notifications/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Unable to update notification.");
      }
      const data = (await res.json()) as { readAt: string };
      setReadOverrides((prev) => ({ ...prev, [notificationId]: data.readAt }));
      router.refresh();
    } catch (error) {
      toast({
        title: "Notification update failed",
        description:
          error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  const markAllRead = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/account/notifications/read-all", {
        method: "POST",
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Unable to update notifications.");
      }
      const nowIso = new Date().toISOString();
      setReadOverrides((prev) => ({ ...prev, "*": nowIso }));
      router.refresh();
    } catch (error) {
      toast({
        title: "Notification update failed",
        description:
          error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <header className="no-print sticky top-0 z-30 border-b border-beige-muted bg-white/95 backdrop-blur-md">
        <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open account navigation"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-beige-muted bg-ivory text-emerald-deep lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2.5">
              <span className="font-serif text-base font-semibold text-emerald-deep sm:text-lg">
                {displayName}
              </span>
              <Badge variant="gold" className="hidden sm:inline-flex">
                Private Account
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
                  aria-label="Account notifications"
                  className="absolute right-0 mt-2 w-80 rounded-lg border border-beige-muted bg-white p-4 shadow-xl sm:w-96"
                >
                  <div className="flex items-center justify-between border-b border-beige-muted pb-2.5">
                    <div>
                      <p className="font-serif text-sm font-semibold text-emerald-deep">
                        Concierge Updates
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Saved to your personal account
                      </p>
                    </div>
                    {unreadCount > 0 ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={markAllRead}
                        className="text-xs font-medium text-emerald-deep hover:underline disabled:opacity-50"
                      >
                        Mark all read
                      </button>
                    ) : null}
                  </div>
                  <div className="mt-2 max-h-72 space-y-2 overflow-y-auto">
                    {items.length === 0 ? (
                      <p className="py-4 text-center text-xs text-muted-foreground">
                        No account notifications yet.
                      </p>
                    ) : (
                      items.slice(0, 6).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          disabled={busy || Boolean(item.readAt)}
                          onClick={() => markRead(item.id)}
                          className={cn(
                            "w-full rounded-md border p-2.5 text-left transition-colors",
                            item.readAt
                              ? "border-neutral-soft bg-ivory/40"
                              : "border-champagne/60 bg-champagne/10 hover:bg-champagne/20"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-emerald-deep">
                              {item.title}
                            </p>
                            {!item.readAt ? (
                              <span className="h-2 w-2 rounded-full bg-burgundy" />
                            ) : null}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-charcoal/80">
                            {item.message}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                  <div className="mt-3 border-t border-beige-muted pt-2 text-right">
                    <Link
                      href="/account/notifications"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs font-semibold text-emerald-deep hover:underline"
                    >
                      View all notifications →
                    </Link>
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

            <UserButton
              appearance={{
                elements: {
                  avatarBox: "h-9 w-9 ring-1 ring-champagne/60",
                },
              }}
            />
          </div>
        </div>
      </header>

      {drawerOpen ? (
        <div
          className="no-print fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Account mobile navigation"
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
                    Personal Account
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close account navigation"
                  className="rounded p-1 text-ivory/80 hover:text-ivory"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <Badge variant="gold-dark" className="w-full justify-center py-1 text-[11px]">
                Private Account • Cross-Device
              </Badge>
              <AccountNavLinks onNavigate={() => setDrawerOpen(false)} />
              <Link
                href="/book"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center justify-center gap-2 rounded-md bg-champagne px-4 py-2.5 text-sm font-semibold text-emerald-deep"
              >
                <PlusCircle className="h-4 w-4" />
                <span>Book Gentleman</span>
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
