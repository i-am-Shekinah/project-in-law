import { formatNGN } from "@/lib/formatters";
import { cn } from "@/lib/utils";

type PriceDisplayProps = {
  amount: number;
  suffix?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
};

export function PriceDisplay({
  amount,
  suffix = "/hour",
  size = "md",
  className,
}: PriceDisplayProps) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-1 font-semibold tabular-nums text-emerald-deep",
        size === "sm" && "text-sm",
        size === "md" && "text-base",
        size === "lg" && "font-serif text-2xl",
        className
      )}
    >
      <span>{formatNGN(amount)}</span>
      {suffix ? (
        <span className="text-xs font-normal text-muted-foreground">{suffix}</span>
      ) : null}
    </span>
  );
}
