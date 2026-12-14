import type {
  BookingDraft,
  BookingStatus,
  CompanionTier,
  DressCode,
  InteractionPreference,
  Occasion,
  VenuePreference,
} from "@/types";

export type NotificationCategory =
  | "assignment"
  | "confirmation"
  | "status"
  | "cancellation";

export type PersonalUser = {
  id: string;
  clerkUserId: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  createdAt: string;
  updatedAt: string;
};

export type PersonalProfile = {
  id: string;
  userId: string;
  displayName: string;
  preferredTier: CompanionTier | null;
  preferredDressCode: DressCode;
  createdAt: string;
  updatedAt: string;
};

export type PersonalBookingAddOnSnapshot = {
  id: string;
  addOnId: string;
  nameSnapshot: string;
  priceSnapshot: number;
  createdAt: string;
};

export type PersonalBooking = {
  id: string;
  userId: string;
  bookingReference: string;
  companionId: string;
  companionNameSnapshot: string;
  companionOccupationSnapshot: string;
  companionTierSnapshot: CompanionTier;
  occasion: Occasion;
  venuePreference: VenuePreference;
  bookingDate: string;
  startTime: string;
  durationHours: number;
  dressCode: DressCode;
  interactionPreferences: InteractionPreference[];
  hourlyRateSnapshot: number;
  addOnTotal: number;
  totalPrice: number;
  status: BookingStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  addOns: PersonalBookingAddOnSnapshot[];
};

export type PersonalBookingDraft = {
  id: string;
  userId: string;
  payload: BookingDraft;
  createdAt: string;
  updatedAt: string;
};

export type PersonalNotification = {
  id: string;
  userId: string;
  title: string;
  message: string;
  category: NotificationCategory;
  readAt: string | null;
  createdAt: string;
};

export type AuthenticatedAccountUser = {
  user: PersonalUser;
  profile: PersonalProfile;
};
