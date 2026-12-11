import type { Booking, BookingDraft, Customer, PortalNotification } from "@/types";

export const INITIAL_CUSTOMER: Customer = {
  id: "cust-princess-ibadan",
  displayName: "Princess of Ibadan",
  preferences: {
    preferredTier: "devoted",
    preferredDressCode: "Traditional Attire",
  },
};

export const INITIAL_BOOKING_DRAFT: BookingDraft = {
  companionId: "",
  occasion: "",
  venuePreference: "",
  date: "2026-12-25",
  startTime: "14:00",
  durationHours: 3,
  addOnIds: [],
  dressCode: "Traditional Attire",
  interactionPreferences: [
    "Speak respectfully to elders",
    "Participate in family photographs",
  ],
  currentStep: 1,
};

export const SEED_BOOKINGS: Booking[] = [
  {
    id: "bk-seed-2026-01",
    reference: "GNNS-2026-XMAS1",
    companionId: "comp-nathaniel",
    occasion: "christmas-dinner",
    date: "2026-12-25",
    startTime: "15:00",
    durationHours: 6,
    venuePreference: "family-home",
    addOnIds: ["gift-presentation", "family-greetings"],
    addOns: [
      {
        id: "gift-presentation",
        name: "Premium Gift Presentation",
        price: 15000,
      },
      {
        id: "family-greetings",
        name: "Professional Family Greetings",
        price: 5000,
      },
    ],
    dressCode: "Traditional Attire",
    interactionPreferences: [
      "Speak respectfully to elders",
      "Participate in family conversations",
      "Participate in family photographs",
    ],
    hourlyRate: 100000,
    addOnTotal: 20000,
    total: 620000,
    status: "confirmed",
    createdAt: "2026-12-08T10:30:00.000Z",
    isDemo: true,
  },
  {
    id: "bk-seed-2026-02",
    reference: "GNNS-2026-CEO02",
    companionId: "comp-alexander",
    occasion: "introduction",
    date: "2026-12-28",
    startTime: "17:00",
    durationHours: 3,
    venuePreference: "restaurant",
    addOnIds: ["father-in-law-impression", "engagement-rumours"],
    addOns: [
      {
        id: "father-in-law-impression",
        name: "Father-in-Law Impression Management",
        price: 20000,
      },
      {
        id: "engagement-rumours",
        name: "Fake Engagement Rumours",
        price: 25000,
      },
    ],
    dressCode: "Corporate Suit",
    interactionPreferences: [
      "Speak respectfully to elders",
      "Discuss career and business",
      "Remain mysterious and sophisticated",
    ],
    hourlyRate: 1000000,
    addOnTotal: 45000,
    total: 3045000,
    status: "confirmed",
    createdAt: "2026-12-09T14:15:00.000Z",
    isDemo: true,
  },
  {
    id: "bk-seed-2026-03",
    reference: "GNNS-2026-DEC03",
    companionId: "comp-daniel",
    occasion: "church-service",
    date: "2026-12-06",
    startTime: "09:30",
    durationHours: 3,
    venuePreference: "church",
    addOnIds: ["family-greetings"],
    addOns: [
      {
        id: "family-greetings",
        name: "Professional Family Greetings",
        price: 5000,
      },
    ],
    dressCode: "Traditional Attire",
    interactionPreferences: [
      "Speak respectfully to elders",
      "Participate in family photographs",
    ],
    hourlyRate: 10000,
    addOnTotal: 5000,
    total: 35000,
    status: "completed",
    createdAt: "2026-12-01T08:00:00.000Z",
    isDemo: true,
  },
  {
    id: "bk-seed-2026-04",
    reference: "GNNS-2026-NON04",
    companionId: "comp-chuka",
    occasion: "ex-revenge",
    date: "2026-12-02",
    startTime: "19:00",
    durationHours: 1,
    venuePreference: "somewhere-dramatic",
    addOnIds: ["crypto-mastery"],
    addOns: [
      {
        id: "crypto-mastery",
        name: "Cryptocurrency Conversation Mastery",
        price: 10000,
      },
    ],
    dressCode: "Smart Casual",
    interactionPreferences: ["Remain mysterious and sophisticated"],
    hourlyRate: 5000,
    addOnTotal: 10000,
    total: 15000,
    status: "cancelled",
    createdAt: "2026-11-28T16:45:00.000Z",
    isDemo: true,
  },
];

export const SEED_NOTIFICATIONS: PortalNotification[] = [
  {
    id: "notif-seed-1",
    title: "Christmas Gentleman Assigned (Fictional)",
    message:
      "Nathaniel has reviewed your fictional family dossier and rehearsed complimenting your mother's jollof rice.",
    createdAt: "2026-12-10T09:15:00.000Z",
    read: false,
    category: "assignment",
  },
  {
    id: "notif-seed-2",
    title: "CEO Boardroom Update",
    message:
      "Your imaginary CEO Alexander is currently in a fictional Q4 board meeting and will bring his intimidating briefcase.",
    createdAt: "2026-12-09T18:00:00.000Z",
    read: false,
    category: "status",
  },
  {
    id: "notif-seed-3",
    title: "Booking Confirmation Ready",
    message:
      "Simulated confirmation receipt for reference GNNS-2026-XMAS1 is ready for printing.",
    createdAt: "2026-12-08T10:35:00.000Z",
    read: true,
    category: "confirmation",
  },
];
