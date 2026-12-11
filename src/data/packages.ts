import type {
  DressCode,
  InteractionPreference,
  Occasion,
  TierMeta,
  VenuePreference,
} from "@/types";

export const TIER_LIST: TierMeta[] = [
  {
    id: "nonchalant",
    name: "The Nonchalant Boyfriend",
    shortName: "Nonchalant",
    hourlyRate: 5000,
    tagline: "Relaxed, unbothered, emotionally economical.",
    description:
      "Ideal when you simply need warm male presence on the couch, one well-timed nod, and zero unnecessary dialogue.",
    specialities: [
      "Strategic indifference",
      "Selective communication",
      "Minimal emotional expenditure",
      "Unbothered family appearances",
    ],
    badgeLabel: "Tier I • Essential",
  },
  {
    id: "decent",
    name: "The Decent Gentleman",
    shortName: "Decent Gentleman",
    hourlyRate: 10000,
    tagline: "Respectful, responsible, polite and family-approved.",
    description:
      "Raised with impeccable home training. Greets elders at the door, praises your mother's jollof rice, and offers to help with plates.",
    specialities: [
      "Excellent home training",
      "Respectful greetings",
      "Proper table manners",
      "Impressive conversation",
      "Parental approval",
    ],
    badgeLabel: "Tier II • Classic",
  },
  {
    id: "devoted",
    name: "The Devoted Boyfriend",
    shortName: "Devoted",
    hourlyRate: 100000,
    tagline: "Attentive, thoughtful, romantic and emotionally intelligent.",
    description:
      "Remembers your auntie's knee surgery, notices when you need rescuing from marriage questions, and looks genuinely smitten.",
    specialities: [
      "Remembering important dates",
      "Thoughtful gestures",
      "Romantic compliments",
      "Attentiveness",
      "Family engagement",
    ],
    badgeLabel: "Tier III • Signature",
  },
  {
    id: "ceo",
    name: "The Domineering CEO",
    shortName: "Domineering CEO",
    hourlyRate: 1000000,
    tagline: "Wealthy, confident, commanding and intimidatingly successful.",
    description:
      "Arrives with immaculate presence, speaks casually about Q4 acquisitions, and leaves your father asking for his WhatsApp number.",
    specialities: [
      "Executive presence",
      "Luxury lifestyle",
      "Corporate intimidation",
      "Impressive gifts",
      "Unnecessarily expensive appearances",
    ],
    badgeLabel: "Tier IV • Privé",
  },
];

export const TIER_MAP: Record<TierMeta["id"], TierMeta> = TIER_LIST.reduce(
  (acc, tier) => {
    acc[tier.id] = tier;
    return acc;
  },
  {} as Record<TierMeta["id"], TierMeta>
);

export const OCCASION_OPTIONS: Array<{
  id: Occasion;
  label: string;
  description: string;
}> = [
  {
    id: "christmas-dinner",
    label: "Christmas Family Dinner",
    description: "Graceful arrival, strategic jollof compliments, and warm dessert diplomacy.",
  },
  {
    id: "church-service",
    label: "Church Christmas Service",
    description: "Front-row composure, tasteful Ankara or tailored suit, and polite usher greetings.",
  },
  {
    id: "family-reunion",
    label: "Family Reunion",
    description: "Endurance-grade poise for multi-hour questioning from cousins and aunties.",
  },
  {
    id: "wedding",
    label: "Wedding",
    description: "Aso-ebi ready, dance-floor composed, and immune to 'you are next' commentary.",
  },
  {
    id: "introduction",
    label: "Introduction to Parents",
    description: "High-stakes living-room choreography designed to earn instant parental peace.",
  },
  {
    id: "ex-revenge",
    label: "Annoy My Ex",
    description: "Effortless entrance, radiant posture, and deeply inconvenient happiness.",
  },
];

export const VENUE_OPTIONS: Array<{
  id: VenuePreference;
  label: string;
  note: string;
}> = [
  {
    id: "family-home",
    label: "Family Home",
    note: "Fictional living-room setting — no real address collected.",
  },
  {
    id: "restaurant",
    label: "Restaurant",
    note: "Upscale dining atmosphere with curated table etiquette.",
  },
  {
    id: "church",
    label: "Church",
    note: "Reverent arrival and post-service foyer greetings.",
  },
  {
    id: "event-venue",
    label: "Event Venue",
    note: "Marquee, banquet hall, or festive December reception.",
  },
  {
    id: "somewhere-dramatic",
    label: "Somewhere Dramatic",
    note: "Rooftop terrace, hotel lobby, or cinema-worthy entrance.",
  },
];

export const DURATION_OPTIONS = [1, 3, 6, 12, 24] as const;

export const DRESS_CODE_OPTIONS: Array<{
  value: DressCode;
  description: string;
}> = [
  {
    value: "Traditional Attire",
    description: "Crisp agbada, senator wear, or tailored kaftan.",
  },
  {
    value: "Corporate Suit",
    description: "Bespoke double-breasted or sharp Savile-style suiting.",
  },
  {
    value: "Smart Casual",
    description: "Structured linen shirt, loafers, and effortless poise.",
  },
  {
    value: "Christmas-Themed Outfit",
    description: "Deep emerald or burgundy knitwear with festive polish.",
  },
  {
    value: "Custom Formal Wear",
    description: "Black-tie evening tailoring for high-drama arrivals.",
  },
];

export const INTERACTION_PREFERENCES: InteractionPreference[] = [
  "Speak respectfully to elders",
  "Participate in family conversations",
  "Help with serving food",
  "Discuss career and business",
  "Participate in family photographs",
  "Remain mysterious and sophisticated",
];
