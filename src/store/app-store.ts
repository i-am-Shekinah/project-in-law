"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { ADD_ONS } from "@/data/addons";
import { getCompanionById } from "@/data/companions";
import {
  INITIAL_BOOKING_DRAFT,
  INITIAL_CUSTOMER,
  SEED_BOOKINGS,
  SEED_NOTIFICATIONS,
} from "@/data/seed";
import { STORAGE_KEYS } from "@/lib/constants";
import { isBookingCancellable } from "@/lib/booking-lifecycle";
import {
  migrateAndValidatePersistedState,
  PERSISTENCE_VERSION,
} from "@/lib/persistence-schema";
import { calculateBookingPricing } from "@/lib/pricing";
import {
  resetDemoSessionKey,
  safeLocalStorage,
  touchDemoSession,
} from "@/lib/storage";
import { bookingConfirmationInputSchema } from "@/lib/validation";
import type {
  Booking,
  BookingDraft,
  CompanionTier,
  Customer,
  DressCode,
  Occasion,
  PortalNotification,
  VenuePreference,
} from "@/types";

type AppState = {
  _hasHydrated: boolean;
  customer: Customer;
  bookings: Booking[];
  draft: BookingDraft;
  notifications: PortalNotification[];
  isSubmittingBooking: boolean;

  setHasHydrated: (value: boolean) => void;
  updateDraft: (patch: Partial<BookingDraft>) => void;
  setDraftStep: (step: number) => void;
  selectCompanionForBooking: (companionId: string) => void;
  abandonDraft: () => void;
  confirmBooking: () => Booking | null;
  cancelBooking: (bookingId: string) => boolean;
  updateCustomerProfile: (updates: {
    displayName: string;
    preferredTier: CompanionTier | null;
    preferredDressCode: DressCode;
  }) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;
};

