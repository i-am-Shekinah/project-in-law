import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  companionSelectionSchema,
  experienceCustomisationSchema,
  occasionSelectionSchema,
  scheduleSelectionSchema,
} from "@/lib/validation";

describe("booking validation schemas", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // 2026-12-11 12:00:00 WAT (UTC+1 -> 11:00:00Z)
    vi.setSystemTime(new Date("2026-12-11T11:00:00.000Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("rejects missing companion selection", () => {
    const result = companionSelectionSchema.safeParse({ companionId: "" });
    expect(result.success).toBe(false);
  });

  it("rejects missing occasion or missing venue preference", () => {
    expect(
      occasionSelectionSchema.safeParse({
        occasion: "",
        venuePreference: "family-home",
      }).success
    ).toBe(false);

    expect(
      occasionSelectionSchema.safeParse({
        occasion: "christmas-dinner",
        venuePreference: "",
      }).success
    ).toBe(false);
  });

  it("rejects invalid date formats, impossible calendar dates, and past dates", () => {
    expect(
      scheduleSelectionSchema.safeParse({
        date: "25-12-2026",
        startTime: "14:00",
        durationHours: 3,
      }).success
    ).toBe(false);

    expect(
      scheduleSelectionSchema.safeParse({
        date: "2026-02-30",
        startTime: "14:00",
        durationHours: 3,
      }).success
    ).toBe(false);

    expect(
      scheduleSelectionSchema.safeParse({
        date: "2026-12-10",
        startTime: "14:00",
        durationHours: 3,
      }).success
    ).toBe(false);
  });

  it("rejects past start times on the current Lagos date", () => {
    const result = scheduleSelectionSchema.safeParse({
      date: "2026-12-11",
      startTime: "11:30",
      durationHours: 3,
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid duration values", () => {
    const result = scheduleSelectionSchema.safeParse({
      date: "2026-12-25",
      startTime: "14:00",
      durationHours: 5,
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing interaction preferences or invalid dress code", () => {
    expect(
      experienceCustomisationSchema.safeParse({
        addOnIds: [],
        dressCode: "Traditional Attire",
        interactionPreferences: [],
      }).success
    ).toBe(false);

    expect(
      experienceCustomisationSchema.safeParse({
        addOnIds: [],
        dressCode: "",
        interactionPreferences: ["Speak respectfully to elders"],
      }).success
    ).toBe(false);
  });

  it("accepts a completely valid booking across all four validation stages", () => {
    expect(
      companionSelectionSchema.safeParse({ companionId: "comp-nathaniel" })
        .success
    ).toBe(true);
    expect(
      occasionSelectionSchema.safeParse({
        occasion: "christmas-dinner",
        venuePreference: "family-home",
      }).success
    ).toBe(true);
    expect(
      scheduleSelectionSchema.safeParse({
        date: "2026-12-25",
        startTime: "15:00",
        durationHours: 6,
      }).success
    ).toBe(true);
    expect(
      experienceCustomisationSchema.safeParse({
        addOnIds: ["gift-presentation"],
        dressCode: "Traditional Attire",
        interactionPreferences: ["Speak respectfully to elders"],
      }).success
    ).toBe(true);
  });
});
