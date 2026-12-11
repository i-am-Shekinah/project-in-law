import { z } from "zod";
import { ADD_ON_MAP } from "@/data/addons";
import {
  INITIAL_BOOKING_DRAFT,
  INITIAL_CUSTOMER,
  SEED_BOOKINGS,
  SEED_NOTIFICATIONS,
} from "@/data/seed";
import { isValidCalendarDate, isValidTimeString } from "@/lib/booking-lifecycle";
import type {
  Booking,
  BookingAddOnSnapshot,
  BookingDraft,
  Customer,
  PortalNotification,
} from "@/types";

export const PERSISTENCE_VERSION = 2;

const tierEnum = z.enum(["nonchalant", "decent", "devoted", "ceo"]);
const occasionEnum = z.enum([
  "christmas-dinner",
  "church-service",
  "family-reunion",
  "wedding",
  "introduction",
  "ex-revenge",
]);
const venueEnum = z.enum([
  "family-home",
  "restaurant",
  "church",
  "event-venue",
  "somewhere-dramatic",
]);
const dressCodeEnum = z.enum([
  "Traditional Attire",
  "Corporate Suit",
  "Smart Casual",
  "Christmas-Themed Outfit",
  "Custom Formal Wear",
]);
const interactionPrefEnum = z.enum([
  "Speak respectfully to elders",
  "Participate in family conversations",
  "Help with serving food",
  "Discuss career and business",
  "Participate in family photographs",
  "Remain mysterious and sophisticated",
]);

export const persistedCustomerSchema: z.ZodType<Customer> = z.object({
  id: z.string().min(1),
  displayName: z.string().trim().min(1).max(80),
  preferences: z.object({
    preferredTier: tierEnum.nullable(),
    preferredDressCode: dressCodeEnum,
  }),
});

export const persistedAddOnSnapshotSchema: z.ZodType<BookingAddOnSnapshot> =
  z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    price: z.number().int().nonnegative(),
  });

const rawPersistedBookingSchema = z.object({
  id: z.string().min(1),
  reference: z.string().min(1),
  companionId: z.string().min(1),
  occasion: occasionEnum,
  date: z.string().refine(isValidCalendarDate),
  startTime: z.string().refine(isValidTimeString),
  durationHours: z.number().int().positive(),
  venuePreference: venueEnum,
  addOnIds: z.array(z.string()).default([]),
  addOns: z.array(persistedAddOnSnapshotSchema).optional(),
  dressCode: dressCodeEnum,
  interactionPreferences: z.array(interactionPrefEnum).min(1),
  hourlyRate: z.number().int().nonnegative(),
  addOnTotal: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
  status: z.enum(["confirmed", "completed", "cancelled"]),
  createdAt: z.string().min(1),
  isDemo: z.literal(true).default(true),
});

export const persistedDraftSchema: z.ZodType<BookingDraft> = z.object({
  companionId: z.string(),
  occasion: z.union([occasionEnum, z.literal("")]),
  venuePreference: z.union([venueEnum, z.literal("")]),
  date: z
    .string()
    .refine((val) => val === "" || isValidCalendarDate(val)),
  startTime: z
    .string()
    .refine((val) => val === "" || isValidTimeString(val)),
  durationHours: z
    .number()
    .int()
    .refine((val) => [1, 3, 6, 12, 24].includes(val)),
  addOnIds: z.array(z.string()),
  dressCode: z.union([dressCodeEnum, z.literal("")]),
  interactionPreferences: z.array(interactionPrefEnum),
  currentStep: z.number().int().min(1).max(5),
});

export const persistedNotificationSchema: z.ZodType<PortalNotification> =
  z.object({
    id: z.string().min(1),
    title: z.string().min(1),
    message: z.string().min(1),
    createdAt: z.string().min(1),
    read: z.boolean(),
    category: z.enum(["assignment", "confirmation", "status", "cancellation"]),
  });

export type PersistedAppSlice = {
  customer: Customer;
  bookings: Booking[];
  draft: BookingDraft;
  notifications: PortalNotification[];
};

function backfillLegacyAddOns(addOnIds: string[]): BookingAddOnSnapshot[] {
  const seen = new Set<string>();
  const snapshots: BookingAddOnSnapshot[] = [];

  for (const id of addOnIds) {
    if (seen.has(id)) continue;
    seen.add(id);
    const catalogItem = ADD_ON_MAP[id];
    if (catalogItem) {
      snapshots.push({
        id: catalogItem.id,
        name: catalogItem.name,
        price: catalogItem.price,
      });
    } else {
      snapshots.push({
        id,
        name: id,
        price: 0,
      });
    }
  }

  return snapshots;
}

function normalizeBookingRecord(raw: unknown): Booking | null {
  const parsed = rawPersistedBookingSchema.safeParse(raw);
  if (!parsed.success) {
    return null;
  }

  const data = parsed.data;
  const addOns =
    data.addOns && data.addOns.length > 0
      ? data.addOns
      : data.addOnIds.length > 0
        ? backfillLegacyAddOns(data.addOnIds)
        : [];

  return {
    id: data.id,
    reference: data.reference,
    companionId: data.companionId,
    occasion: data.occasion,
    date: data.date,
    startTime: data.startTime,
    durationHours: data.durationHours,
    venuePreference: data.venuePreference,
    addOnIds: addOns.length > 0 ? addOns.map((item) => item.id) : data.addOnIds,
    addOns,
    dressCode: data.dressCode,
    interactionPreferences: data.interactionPreferences,
    hourlyRate: data.hourlyRate,
    addOnTotal: data.addOnTotal,
    total: data.total,
    status: data.status,
    createdAt: data.createdAt,
    isDemo: true,
  };
}

export function migrateAndValidatePersistedState(
  persistedState: unknown
): PersistedAppSlice {
  const fallback: PersistedAppSlice = {
    customer: INITIAL_CUSTOMER,
    bookings: SEED_BOOKINGS,
    draft: INITIAL_BOOKING_DRAFT,
    notifications: SEED_NOTIFICATIONS,
  };

  if (!persistedState || typeof persistedState !== "object") {
    return fallback;
  }

  const record = persistedState as Record<string, unknown>;

  const customerParsed = persistedCustomerSchema.safeParse(record.customer);
  const customer = customerParsed.success
    ? customerParsed.data
    : INITIAL_CUSTOMER;

  let bookings: Booking[] = SEED_BOOKINGS;
  if (Array.isArray(record.bookings)) {
    const validBookings = record.bookings
      .map(normalizeBookingRecord)
      .filter((item): item is Booking => item !== null);

    if (record.bookings.length === 0 || validBookings.length > 0) {
      bookings = validBookings;
    }
  }

  const draftParsed = persistedDraftSchema.safeParse(record.draft);
  const draft = draftParsed.success ? draftParsed.data : INITIAL_BOOKING_DRAFT;

  let notifications: PortalNotification[] = SEED_NOTIFICATIONS;
  if (Array.isArray(record.notifications)) {
    const validNotifications = record.notifications
      .map((item) => persistedNotificationSchema.safeParse(item))
      .filter((res): res is { success: true; data: PortalNotification } => res.success)
      .map((res) => res.data);

    if (record.notifications.length === 0 || validNotifications.length > 0) {
      notifications = validNotifications;
    }
  }

  return {
    customer,
    bookings,
    draft,
    notifications,
  };
}
