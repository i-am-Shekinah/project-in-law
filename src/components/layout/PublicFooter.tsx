import Link from "next/link";
import { Sparkles } from "lucide-react";
import { BRAND } from "@/lib/constants";

export function PublicFooter() {
  return (
    <footer className="no-print border-t border-champagne/30 bg-emerald-deep text-ivory">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4 lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-champagne/50 bg-emerald-rich text-champagne">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-serif text-lg font-bold tracking-tight">
                {BRAND.name}
              </span>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-ivory/80">
              {BRAND.tagline} Crafted as a Nigerian Christmas 2026 satirical luxury concierge experience.
            </p>
            <div className="rounded-md border border-champagne/30 bg-emerald-rich/70 p-3.5 text-xs leading-relaxed text-champagne-soft">
              <strong className="font-semibold text-champagne">Fictional Service Disclaimer:</strong>{" "}
              {BRAND.disclaimer}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-serif text-sm font-semibold uppercase tracking-widest text-champagne">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-ivory/85">
              <li>
                <Link href="/" className="hover:text-champagne transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/companions" className="hover:text-champagne transition-colors">
                  Our Gentlemen
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-champagne transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-champagne transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-serif text-sm font-semibold uppercase tracking-widest text-champagne">
              Concierge Desk
            </h3>
            <ul className="space-y-2.5 text-sm text-ivory/85">
              <li>
                <Link href="/book" className="hover:text-champagne transition-colors">
                  Book a Boyfriend
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-champagne transition-colors">
                  Personal Account
                </Link>
              </li>
              <li>
                <Link href="/portal" className="hover:text-champagne transition-colors">
                  Demo Portal (No Login)
                </Link>
              </li>
              <li>
                <Link href="/portal/bookings" className="hover:text-champagne transition-colors">
                  Simulated Bookings
                </Link>
              </li>
              <li>
                <Link href="/portal/profile" className="hover:text-champagne transition-colors">
                  Preferences & Demo Reset
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-ivory/15 pt-6 text-xs text-ivory/65 sm:flex-row sm:items-center">
          <p>© 2026 GOD NO GO SHAME US™. All fictional rights reserved.</p>
          <p>Lagos • Ibadan • Abuja — Zero Actual Weddings Guaranteed.</p>
        </div>
      </div>
    </footer>
  );
}
