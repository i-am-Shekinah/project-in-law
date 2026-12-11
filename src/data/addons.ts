import type { AddOn } from "@/types";

export const ADD_ONS: AddOn[] = [
  {
    id: "gift-presentation",
    name: "Premium Gift Presentation",
    description:
      "Fictional luxury hamper arrival complete with suspiciously expensive wrapping paper for Mummy.",
    price: 15000,
  },
  {
    id: "family-greetings",
    name: "Professional Family Greetings",
    description:
      "Calibrated prostration, warm handshakes, and flattering elder recognition on cue.",
    price: 5000,
  },
  {
    id: "engagement-rumours",
    name: "Fake Engagement Rumours",
    description:
      "Subtle hints about 'consulting the elders early next year' guaranteed to silence aunties.",
    price: 25000,
  },
  {
    id: "father-in-law-impression",
    name: "Father-in-Law Impression Management",
    description:
      "Informed commentary on Nigerian politics, real estate yields, and Premier League tactics.",
    price: 20000,
  },
  {
    id: "matching-christmas-outfits",
    name: "Matching Christmas Outfits",
    description:
      "Coordinated emerald and ivory festive ensemble tailored for maximum family group chat impact.",
    price: 30000,
  },
  {
    id: "crypto-mastery",
    name: "Cryptocurrency Conversation Mastery",
    description:
      "Confident jargon deployment whenever your cousin tries to pitch a questionable token.",
    price: 10000,
  },
];

export const ADD_ON_MAP: Record<string, AddOn> = ADD_ONS.reduce(
  (acc, addOn) => {
    acc[addOn.id] = addOn;
    return acc;
  },
  {} as Record<string, AddOn>
);
