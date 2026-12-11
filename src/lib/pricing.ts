import type { AddOn } from "@/types";

export type PricingBreakdown = {
  hourlyRate: number;
  durationHours: number;
  serviceSubtotal: number;
  addOnSubtotal: number;
  total: number;
};

export function calculateAddOnTotal(addOnIds: string[], catalog: AddOn[]): number {
  const selected = new Set(addOnIds);
  return catalog.reduce((sum, item) => {
    return selected.has(item.id) ? sum + item.price : sum;
  }, 0);
}

export function calculateBookingPricing(
  hourlyRate: number,
  durationHours: number,
  addOnIds: string[],
  catalog: AddOn[]
): PricingBreakdown {
  const safeHourly = Math.max(0, Math.round(hourlyRate));
  const safeHours = Math.max(0, Math.round(durationHours));
  const serviceSubtotal = safeHourly * safeHours;
  const addOnSubtotal = calculateAddOnTotal(addOnIds, catalog);
  const total = serviceSubtotal + addOnSubtotal;

  return {
    hourlyRate: safeHourly,
    durationHours: safeHours,
    serviceSubtotal,
    addOnSubtotal,
    total,
  };
}
