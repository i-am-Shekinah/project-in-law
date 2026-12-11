export type CompanionTier =
  | "nonchalant"
  | "decent"
  | "devoted"
  | "ceo";

export type Review = {
  id: string;
  author: string;
  rating: number;
  comment: string;
};

export type Companion = {
  id: string;
  slug: string;
  name: string;
  age: number;
  occupation: string;
  tier: CompanionTier;
  hourlyRate: number;
  tagline: string;
  bio: string;
  image: string;
  traits: string[];
  interests: string[];
  conversationTopics: string[];
  familyBehaviour: string;
  specialAbilities: string[];
  reviews: Review[];
  featured: boolean;
  availabilityLabel: string;
};

export type Occasion =
  | "christmas-dinner"
  | "church-service"
  | "family-reunion"
  | "wedding"
  | "introduction"
  | "ex-revenge";

export type VenuePreference =
  | "family-home"
  | "restaurant"
  | "church"
  | "event-venue"
  | "somewhere-dramatic";

export type DressCode =
  | "Traditional Attire"
  | "Corporate Suit"
  | "Smart Casual"
  | "Christmas-Themed Outfit"
  | "Custom Formal Wear";

export type InteractionPreference =
  | "Speak respectfully to elders"
  | "Participate in family conversations"
  | "Help with serving food"
  | "Discuss career and business"
  | "Participate in family photographs"
  | "Remain mysterious and sophisticated";

export type BookingStatus = "confirmed" | "completed" | "cancelled";

export type EffectiveBookingStatus = "upcoming" | "completed" | "cancelled";

export type AddOn = {
  id: string;
  name: string;
  description: string;
  price: number;
};

export type BookingAddOnSnapshot = {
  id: string;
  name: string;
  price: number;
};

export type BookingDraft = {
  companionId: string;
  occasion: Occasion | "";
  venuePreference: VenuePreference | "";
  date: string;
  startTime: string;
  durationHours: number;
  addOnIds: string[];
  dressCode: DressCode | "";
  interactionPreferences: InteractionPreference[];
  currentStep: number;
};

export type Booking = {
  id: string;
  reference: string;
  companionId: string;
  occasion: Occasion;
  date: string;
  startTime: string;
  durationHours: number;
  venuePreference: VenuePreference;
  addOnIds: string[];
  addOns: BookingAddOnSnapshot[];
  dressCode: DressCode;
  interactionPreferences: InteractionPreference[];
  hourlyRate: number;
  addOnTotal: number;
  total: number;
  status: BookingStatus;
  createdAt: string;
  isDemo: true;
};

export type Customer = {
  id: string;
  displayName: string;
  preferences: {
    preferredTier: CompanionTier | null;
    preferredDressCode: DressCode;
  };
};

export type PortalNotification = {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  category: "assignment" | "confirmation" | "status" | "cancellation";
};

export type TierMeta = {
  id: CompanionTier;
  name: string;
  shortName: string;
  hourlyRate: number;
  tagline: string;
  description: string;
  specialities: string[];
  badgeLabel: string;
};

export type Testimonial = {
  id: string;
  quote: string;
  author: string;
  location: string;
  tierLabel: string;
};

export type FaqItem = {
  id: string;
  category: "The Basics" | "Family Logistics" | "Pricing & Tiers" | "Booking Rules";
  question: string;
  answer: string;
};
