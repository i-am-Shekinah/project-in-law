import { SearchX } from "lucide-react";
import type { Companion } from "@/types";
import { CompanionCard } from "@/components/companions/CompanionCard";
import { Button } from "@/components/ui/button";

export function CompanionGrid({
  companions,
  onResetFilters,
}: {
  companions: Companion[];
  onResetFilters?: () => void;
}) {
  if (companions.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-beige-muted bg-white px-6 py-16 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-ivory text-emerald-deep">
          <SearchX className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 font-serif text-xl font-semibold text-emerald-deep">
          No matching gentlemen found
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Even our fictional concierge cannot locate a companion matching that exact filter combination. Try clearing your filters.
        </p>
        {onResetFilters ? (
          <Button
            type="button"
            variant="outline"
            className="mt-6"
            onClick={onResetFilters}
          >
            Reset All Filters
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {companions.map((companion) => (
        <CompanionCard key={companion.id} companion={companion} />
      ))}
    </div>
  );
}
