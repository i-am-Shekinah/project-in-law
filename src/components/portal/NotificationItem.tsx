"use client";

import { Bell, CheckCircle2 } from "lucide-react";
import type { PortalNotification } from "@/types";
import { cn } from "@/lib/utils";

export function NotificationItem({
  notification,
  onMarkRead,
}: {
  notification: PortalNotification;
  onMarkRead: (id: string) => void;
}) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-3 rounded-lg border p-3.5 transition-colors",
        notification.read
          ? "border-neutral-soft bg-ivory/40"
          : "border-champagne/60 bg-champagne/10"
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
            notification.read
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

      {!notification.read ? (
        <button
          type="button"
          onClick={() => onMarkRead(notification.id)}
          aria-label={`Mark "${notification.title}" as read`}
          className="inline-flex shrink-0 items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-emerald-deep hover:bg-neutral-soft cursor-pointer"
        >
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Mark read</span>
        </button>
      ) : (
        <span className="shrink-0 text-[11px] text-muted-foreground">Read</span>
      )}
    </div>
  );
}
