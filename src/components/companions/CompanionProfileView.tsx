import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Crown,
  HeartHandshake,
  MessageSquareQuote,
  Sparkles,
  Users,
} from "lucide-react";
import type { Companion } from "@/types";
import { TIER_MAP } from "@/data/packages";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { CompanionPortrait } from "@/components/companions/CompanionCard";
import { CompanionReviews } from "@/components/companions/CompanionReviews";
import { PriceDisplay } from "@/components/companions/PriceDisplay";

export function CompanionProfileView({
  companion,
}: {
  companion: Companion;
}) {
  const tierMeta = TIER_MAP[companion.tier];
  const isCeo = companion.tier === "ceo";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14 space-y-12">
      <div>
        <Link
          href="/companions"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-deep hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to All Gentlemen</span>
        </Link>
      </div>

      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <div
            className={cn(
              "relative aspect-[3/4] overflow-hidden rounded-xl border bg-neutral-soft shadow-md",
              isCeo ? "border-champagne ring-2 ring-champagne/25" : "border-beige-muted"
            )}
          >
            <CompanionPortrait
              src={companion.image}
              name={companion.name}
              tier={companion.tier}
            />
            <div className="absolute left-4 top-4">
              <Badge variant={isCeo ? "gold" : "default"} className="shadow-sm">
                {isCeo ? <Crown className="mr-1 h-3 w-3" aria-hidden="true" /> : null}
                {tierMeta.badgeLabel}
              </Badge>
            </div>
          </div>
        </div>

        <div className="space-y-8 lg:col-span-7">
          <div className="space-y-4 border-b border-beige-muted pb-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="ivory">{tierMeta.name}</Badge>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-deep">
                <span className="h-2 w-2 rounded-full bg-champagne" aria-hidden="true" />
                {companion.availabilityLabel}
              </span>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-serif text-4xl font-bold tracking-tight text-emerald-deep sm:text-5xl">
                  {companion.name}
                </h1>
                <p className="mt-1 text-base text-muted-foreground">
                  {companion.occupation} • Fictional Age {companion.age}
                </p>
              </div>

              <div className="rounded-lg border border-beige-muted bg-white px-4 py-3 text-right shadow-xs">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Fictional Hourly Rate
                </p>
                <PriceDisplay amount={companion.hourlyRate} size="lg" />
              </div>
            </div>

            <blockquote className="rounded-lg border-l-4 border-champagne bg-white p-4 font-serif text-lg italic text-emerald-deep shadow-xs">
              “{companion.tagline}”
            </blockquote>

            <p className="text-base leading-relaxed text-charcoal/90">
              {companion.bio}
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-lg border border-beige-muted bg-white p-5 space-y-3">
              <div className="flex items-center gap-2 text-emerald-deep">
                <Sparkles className="h-4 w-4 text-champagne" aria-hidden="true" />
                <h2 className="font-serif text-lg font-semibold">Personality Traits</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {companion.traits.map((trait) => (
                  <span
                    key={trait}
                    className="rounded-md border border-beige-muted bg-ivory px-2.5 py-1 text-xs font-medium text-charcoal"
                  >
                    {trait}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-beige-muted bg-white p-5 space-y-3">
              <div className="flex items-center gap-2 text-emerald-deep">
                <HeartHandshake className="h-4 w-4 text-champagne" aria-hidden="true" />
                <h2 className="font-serif text-lg font-semibold">Interests</h2>
              </div>
              <ul className="space-y-1.5 text-sm text-charcoal/85">
                {companion.interests.map((interest) => (
                  <li key={interest} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-champagne" aria-hidden="true" />
                    <span>{interest}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-beige-muted bg-white p-5 space-y-3">
              <div className="flex items-center gap-2 text-emerald-deep">
                <MessageSquareQuote className="h-4 w-4 text-champagne" aria-hidden="true" />
                <h2 className="font-serif text-lg font-semibold">Conversation Topics</h2>
              </div>
              <ul className="space-y-1.5 text-sm text-charcoal/85">
                {companion.conversationTopics.map((topic) => (
                  <li key={topic} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-deep" aria-hidden="true" />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-beige-muted bg-white p-5 space-y-3">
              <div className="flex items-center gap-2 text-emerald-deep">
                <Users className="h-4 w-4 text-champagne" aria-hidden="true" />
                <h2 className="font-serif text-lg font-semibold">Family Interaction Style</h2>
              </div>
              <p className="text-sm leading-relaxed text-charcoal/85">
                {companion.familyBehaviour}
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-beige-muted bg-white p-6 space-y-3">
            <h2 className="font-serif text-xl font-semibold text-emerald-deep">
              Signature Special Abilities
            </h2>
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {companion.specialAbilities.map((ability) => (
                <li
                  key={ability}
                  className="flex items-start gap-2.5 text-sm text-charcoal/90"
                >
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-deep"
                    aria-hidden="true"
                  />
                  <span>{ability}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-champagne/50 bg-emerald-deep p-6 text-ivory sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="font-serif text-xl font-semibold">
                Ready to introduce {companion.name}?
              </p>
              <p className="text-xs text-ivory/75">
                Fictional simulation only — zero real charges or real dispatch.
              </p>
            </div>
            <Link
              href={`/book?companion=${companion.slug}`}
              className={cn(
                buttonVariants({ variant: "gold", size: "lg" }),
                "shrink-0"
              )}
            >
              <span>Hire {companion.name}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <CompanionReviews reviews={companion.reviews} />
    </div>
  );
}
