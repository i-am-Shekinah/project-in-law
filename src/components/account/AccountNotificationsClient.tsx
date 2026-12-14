"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast-provider";
import { cn } from "@/lib/utils";
import type { PersonalNotification } from "@/types/account";

export function AccountNotificationsClient({
  initialNotifications,
  limit,
  showMarkAllButton = true,
}: {
  initialNotifications: PersonalNotification[];
  limit?: number;
  showMarkAllButton?: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [readOverrides, setReadOverrides] = React.useState<Record<string, string>>({});
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const items = React.useMemo(
    () =>
      initialNotifications.map((item) => ({
        ...item,
        readAt: item.readAt ?? readOverrides[item.id] ?? readOverrides["*"] ?? null,
      })),
    [initialNotifications, readOverrides]
  );

  const unreadCount = items.filter((n) => !n.readAt).length;
  const visible = limit ? items.slice(0, limit) : items;

  const handleMarkRead = async (notificationId: string) => {
    setBusyId(notificationId);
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
        title: "Unable to mark notification read",
        description:
          error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleMarkAllRead = async () => {
    setBusyId("all");
    try {
      const res = await fetch("/api/account/notifications/read-all", {
        method: "POST",
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Unable to mark notifications read.");
      }
      const nowIso = new Date().toISOString();
      setReadOverrides((prev) => ({ ...prev, "*": nowIso }));
      toast({
        title: "Notifications marked read",
        variant: "success",
      });
      router.refresh();
    } catch (error) {
      toast({
        title: "Unable to update notifications",
        description:
          error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setBusyId(null);
    }
  };

  if (visible.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No personal notifications yet. Confirmed or updated bookings will appear here.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {showMarkAllButton && unreadCount > 0 ? (
        <div className="flex justify-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={busyId !== null}
            onClick={handleMarkAllRead}
          >
            Mark all read ({unreadCount})
          </Button>
        </div>
      ) : null}

      <div className="space-y-2.5">
        {visible.map((notification) => {
          const isRead = Boolean(notification.readAt);
          return (
            <div
              key={notification.id}
              className={cn(
                "flex items-start justify-between gap-3 rounded-lg border p-3.5 transition-colors",
                isRead
                  ? "border-neutral-soft bg-ivory/40"
                  : "border-champagne/60 bg-champagne/10"
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                    isRead
                      ? "bg-neutral-soft text-muted-foreground"
                      : "bg-emerald-deep text-champagne"
                  )}
                >
                  <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-emerald-deep">
                    {notification.title}
                  </p>
                  <p className="text-xs leading-relaxed text-charcoal/85">
                    {notification.message}
                  </p>
                </div>
              </div>

              {!isRead ? (
                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => handleMarkRead(notification.id)}
                  aria-label={`Mark "${notification.title}" as read`}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-emerald-deep hover:bg-neutral-soft disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Mark read</span>
                </button>
              ) : (
                <span className="shrink-0 text-[11px] text-muted-foreground">
                  Read
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
