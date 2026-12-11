import type { Metadata } from "next";
import { COMPANIONS } from "@/data/companions";
import type { CompanionTier } from "@/types";
import { Badge } from "@/components/ui/badge";
import { CompanionCatalogueClient } from "@/components/companions/CompanionCatalogueClient";

export const metadata: Metadata = {
  title: "Our Gentlemen",
  description:
    "Browse all twelve fictional Nigerian Christmas companions across four luxury satirical tiers.",
};

const VALID_TIERS: CompanionTier[] = ["nonchalant", "decent", "devoted", "ceo"];

export default async function CompanionsPage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string }>;
}) {
  const params = await searchParams;
  const initialTier = VALID_TIERS.includes(params.tier as CompanionTier)
    ? (params.tier as CompanionTier)
    : "all";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16 space-y-10">
      <div className="max-w-3xl space-y-3">
        <Badge variant="gold">12 Fictional Gentlemen • 4 Prestige Tiers</Badge>
        <h1 className="font-serif text-4xl font-bold tracking-tight text-emerald-deep sm:text-5xl">
          The Christmas 2026 Companion Catalogue
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          Every gentleman below is a fictional character created for satirical entertainment. Filter by personality, tier, or hourly tariff to plan your imaginary holiday entrance.
        </p>
      </div>

      <CompanionCatalogueClient
        companions={COMPANIONS}
        initialTier={initialTier}
      />
    </div>
  );
}
