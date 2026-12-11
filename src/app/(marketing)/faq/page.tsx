import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FAQ_ITEMS } from "@/data/faq";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { FaqAccordion } from "@/components/marketing/FaqAccordion";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers to important festive questions about GOD NO GO SHAME US™.",
};

const CATEGORIES = [
  "The Basics",
  "Family Logistics",
  "Pricing & Tiers",
  "Booking Rules",
] as const;

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16 space-y-12">
      <div className="space-y-3">
        <Badge variant="gold">Fictional Concierge Briefing</Badge>
        <h1 className="font-serif text-4xl font-bold tracking-tight text-emerald-deep sm:text-5xl">
          Frequently Asked Questions
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Everything you need to know before generating a simulated boyfriend confirmation for the family WhatsApp group.
        </p>
      </div>

      <div className="space-y-10">
        {CATEGORIES.map((category) => {
          const items = FAQ_ITEMS.filter((item) => item.category === category);
          if (items.length === 0) return null;

          return (
            <section key={category} className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-emerald-deep">
                {category}
              </h2>
              <FaqAccordion items={items} />
            </section>
          );
        })}
      </div>

      <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-champagne/40 bg-emerald-deep p-6 text-ivory sm:flex-row sm:items-center">
        <div>
          <h3 className="font-serif text-xl font-semibold">
            Still worried about Auntie Folake&apos;s questions?
          </h3>
          <p className="mt-1 text-xs text-ivory/75">
            Head straight into the fictional booking wizard and generate your receipt.
          </p>
        </div>
        <Link
          href="/book"
          className={cn(buttonVariants({ variant: "gold", size: "default" }), "shrink-0")}
        >
          <span>Find My Boyfriend</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