function generateBookingReference(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 5; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `GNNS-2026-${suffix}`;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      _hasHydrated: false,
      customer: INITIAL_CUSTOMER,
      bookings: SEED_BOOKINGS,
      draft: INITIAL_BOOKING_DRAFT,
      notifications: SEED_NOTIFICATIONS,
      isSubmittingBooking: false,

      setHasHydrated: (value) => set({ _hasHydrated: value }),

      updateDraft: (patch) =>
        set((state) => ({
          draft: {
            ...state.draft,
            ...patch,
          },
        })),

      setDraftStep: (step) =>
        set((state) => ({
          draft: {
            ...state.draft,
            currentStep: Math.min(5, Math.max(1, step)),
          },
        })),

      selectCompanionForBooking: (companionId) =>
        set((state) => ({
          draft: {
            ...state.draft,
            companionId,
            dressCode:
              state.draft.dressCode ||
              state.customer.preferences.preferredDressCode ||
              "Traditional Attire",
            currentStep: 2,
          },
        })),

      abandonDraft: () =>
        set((state) => ({
          draft: {
            ...INITIAL_BOOKING_DRAFT,
            dressCode: state.customer.preferences.preferredDressCode,
          },
        })),

      confirmBooking: () => {
        const state = get();
        if (state.isSubmittingBooking) {
          return null;
        }

        const companion = getCompanionById(state.draft.companionId);
        const validated = bookingConfirmationInputSchema.safeParse({
          companionId: state.draft.companionId,
          occasion: state.draft.occasion,
          venuePreference: state.draft.venuePreference,
          date: state.draft.date,
          startTime: state.draft.startTime,
          durationHours: state.draft.durationHours,
          addOnIds: state.draft.addOnIds,
          dressCode: state.draft.dressCode,
          interactionPreferences: state.draft.interactionPreferences,
        });

        if (!companion || !validated.success) {
          return null;
        }

        set({ isSubmittingBooking: true });

        try {
          const pricing = calculateBookingPricing(
            companion.hourlyRate,
            state.draft.durationHours,
            state.draft.addOnIds,
            ADD_ONS
          );

          const id = `bk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
          const reference = generateBookingReference();
          const createdAt = new Date().toISOString();

          const newBooking: Booking = {
            id,
            reference,
            companionId: companion.id,
            occasion: state.draft.occasion as Occasion,
            date: state.draft.date,
            startTime: state.draft.startTime,
            durationHours: state.draft.durationHours,
            venuePreference: state.draft.venuePreference as VenuePreference,
            addOnIds: pricing.addOns.map((item) => item.id),
            addOns: pricing.addOns,
            dressCode: state.draft.dressCode as DressCode,
            interactionPreferences: [...state.draft.interactionPreferences],
            hourlyRate: pricing.hourlyRate,
            addOnTotal: pricing.addOnSubtotal,
            total: pricing.total,
            status: "confirmed",
            createdAt,
            isDemo: true,
          };

          const confirmationNotification: PortalNotification = {
            id: `notif-${Date.now()}-conf`,
            title: "Booking Confirmation Ready",
            message: `Simulated reference ${reference} with ${companion.name} is confirmed. Please prepare your family.`,
            createdAt,
            read: false,
            category: "confirmation",
          };

          const assignmentNotification: PortalNotification = {
            id: `notif-${Date.now()}-assign`,
            title: "Your Christmas Gentleman Has Been Assigned",
            message: `${companion.name} (${companion.occupation}) has accepted your fictional December itinerary.`,
            createdAt,
            read: false,
            category: "assignment",
          };

          set({
            bookings: [newBooking, ...state.bookings],
            notifications: [
              confirmationNotification,
              assignmentNotification,
              ...state.notifications,
            ],
            draft: {
              ...INITIAL_BOOKING_DRAFT,
              dressCode: state.customer.preferences.preferredDressCode,
            },
            isSubmittingBooking: false,
          });

          return newBooking;
        } catch {
          set({ isSubmittingBooking: false });
          return null;
        }
      },

      cancelBooking: (bookingId) => {
        const state = get();
        const target = state.bookings.find((item) => item.id === bookingId);
        if (!target || !isBookingCancellable(target)) {
          return false;
        }

        const companion = getCompanionById(target.companionId);
        const cancellationNotification: PortalNotification = {
          id: `notif-${Date.now()}-cancel`,
          title: "Booking Cancelled",
          message: `Simulated booking ${target.reference}${companion ? ` with ${companion.name}` : ""} has been marked as cancelled.`,
          createdAt: new Date().toISOString(),
          read: false,
          category: "cancellation",
        };

        set({
          bookings: state.bookings.map((item) =>
            item.id === bookingId ? { ...item, status: "cancelled" } : item
          ),
          notifications: [cancellationNotification, ...state.notifications],
        });

        return true;
      },

      updateCustomerProfile: (updates) =>
        set((state) => ({
          customer: {
            ...state.customer,
            displayName: updates.displayName,
            preferences: {
              preferredTier: updates.preferredTier,
              preferredDressCode: updates.preferredDressCode,
            },
          },
        })),

      markNotificationRead: (notificationId) =>
        set((state) => ({
          notifications: state.notifications.map((item) =>
            item.id === notificationId ? { ...item, read: true } : item
          ),
        })),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((item) => ({
            ...item,
            read: true,
          })),
        })),

      resetDemoData: () => {
        resetDemoSessionKey(STORAGE_KEYS.DEMO_SESSION);
        set({
          customer: INITIAL_CUSTOMER,
          bookings: SEED_BOOKINGS,
          draft: INITIAL_BOOKING_DRAFT,
          notifications: SEED_NOTIFICATIONS,
          isSubmittingBooking: false,
        });
      },
    }),
    {
      name: STORAGE_KEYS.APP,
      version: PERSISTENCE_VERSION,
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (state) => ({
        customer: state.customer,
        bookings: state.bookings,
        draft: state.draft,
        notifications: state.notifications,
      }),
      migrate: (persistedState) =>
        migrateAndValidatePersistedState(persistedState),
      merge: (persistedState, currentState) => {
        const validated = migrateAndValidatePersistedState(persistedState);
        return {
          ...currentState,
          ...validated,
        };
      },
      onRehydrateStorage: () => (state) => {
        touchDemoSession(STORAGE_KEYS.DEMO_SESSION);
        state?.setHasHydrated(true);
      },
    }
  )
);
