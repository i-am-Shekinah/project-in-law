import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide transition-colors",
  {
    variants: {
      variant: {
        default: "border-emerald-deep/20 bg-emerald-deep text-ivory",
        gold: "border-champagne/40 bg-champagne/15 text-emerald-deep",
        "gold-dark": "border-champagne/45 bg-emerald-rich/80 text-champagne",
        ivory: "border-beige-muted bg-ivory text-charcoal",
        burgundy: "border-burgundy/30 bg-burgundy/10 text-burgundy",
        outline: "border-beige-muted bg-transparent text-charcoal",
        success: "border-emerald-700/25 bg-emerald-50 text-emerald-900",
        muted: "border-neutral-soft bg-neutral-soft text-muted-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
