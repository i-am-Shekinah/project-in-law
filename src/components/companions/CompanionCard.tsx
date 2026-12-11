"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Crown, Sparkles } from "lucide-react";
import type { Companion } from "@/types";
import { TIER_MAP } from "@/data/packages";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { PriceDisplay } from "@/components/companions/PriceDisplay";

export function CompanionPortrait({
  src,
  name,
  tier,
  className,
}: {
  src: string;
  name: string;
  tier: Companion["tier"];
  className?: string;
}) {
  const [failed, setFailed] = React.useState(false);

  if (failed) {
    return (
      <div
        className={cn(
          "flex h-full w-full flex-col items-center justify-center bg-emerald-deep px-6 text-center text-ivory",
          className
        )}
      >
        <span className="flex h-16 w-16 items-center justify-center rounded-full border border-champagne/60 bg-emerald-rich font-serif text-2xl font-bold text-champagne">
          {name.slice(0, 1)}
        </span>
        <p className="mt-3 font-serif text-lg font-semibold">{name}</p>
        <p className="text-xs text-champagne/80">{TIER_MAP[tier].name}</p>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`Editorial portrait of ${name}`}
      onError={() => setFailed(true)}
      className={cn("h-full w-full object-cover object-top", className)}
      loading="lazy"
    />
  );
}

export function CompanionCard({ companion }: { companion: Companion }) {
  const tierMeta = TIER_MAP[companion.tier];
  const isCeo = companion.tier === "ceo";

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-lg border bg-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md",
        isCeo
          ? "border-champagne/70 ring-1 ring-champagne/25"
          : "border-beige-muted"
      )}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-soft">
        <CompanionPortrait
          src={companion.image}
          name={companion.name}
          tier={companion.tier}
          className="transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-emerald-deep/85 via-emerald-deep/35 to-transparent p-4 pt-12">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge
              variant={isCeo ? "gold" : "ivory"}
              className="backdrop-blur-xs shadow-xs"
            >
              {isCeo ? <Crown className="mr-1 h-3 w-3" aria-hidden="true" /> : null}
              {tierMeta.shortName}
            </Badge>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-deep/80 px-2.5 py-0.5 text-[11px] font-medium text-ivory backdrop-blur-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-champagne" aria-hidden="true" />
              {companion.availabilityLabel}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-serif text-xl font-semibold text-emerald-deep">
              {companion.name}
            </h3>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {companion.occupation} • Age {companion.age}
            </p>
          </div>
          <PriceDisplay amount={companion.hourlyRate} size="sm" />
        </div>

        <p className="mt-3 flex-1 font-serif text-sm italic leading-relaxed text-charcoal/85">
          “{companion.tagline}”
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {companion.traits.slice(0, 3).map((trait) => (
            <span
              key={trait}
              className="rounded-sm bg-ivory px-2 py-0.5 text-[11px] font-medium text-charcoal/80 border border-beige-muted/60"
            >
              {trait}
            </span>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2.5 pt-4 border-t border-neutral-soft">
          <Link
            href={`/companions/${companion.slug}`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-full")}
          >
            View Profile
          </Link>
          <Link
            href={`/book?companion=${companion.slug}`}
            className={cn(
              buttonVariants({
                variant: isCeo ? "gold" : "default",
                size: "sm",
              }),
              "w-full"
            )}
          >
            <span>Hire Him</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export function TierHighlightPill({ tier }: { tier: Companion["tier"] }) {
  const meta = TIER_MAP[tier];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne/40 bg-champagne/10 px-3 py-1 text-xs font-medium text-emerald-deep">
      <Sparkles className="h-3 w-3 text-champagne" aria-hidden="true" />
      <span>{meta.name}</span>
    </span>
  );
}
