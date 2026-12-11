"use client";

import * as React from "react";
import type { Companion, CompanionTier } from "@/types";
import {
  CompanionFilters,
  type PriceSortOrder,
} from "@/components/companions/CompanionFilters";
import { CompanionGrid } from "@/components/companions/CompanionGrid";

export function CompanionCatalogueClient({
  companions,
  initialTier = "all",
}: {
  companions: Companion[];
  initialTier?: CompanionTier | "all";
}) {
  const [search, setSearch] = React.useState("");
  const [selectedTier, setSelectedTier] = React.useState<CompanionTier | "all">(
    initialTier
  );
  const [selectedTrait, setSelectedTrait] = React.useState("all");
  const [sortOrder, setSortOrder] = React.useState<PriceSortOrder>("featured");

  const allTraits = React.useMemo(() => {
    const set = new Set<string>();
    companions.forEach((c) => c.traits.forEach((t) => set.add(t)));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [companions]);

  const filtered = React.useMemo(() => {
    const query = search.trim().toLowerCase();

    const list = companions.filter((c) => {
      if (selectedTier !== "all" && c.tier !== selectedTier) return false;
      if (selectedTrait !== "all" && !c.traits.includes(selectedTrait)) return false;
      if (query) {
        const hay = `${c.name} ${c.occupation} ${c.tagline} ${c.traits.join(" ")}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    if (sortOrder === "price-asc") {
      return [...list].sort((a, b) => a.hourlyRate - b.hourlyRate);
    }
    if (sortOrder === "price-desc") {
      return [...list].sort((a, b) => b.hourlyRate - a.hourlyRate);
    }
    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [companions, search, selectedTier, selectedTrait, sortOrder]);

  const resetFilters = () => {
    setSearch("");
    setSelectedTier("all");
    setSelectedTrait("all");
    setSortOrder("featured");
  };

  return (
    <div className="space-y-8">
      <CompanionFilters
        search={search}
        onSearchChange={setSearch}
        selectedTier={selectedTier}
        onTierChange={setSelectedTier}
        selectedTrait={selectedTrait}
        onTraitChange={setSelectedTrait}
        allTraits={allTraits}
        sortOrder={sortOrder}
        onSortOrderChange={setSortOrder}
        resultCount={filtered.length}
        totalCount={companions.length}
        onResetFilters={resetFilters}
      />

      <CompanionGrid companions={filtered} onResetFilters={resetFilters} />
    </div>
  );
}
