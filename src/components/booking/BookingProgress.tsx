"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STAGES = [
  { step: 1, label: "Gentleman" },
  { step: 2, label: "Occasion" },
  { step: 3, label: "Schedule" },
  { step: 4, label: "Customise" },
  { step: 5, label: "Review" },
];

export function BookingProgress({
  currentStep,
  onStepSelect,
  maxReachableStep,
}: {
  currentStep: number;
  onStepSelect: (step: number) => void;
  maxReachableStep: number;
}) {
  return (
    <nav aria-label="Booking progress" className="rounded-xl border border-beige-muted bg-white p-4 shadow-xs">
      <ol className="grid grid-cols-5 gap-2">
        {STAGES.map((stage) => {
          const isCurrent = stage.step === currentStep;
          const isCompleted = stage.step < currentStep;
          const isClickable = stage.step <= maxReachableStep;

          return (
            <li key={stage.step}>
              <button
                type="button"
                disabled={!isClickable}
                onClick={() => isClickable && onStepSelect(stage.step)}
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "flex w-full flex-col items-center gap-1.5 rounded-lg p-2 text-center transition-colors",
                  isClickable ? "cursor-pointer hover:bg-ivory" : "cursor-not-allowed opacity-60",
                  isCurrent && "bg-ivory ring-1 ring-champagne"
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors",
                    isCurrent
                      ? "bg-emerald-deep text-champagne"
                      : isCompleted
                        ? "bg-champagne text-emerald-deep"
                        : "bg-neutral-soft text-charcoal/70"
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    stage.step
                  )}
                </span>
                <span
                  className={cn(
                    "text-[11px] font-medium sm:text-xs",
                    isCurrent ? "text-emerald-deep font-semibold" : "text-muted-foreground"
                  )}
                >
                  {stage.label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
