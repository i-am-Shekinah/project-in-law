"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import type { CompanionTier } from "@/types";
import { TIER_LIST } from "@/data/packages";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type PriceSortOrder = "featured" | "price-asc" | "price-desc";

type CompanionFiltersProps = {
  search: string;
  onSearchChange: (value: string) => void;
  selectedTier: CompanionTier | "all";
  onTierChange: (tier: CompanionTier | "all") => void;
  selectedTrait: string;
  onTraitChange: (trait: string) => void;
  allTraits: string[];
  sortOrder: PriceSortOrder;
  onSortOrderChange: (sort: PriceSortOrder) => void;
  resultCount: number;
  totalCount: number;
  onResetFilters: () => void;
};

export function CompanionFilters({
  search,
  onSearchChange,
  selectedTier,
  onTierChange,
  selectedTrait,
  onTraitChange,
  allTraits,
  sortOrder,
  onSortOrderChange,
  resultCount,
  totalCount,
  onResetFilters,
}: CompanionFiltersProps) {
  const hasActiveFilters =
    search.trim().length > 0 ||
    selectedTier !== "all" ||
    selectedTrait !== "all" ||
    sortOrder !== "featured";

  return (
    <section
      aria-label="Filter and sort companions"
      className="rounded-lg border border-beige-muted bg-white p-5 shadow-xs space-y-5"
    >
      <div className="grid gap-4 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <label htmlFor="companion-search" className="sr-only">
            Search by name or occupation
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="companion-search"
            type="search"
            placeholder="Search by name or occupation (e.g., Doctor, Chuka)..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>

        <div className="md:col-span-4">
          <label htmlFor="trait-filter" className="sr-only">
            Filter by personality trait
          </label>
          <select
            id="trait-filter"
            value={selectedTrait}
            onChange={(e) => onTraitChange(e.target.value)}
            className="h-10 w-full rounded-md border border-beige-muted bg-white px-3 text-sm text-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
          >
            <option value="all">All Personality Traits</option>
            {allTraits.map((trait) => (
              <option key={trait} value={trait}>
                Personality: {trait}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="sort-order" className="sr-only">
            Sort by price
          </label>
          <div className="relative flex items-center">
            <SlidersHorizontal
              className="pointer-events-none absolute left-3 h-4 w-4 text-muted-foreground"
              aria-hidden="true"
            />
            <select
              id="sort-order"
              value={sortOrder}
              onChange={(e) => onSortOrderChange(e.target.value as PriceSortOrder)}
              className="h-10 w-full rounded-md border border-beige-muted bg-white pl-9 pr-3 text-sm text-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
            >
              <option value="featured">Sort: Curated Order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-soft pt-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Pricing tier filter">
          <button
            type="button"
            onClick={() => onTierChange("all")}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
              selectedTier === "all"
                ? "border-emerald-deep bg-emerald-deep text-ivory"
                : "border-beige-muted bg-ivory/60 text-charcoal hover:bg-neutral-soft"
            )}
          >
            All Tiers ({totalCount})
          </button>
          {TIER_LIST.map((tier) => (
            <button
              key={tier.id}
              type="button"
              onClick={() => onTierChange(tier.id)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                selectedTier === tier.id
                  ? "border-emerald-deep bg-emerald-deep text-ivory"
                  : "border-beige-muted bg-ivory/60 text-charcoal hover:bg-neutral-soft"
              )}
            >
              {tier.shortName}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>
            Showing <strong className="text-emerald-deep">{resultCount}</strong> of {totalCount} gentlemen
          </span>
          {hasActiveFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onResetFilters}
              className="h-7 px-2 text-xs text-burgundy hover:text-burgundy"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
