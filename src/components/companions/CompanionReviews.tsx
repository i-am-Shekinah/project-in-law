import { Star } from "lucide-react";
import type { Review } from "@/types";

export function CompanionReviews({ reviews }: { reviews: Review[] }) {
  return (
    <section aria-labelledby="reviews-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="reviews-heading" className="font-serif text-2xl font-semibold text-emerald-deep">
          Fictional Client Endorsements
        </h2>
        <span className="text-xs text-muted-foreground">
          Satirical testimonials — not real customer reviews
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {reviews.map((review) => (
          <div
            key={review.id}
            className="rounded-lg border border-beige-muted bg-white p-5 shadow-xs"
          >
            <div className="flex items-center gap-1 text-champagne" aria-label={`${review.rating} out of 5 stars`}>
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  className={
                    idx < review.rating
                      ? "h-4 w-4 fill-champagne text-champagne"
                      : "h-4 w-4 text-neutral-soft"
                  }
                  aria-hidden="true"
                />
              ))}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-charcoal">
              “{review.comment}”
            </p>
            <p className="mt-3 text-xs font-medium text-muted-foreground">
              — {review.author}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
