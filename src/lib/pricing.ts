import type { AddOn, Booking, BookingAddOnSnapshot } from "@/types";

export type PricingBreakdown = {
  hourlyRate: number;
  durationHours: number;
  serviceSubtotal: number;
  addOnSubtotal: number;
  total: number;
  addOns: BookingAddOnSnapshot[];
};

export function createAddOnSnapshots(
  addOnIds: string[],
  catalog: AddOn[]
): BookingAddOnSnapshot[] {
  const selected = new Set(addOnIds);
  return catalog
    .filter((item) => selected.has(item.id))
    .map((item) => ({
      id: item.id,
      name: item.name,
      price: Math.max(0, Math.round(item.price)),
    }));
}

export function calculateSnapshotAddOnTotal(
  addOns: BookingAddOnSnapshot[]
): number {
  return addOns.reduce((sum, item) => sum + Math.max(0, Math.round(item.price)), 0);
}

export function calculateAddOnTotal(addOnIds: string[], catalog: AddOn[]): number {
  return calculateSnapshotAddOnTotal(createAddOnSnapshots(addOnIds, catalog));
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
  const addOns = createAddOnSnapshots(addOnIds, catalog);
  const addOnSubtotal = calculateSnapshotAddOnTotal(addOns);
  const total = serviceSubtotal + addOnSubtotal;

  return {
    hourlyRate: safeHourly,
    durationHours: safeHours,
    serviceSubtotal,
    addOnSubtotal,
    total,
    addOns,
  };
}

export function calculateBookingBreakdownFromRecord(
  booking: Pick<
    Booking,
    "hourlyRate" | "durationHours" | "addOns" | "addOnTotal" | "total"
  >
): PricingBreakdown {
  const safeHourly = Math.max(0, Math.round(booking.hourlyRate));
  const safeHours = Math.max(0, Math.round(booking.durationHours));
  const serviceSubtotal = safeHourly * safeHours;
  const addOns = booking.addOns ?? [];
  const addOnSubtotal =
    addOns.length > 0
      ? calculateSnapshotAddOnTotal(addOns)
      : Math.max(0, Math.round(booking.addOnTotal));
  const total =
    typeof booking.total === "number"
      ? Math.max(0, Math.round(booking.total))
      : serviceSubtotal + addOnSubtotal;

  return {
    hourlyRate: safeHourly,
    durationHours: safeHours,
    serviceSubtotal,
    addOnSubtotal,
    total,
    addOns,
  };
}
