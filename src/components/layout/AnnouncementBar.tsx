import { Sparkles } from "lucide-react";
import { BRAND } from "@/lib/constants";

export function AnnouncementBar() {
  return (
    <div className="no-print border-b border-champagne/25 bg-emerald-deep px-4 py-2 text-center text-xs tracking-wide text-ivory sm:text-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2">
        <Sparkles className="h-3.5 w-3.5 shrink-0 text-champagne" aria-hidden="true" />
        <p className="font-medium">
          <span className="text-champagne font-semibold">CHRISTMAS 2026 SPECIAL</span>
          <span className="mx-2 text-champagne/60" aria-hidden="true">
            —
          </span>
          <span>{BRAND.announcement.replace("CHRISTMAS 2026 SPECIAL — ", "")}</span>
        </p>
      </div>
    </div>
  );
}
