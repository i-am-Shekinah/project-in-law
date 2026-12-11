import { describe, expect, it } from "vitest";
import { ADD_ONS } from "@/data/addons";
import { COMPANIONS } from "@/data/companions";
import {
  calculateAddOnTotal,
  calculateBookingBreakdownFromRecord,
  calculateBookingPricing,
  createAddOnSnapshots,
} from "@/lib/pricing";
import type { AddOn, Booking } from "@/types";

describe("pricing calculations and snapshots", () => {
  it("calculates hourly rate multiplied by duration with zero add-ons", () => {
    const breakdown = calculateBookingPricing(10000, 6, [], ADD_ONS);

    expect(breakdown.hourlyRate).toBe(10000);
    expect(breakdown.durationHours).toBe(6);
    expect(breakdown.serviceSubtotal).toBe(60000);
    expect(breakdown.addOnSubtotal).toBe(0);
    expect(breakdown.addOns).toEqual([]);
    expect(breakdown.total).toBe(60000);
  });

  it("calculates add-on subtotal and grand total across multiple add-ons", () => {
    const breakdown = calculateBookingPricing(
      100000,
      3,
      ["gift-presentation", "engagement-rumours", "crypto-mastery"],
      ADD_ONS
    );

    expect(breakdown.serviceSubtotal).toBe(300000);
    expect(breakdown.addOnSubtotal).toBe(15000 + 25000 + 10000);
    expect(breakdown.total).toBe(350000);
    expect(breakdown.addOns).toEqual([
      { id: "gift-presentation", name: "Premium Gift Presentation", price: 15000 },
      { id: "engagement-rumours", name: "Fake Engagement Rumours", price: 25000 },
      {
        id: "crypto-mastery",
        name: "Cryptocurrency Conversation Mastery",
        price: 10000,
      },
    ]);
  });

  it("supports every companion pricing tier accurately", () => {
    const tiers = ["nonchalant", "decent", "devoted", "ceo"] as const;
    const expectedRates = {
      nonchalant: 5000,
      decent: 10000,
      devoted: 100000,
      ceo: 1000000,
    };

    for (const tier of tiers) {
      const companion = COMPANIONS.find((c) => c.tier === tier);
      expect(companion).toBeDefined();
      const breakdown = calculateBookingPricing(
        companion!.hourlyRate,
        3,
        ["family-greetings"],
        ADD_ONS
      );
      expect(breakdown.serviceSubtotal).toBe(expectedRates[tier] * 3);
      expect(breakdown.total).toBe(expectedRates[tier] * 3 + 5000);
    }
  });

  it("deduplicates repeated add-on IDs when computing totals and snapshots", () => {
    const total = calculateAddOnTotal(
      ["family-greetings", "family-greetings"],
      ADD_ONS
    );
    const snapshots = createAddOnSnapshots(
      ["family-greetings", "family-greetings"],
      ADD_ONS
    );

    expect(total).toBe(5000);
    expect(snapshots).toHaveLength(1);
  });

  it("preserves historical snapshot prices when the add-on catalogue changes", () => {
    const originalCatalog: AddOn[] = [
      {
        id: "gift-presentation",
        name: "Premium Gift Presentation",
        description: "Original",
        price: 15000,
      },
    ];
    const initial = calculateBookingPricing(
      100000,
      6,
      ["gift-presentation"],
      originalCatalog
    );

    const historicalRecord: Pick<
      Booking,
      "hourlyRate" | "durationHours" | "addOns" | "addOnTotal" | "total"
    > = {
      hourlyRate: initial.hourlyRate,
      durationHours: initial.durationHours,
      addOns: initial.addOns,
      addOnTotal: initial.addOnSubtotal,
      total: initial.total,
    };

    // Simulate future catalogue mutation where add-on name & price tripled
    const updatedCatalog: AddOn[] = [
      {
        id: "gift-presentation",
        name: "Ultra Gift Presentation",
        description: "Updated",
        price: 45000,
      },
    ];
    const futureQuote = calculateBookingPricing(
      100000,
      6,
      ["gift-presentation"],
      updatedCatalog
    );
    expect(futureQuote.addOnSubtotal).toBe(45000);

    const historicalReceipt =
      calculateBookingBreakdownFromRecord(historicalRecord);
    expect(historicalReceipt.addOns).toEqual([
      {
        id: "gift-presentation",
        name: "Premium Gift Presentation",
        price: 15000,
      },
    ]);
    expect(historicalReceipt.addOnSubtotal).toBe(15000);
    expect(historicalReceipt.total).toBe(615000);
  });
});
