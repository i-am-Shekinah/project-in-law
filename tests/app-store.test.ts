import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { ADD_ONS } from "@/data/addons";
import {
  INITIAL_BOOKING_DRAFT,
  INITIAL_CUSTOMER,
  SEED_BOOKINGS,
  SEED_NOTIFICATIONS,
} from "@/data/seed";
import { STORAGE_KEYS } from "@/lib/constants";

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    get length() {
      return store.size;
    },
  };
}

const memoryStorage = createMemoryStorage();

describe("app-store booking lifecycle, persistence, and demo reset", () => {
  let useAppStore: typeof import("@/store/app-store")["useAppStore"];

  beforeAll(async () => {
    Object.defineProperty(globalThis, "window", {
      value: { localStorage: memoryStorage },
      writable: true,
      configurable: true,
    });
    ({ useAppStore } = await import("@/store/app-store"));
  });

  afterAll(() => {
    delete (globalThis as { window?: unknown }).window;
  });

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-11T11:00:00.000Z"));
    memoryStorage.clear();
    useAppStore.getState().resetDemoData();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("confirms a valid booking, snapshots add-ons, generates unique references, and persists to localStorage", () => {
    useAppStore.getState().updateDraft({
      companionId: "comp-nathaniel",
      occasion: "christmas-dinner",
      venuePreference: "family-home",
      date: "2026-12-25",
      startTime: "15:00",
      durationHours: 6,
      addOnIds: ["gift-presentation", "engagement-rumours"],
      dressCode: "Traditional Attire",
      interactionPreferences: ["Speak respectfully to elders"],
    });

    const first = useAppStore.getState().confirmBooking();
    expect(first).not.toBeNull();
    expect(first!.reference).toMatch(/^GNNS-2026-[A-Z0-9]{5}$/);
    expect(first!.hourlyRate).toBe(100000);
    expect(first!.addOnTotal).toBe(40000);
    expect(first!.total).toBe(640000);
    expect(first!.addOns).toEqual([
      { id: "gift-presentation", name: "Premium Gift Presentation", price: 15000 },
      { id: "engagement-rumours", name: "Fake Engagement Rumours", price: 25000 },
    ]);

    useAppStore.getState().updateDraft({
      companionId: "comp-chuka",
      occasion: "ex-revenge",
      venuePreference: "somewhere-dramatic",
      date: "2026-12-26",
      startTime: "19:00",
      durationHours: 3,
      addOnIds: [],
      dressCode: "Smart Casual",
      interactionPreferences: ["Remain mysterious and sophisticated"],
    });

    const second = useAppStore.getState().confirmBooking();
    expect(second).not.toBeNull();
    expect(second!.reference).not.toBe(first!.reference);

    const persistedRaw = memoryStorage.getItem(STORAGE_KEYS.APP);
    expect(persistedRaw).not.toBeNull();
    const persisted = JSON.parse(persistedRaw!);
    expect(persisted.state.bookings[0].id).toBe(second!.id);
    expect(persisted.state.bookings[1].id).toBe(first!.id);
  });

  it("prevents duplicate submissions while a booking confirmation is already in flight", () => {
    useAppStore.getState().updateDraft({
      companionId: "comp-daniel",
      occasion: "church-service",
      venuePreference: "church",
      date: "2026-12-25",
      startTime: "10:00",
      durationHours: 3,
      addOnIds: [],
      dressCode: "Traditional Attire",
      interactionPreferences: ["Speak respectfully to elders"],
    });

    useAppStore.setState({ isSubmittingBooking: true });
    const blocked = useAppStore.getState().confirmBooking();
    expect(blocked).toBeNull();
    expect(useAppStore.getState().bookings).toHaveLength(SEED_BOOKINGS.length);
  });

  it("rejects confirmation when draft contains a past or impossible schedule", () => {
    useAppStore.getState().updateDraft({
      companionId: "comp-daniel",
      occasion: "church-service",
      venuePreference: "church",
      date: "2026-12-01", // past relative to 2026-12-11
      startTime: "10:00",
      durationHours: 3,
      addOnIds: [],
      dressCode: "Traditional Attire",
      interactionPreferences: ["Speak respectfully to elders"],
    });

    expect(useAppStore.getState().confirmBooking()).toBeNull();

    useAppStore.getState().updateDraft({ date: "2027-02-29" }); // non-leap year impossible date
    expect(useAppStore.getState().confirmBooking()).toBeNull();
    expect(useAppStore.getState().bookings).toHaveLength(SEED_BOOKINGS.length);
  });

  it("preserves historical add-on snapshot prices even if catalogue prices change later", () => {
    useAppStore.getState().updateDraft({
      companionId: "comp-femi",
      occasion: "introduction",
      venuePreference: "family-home",
      date: "2026-12-25",
      startTime: "14:00",
      durationHours: 3,
      addOnIds: ["family-greetings"],
      dressCode: "Corporate Suit",
      interactionPreferences: ["Speak respectfully to elders"],
    });

    const created = useAppStore.getState().confirmBooking();
    expect(created).not.toBeNull();

    const targetAddon = ADD_ONS.find((a) => a.id === "family-greetings")!;
    const originalPrice = targetAddon.price;
    targetAddon.price = 99000;

    try {
      const stored = useAppStore
        .getState()
        .bookings.find((b) => b.id === created!.id)!;
      expect(stored.addOns).toEqual([
        {
          id: "family-greetings",
          name: "Professional Family Greetings",
          price: originalPrice,
        },
      ]);
      expect(stored.addOnTotal).toBe(originalPrice);
    } finally {
      targetAddon.price = originalPrice;
    }
  });

  it("cancels upcoming confirmed bookings, retains them in history, and emits a notification", () => {
    const upcomingSeed = SEED_BOOKINGS.find((b) => b.status === "confirmed")!;
    const initialCount = useAppStore.getState().bookings.length;

    const ok = useAppStore.getState().cancelBooking(upcomingSeed.id);
    expect(ok).toBe(true);

    const updated = useAppStore
      .getState()
      .bookings.find((b) => b.id === upcomingSeed.id);
    expect(updated?.status).toBe("cancelled");
    expect(useAppStore.getState().bookings).toHaveLength(initialCount);
    expect(useAppStore.getState().notifications[0]?.category).toBe(
      "cancellation"
    );

    expect(useAppStore.getState().cancelBooking(upcomingSeed.id)).toBe(false);
    expect(useAppStore.getState().cancelBooking("bk-seed-2026-03")).toBe(false);
  });

  it("persists draft, customer preferences, notification read state, and restores everything on demo reset", () => {
    useAppStore.getState().updateDraft({
      companionId: "comp-malik",
      currentStep: 3,
    });
    useAppStore.getState().updateCustomerProfile({
      displayName: "Duchess of Lekki",
      preferredTier: "ceo",
      preferredDressCode: "Corporate Suit",
    });
    useAppStore.getState().markNotificationRead(SEED_NOTIFICATIONS[0].id);

    let persisted = JSON.parse(memoryStorage.getItem(STORAGE_KEYS.APP)!);
    expect(persisted.state.draft.companionId).toBe("comp-malik");
    expect(persisted.state.customer.displayName).toBe("Duchess of Lekki");
    expect(
      persisted.state.notifications.find(
        (n: { id: string }) => n.id === SEED_NOTIFICATIONS[0].id
      ).read
    ).toBe(true);

    useAppStore.getState().markAllNotificationsRead();
    expect(useAppStore.getState().notifications.every((n) => n.read)).toBe(true);

    useAppStore.getState().resetDemoData();

    const resetState = useAppStore.getState();
    expect(resetState.customer).toEqual(INITIAL_CUSTOMER);
    expect(resetState.bookings).toEqual(SEED_BOOKINGS);
    expect(resetState.draft).toEqual(INITIAL_BOOKING_DRAFT);
    expect(resetState.notifications).toEqual(SEED_NOTIFICATIONS);

    persisted = JSON.parse(memoryStorage.getItem(STORAGE_KEYS.APP)!);
    expect(persisted.state.customer.displayName).toBe(
      INITIAL_CUSTOMER.displayName
    );
    expect(persisted.state.draft.companionId).toBe("");
  });
});
