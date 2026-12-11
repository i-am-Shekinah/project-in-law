"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck,
  LayoutDashboard,
  PlusCircle,
  Sparkles,
  UserCog,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const PORTAL_NAV = [
  { href: "/portal", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/portal/bookings", label: "My Bookings", icon: CalendarCheck, exact: false },
  { href: "/portal/profile", label: "Profile & Preferences", icon: UserCog, exact: true },
];

export function PortalNavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Client portal navigation" className="flex flex-col gap-1.5">
      {PORTAL_NAV.map((item) => {
        const Icon = item.icon;
        const isActive = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-emerald-rich text-champagne border border-champagne/30"
                : "text-ivory/80 hover:bg-emerald-rich/60 hover:text-ivory"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function PortalSidebar() {
  return (
    <aside className="no-print hidden w-68 shrink-0 flex-col justify-between border-r border-champagne/25 bg-emerald-deep text-ivory lg:flex">
      <div className="p-6 space-y-8">
        <div className="space-y-3">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-champagne/50 bg-emerald-rich text-champagne">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <p className="font-serif text-sm font-bold tracking-tight">
                GOD NO GO SHAME US™
              </p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-champagne/80">
                Client Portal
              </p>
            </div>
          </Link>
          <Badge variant="gold-dark" className="w-full justify-center py-1 text-[11px]">
            Demo Experience • Fictional Data
          </Badge>
        </div>

        <PortalNavLinks />

        <div className="pt-4 border-t border-ivory/15">
          <Link
            href="/book"
            className="flex items-center justify-center gap-2 rounded-md bg-champagne px-4 py-2.5 text-sm font-semibold text-emerald-deep transition-colors hover:bg-champagne-soft"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            <span>New Fictional Booking</span>
          </Link>
        </div>
      </div>

      <div className="border-t border-ivory/15 p-6 space-y-3 text-xs text-ivory/70">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-champagne hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Return to Public Website</span>
        </Link>
        <p className="leading-relaxed">
          All portal records are stored locally in your browser for Christmas comedy.
        </p>
      </div>
    </aside>
  );
}
