import type { Companion } from "@/types";

export const COMPANIONS: Companion[] = [
  // Tier 1: The Nonchalant Boyfriend (₦5,000/hour)
  {
    id: "comp-chuka",
    slug: "chuka",
    name: "Chuka",
    age: 27,
    occupation: "Software Developer",
    tier: "nonchalant",
    hourlyRate: 5000,
    tagline: "I don't know what you want me to say, babe.",
    bio: "Chuka deploys production code at 2 AM and emotional warmth in strictly measured micro-doses. Dressed in minimalist slate monochrome, he sits calmly in your living room, nods respectfully at Uncle Segun's WhatsApp forwards, and refuses to be rattled by marriage timelines.",
    image: "/images/companions/chuka.webp",
    traits: ["Unbothered", "Minimalist", "Dry Humour", "Low-Maintenance"],
    interests: ["Mechanical keyboards", "Late-night suya", "Noise-cancelling headphones", "Espresso"],
    conversationTopics: ["Remote work realities", "Tech stacks", "Why Lagos traffic builds character"],
    familyBehaviour:
      "Sits upright with serene detachment, offers a respectful 'Good afternoon, ma', and checks his wristwatch only once every ninety minutes.",
    specialAbilities: [
      "Strategic indifference during auntie interrogations",
      "One-word answers that somehow sound profound",
      "Maintains resting unimpressed face around exes",
    ],
    reviews: [
      {
        id: "rev-chuka-1",
        author: "Teniola, Lekki (Fictional Client)",
        rating: 5,
        comment:
          "My cousin tried to brag about his new car and Chuka just said 'Cool.' The cousin hasn't recovered.",
      },
      {
        id: "rev-chuka-2",
        author: "Kemi, Yaba (Fictional Client)",
        rating: 4,
        comment:
          "Spoke approximately eleven sentences in three hours. My mother called him 'very focused and serious'.",
      },
    ],
    featured: true,
    availabilityLabel: "Available for Dec 2026",
  },
  {
    id: "comp-tobi",
    slug: "tobi",
    name: "Tobi",
    age: 26,
    occupation: "Photographer",
    tier: "nonchalant",
    hourlyRate: 5000,
    tagline: "Seen. Will respond when necessary.",
    bio: "Armed with a vintage Leica around his neck and effortless cool, Tobi treats family Christmas gatherings like an editorial documentary. He says very little, captures suspiciously flattering family portraits, and leaves everyone convinced he is deeply artistic and slightly mysterious.",
    image: "/images/companions/tobi.webp",
    traits: ["Observant", "Artistic", "Economical", "Composed"],
    interests: ["35mm film", "Golden hour lighting", "Vinyl records", "Gallery openings"],
    conversationTopics: ["Visual storytelling", "Architectural light", "Good palm wine"],
    familyBehaviour:
      "Compliments the living-room lighting, takes two candid portraits of your grandmother, and retires quietly to the corner sofa.",
    specialAbilities: [
      "Instant family WhatsApp profile picture upgrade",
      "Selective verbal engagement",
      "Makes silence feel like high-art curation",
    ],
    reviews: [
      {
        id: "rev-tobi-1",
        author: "Sade, Surulere (Fictional Client)",
        rating: 5,
        comment:
          "He took one portrait of Mummy and she forgot to ask me when I'm bringing my 'real' fiancé.",
      },
    ],
    featured: false,
    availabilityLabel: "Limited Festive Slots",
  },
  {
    id: "comp-malik",
    slug: "malik",
    name: "Malik",
    age: 29,
    occupation: "Music Executive",
    tier: "nonchalant",
    hourlyRate: 5000,
    tagline: "Relax. Everything is under control.",
    bio: "Malik moves at half the speed of everyone else in Lagos and somehow arrives right on time. With tinted sunglasses indoors until greeted by elders, he radiates quiet industry authority without over-explaining what his 'projects in Q1' actually involve.",
    image: "/images/companions/malik.webp",
    traits: ["Calm", "Poised", "Street-Smart", "Unflappable"],
    interests: ["Afrobeats mastering", "Tailored linen", "Studio acoustics", "Grilled fish"],
    conversationTopics: ["Sound design", "December concert calendars", "Staying unbothered"],
    familyBehaviour:
      "Lowers his sunglasses for elders, addresses your dad as 'Chairman', and calmly rescues awkward silences with a smooth nod.",
    specialAbilities: [
      "De-escalates tense family debates effortlessly",
      "Unbothered aura under heavy questioning",
      "Curates impeccable Christmas dinner playlists",
    ],
    reviews: [
      {
        id: "rev-malik-1",
        author: "Bisi, Ikeja (Fictional Client)",
        rating: 5,
        comment:
          "My uncle asked what he does and Malik replied 'Distribution.' Nobody dared ask follow-up questions.",
      },
    ],
    featured: false,
    availabilityLabel: "Available for Dec 2026",
  },

  // Tier 2: The Decent Gentleman (₦10,000/hour)
  {
    id: "comp-daniel",
    slug: "daniel",
    name: "Daniel",
    age: 30,
    occupation: "Architect",
    tier: "decent",
    hourlyRate: 10000,
    tagline: "Good evening, sir. Thank you for having me.",
    bio: "Daniel has never arrived empty-handed in his fictional life. Trained in structural precision and impeccable Nigerian home training, he admires your parents' ceiling moulding, greets every elder by full title, and radiates stable husband-material energy.",
    image: "/images/companions/daniel.webp",
    traits: ["Respectful", "Polished", "Reliable", "Articulate"],
    interests: ["Tropical modernism", "Classic jazz", "Sketching", "Home-cooked stew"],
    conversationTopics: ["Estate design", "Urban planning", "Honouring family traditions"],
    familyBehaviour:
      "Removes shoes if appropriate, stands when elders enter, and praises the host's hospitality with genuine warmth.",
    specialAbilities: [
      "Subtle complimenting of your father's house layout",
      "Impeccable table manners",
      "Immediate mother-in-law trust rating",
    ],
    reviews: [
      {
        id: "rev-daniel-1",
        author: "Funke, Ibadan (Fictional Client)",
        rating: 5,
        comment:
          "Mummy asked why I hadn't brought Daniel since Easter. Best fictional ₦30,000 I ever spent.",
      },
    ],
    featured: true,
    availabilityLabel: "High Festive Demand",
  },
  {
    id: "comp-femi",
    slug: "femi",
    name: "Femi",
    age: 31,
    occupation: "Investment Analyst",
    tier: "decent",
    hourlyRate: 10000,
    tagline: "I believe family is important, ma.",
    bio: "Femi speaks softly, carries a crisp leather portfolio, and understands the delicate art of balancing treasury bills with respectful nods toward Grandma. He turns interrogations into reassuring conversations about long-term stability.",
    image: "/images/companions/femi.webp",
    traits: ["Courteous", "Thoughtful", "Composed", "Measured"],
    interests: ["Macroeconomics", "Chess", "Biographies", "Sunday jollof"],
    conversationTopics: ["Long-term planning", "Family values", "Sensible investments"],
    familyBehaviour:
      "Listens intently to elders' stories from the 1980s and remembers everyone's name before dessert is served.",
    specialAbilities: [
      "Diplomatic deflection of wedding-date questions",
      "Wins over sceptical uncles in under ten minutes",
      "Fluent small talk across generations",
    ],
    reviews: [
      {
        id: "rev-femi-1",
        author: "Adaeze, Abuja (Fictional Client)",
        rating: 5,
        comment:
          "Femi listened to my uncle talk about pension reform for forty minutes without blinking. Heroic.",
      },
    ],
    featured: false,
    availabilityLabel: "Available for Dec 2026",
  },
  {
    id: "comp-david",
    slug: "david",
    name: "David",
    age: 32,
    occupation: "Doctor",
    tier: "decent",
    hourlyRate: 10000,
    tagline: "Please, allow me to help with the dishes.",
    bio: "Nothing disarms a Nigerian mother faster than a respectful medical doctor offering to clear plates. David combines gentle bedside poise with encyclopaedic patience for aunties asking informal questions about blood pressure and knee pain.",
    image: "/images/companions/david.webp",
    traits: ["Warm", "Humble", "Attentive", "Chivalrous"],
    interests: ["Public health", "Acoustic guitar", "Running", "Peppersoup"],
    conversationTopics: ["Wellness tips", "Community service", "Gratitude"],
    familyBehaviour:
      "Offers to carry serving trays, checks if Grandma is comfortable, and declines nothing politely offered on a plate.",
    specialAbilities: [
      "Instant 'husband material' endorsement from aunties",
      "Free fictional blood-pressure reassurance",
      "Voluntary kitchen cleanup diplomacy",
    ],
    reviews: [
      {
        id: "rev-david-1",
        author: "Ngozi, Enugu (Fictional Client)",
        rating: 5,
        comment:
          "He carried the cooler of drinks from the boot and offered to wash plates. My mother nearly cried.",
      },
    ],
    featured: false,
    availabilityLabel: "Available for Dec 2026",
  },

  // Tier 3: The Devoted Boyfriend (₦100,000/hour)
  {
    id: "comp-nathaniel",
    slug: "nathaniel",
    name: "Nathaniel",
    age: 33,
    occupation: "Entrepreneur",
    tier: "devoted",
    hourlyRate: 100000,
    tagline: "Have you eaten? I ordered your favourite.",
    bio: "Nathaniel treats your emotional comfort like a flagship luxury launch. Before anyone asks why you're still single, he subtly adjusts your chair, hands you sparkling water, and mentions how proud he is of everything you achieved this year.",
    image: "/images/companions/nathaniel.webp",
    traits: ["Affectionate", "Perceptive", "Generous", "Chivalrous"],
    interests: ["Hospitality", "Fine dining", "Travel curation", "Handwritten notes"],
    conversationTopics: ["Celebrating your wins", "Shared goals", "Thoughtful holiday traditions"],
    familyBehaviour:
      "Sits close enough to signal devotion, remembers your siblings' names, and ensures your glass is never empty.",
    specialAbilities: [
      "Pre-emptive rescue from awkward family corners",
      "Effortless public admiration of your achievements",
      "Unmatched coat-holding and door-opening choreography",
    ],
    reviews: [
      {
        id: "rev-nathaniel-1",
        author: "Zainab, Victoria Island (Fictional Client)",
        rating: 5,
        comment:
          "He brought warm small chops 'just in case dinner runs late'. My sisters were taking notes.",
      },
    ],
    featured: true,
    availabilityLabel: "Signature Concierge Pick",
  },
  {
    id: "comp-emmanuel",
    slug: "emmanuel",
    name: "Emmanuel",
    age: 34,
    occupation: "Lawyer",
    tier: "devoted",
    hourlyRate: 100000,
    tagline: "I've been looking forward to meeting your family.",
    bio: "A Senior Advocate of Fictional Charm, Emmanuel cross-examines nosy relatives with silky politeness until they end up defending why you deserve more peace. Charismatic, fluent, and endlessly romantic, he makes every entrance feel purposeful.",
    image: "/images/companions/emmanuel.webp",
    traits: ["Eloquent", "Protective", "Romantic", "Sharp"],
    interests: ["Constitutional history", "Tailored suits", "Espresso tastings", "Art collecting"],
    conversationTopics: ["Literature", "Protecting peace", "Memorable family milestones"],
    familyBehaviour:
      "Engages elders with courtroom poise and turns every family photo into an anniversary-worthy portrait.",
    specialAbilities: [
      "Velvet-glove rebuttal of nosy interrogation",
      "Heartfelt toast delivery at Christmas dinner",
      "Remembering every relative's title accurately",
    ],
    reviews: [
      {
        id: "rev-emmanuel-1",
        author: "Chidinma, Ikoyi (Fictional Client)",
        rating: 5,
        comment:
          "When my auntie brought up marriage, Emmanuel smiled and quoted scripture with so much charm she applauded.",
      },
    ],
    featured: false,
    availabilityLabel: "Limited Festive Slots",
  },
  {
    id: "comp-gabriel",
    slug: "gabriel",
    name: "Gabriel",
    age: 31,
    occupation: "Creative Director",
    tier: "devoted",
    hourlyRate: 100000,
    tagline: "I noticed you were uncomfortable. Would you like us to leave?",
    bio: "Emotionally fluent and impeccably styled, Gabriel reads room energy like a luxury runway director. He notices subtle glances across the dining table, delivers sincere compliments at the exact right second, and makes exit strategies feel deeply romantic.",
    image: "/images/companions/gabriel.webp",
    traits: ["Empathetic", "Stylish", "Attentive", "Intuitive"],
    interests: ["Editorial fashion", "Contemporary African art", "Scent curation", "Cinema"],
    conversationTopics: ["Design culture", "Emotional intelligence", "Aesthetic living"],
    familyBehaviour:
      "Compliments your mother's gele, coordinates seamlessly with your outfit, and stays attuned to your mood all evening.",
    specialAbilities: [
      "Telepathic exit cue detection",
      "Outfit coordination & photo posing guidance",
      "Sincere compliments that melt icy relatives",
    ],
    reviews: [
      {
        id: "rev-gabriel-1",
        author: "Tolu, Lekki Phase 1 (Fictional Client)",
        rating: 5,
        comment:
          "He noticed one raised eyebrow from me and immediately invented an urgent charity gala so we could leave early.",
      },
    ],
    featured: false,
    availabilityLabel: "Available for Dec 2026",
  },

  // Tier 4: The Domineering CEO (₦1,000,000/hour)
  {
    id: "comp-alexander",
    slug: "alexander",
    name: "Alexander",
    age: 38,
    occupation: "Real Estate Magnate",
    tier: "ceo",
    hourlyRate: 1000000,
    tagline: "Your father and I have a meeting next week.",
    bio: "Alexander does not merely attend Christmas dinner; he quietly elevates the property value of the entire street. With bespoke cashmere tailoring, a commanding baritone, and casual references to Ikoyi waterfront developments, he leaves relatives stunned into silence.",
    image: "/images/companions/alexander.webp",
    traits: ["Commanding", "Opulent", "Decisive", "Formidable"],
    interests: ["Skyline developments", "Private aviation", "Rare horology", "Fine Bordeaux"],
    conversationTopics: ["Commercial zoning", "Generational wealth", "Legacy architecture"],
    familyBehaviour:
      "Shakes your father's hand like a merger partner, speaks respectfully yet briefly, and treats luxury hampers as pocket change.",
    specialAbilities: [
      "Intimidates loud cousins with quiet eye contact",
      "Makes fathers ask for his business card",
      "Turns living rooms into boardrooms effortlessly",
    ],
    reviews: [
      {
        id: "rev-alexander-1",
        author: "Damilola, Banana Island (Fictional Client)",
        rating: 5,
        comment:
          "My uncle started boasting about his duplex and Alexander casually asked which hemisphere. Nobody spoke for ten minutes.",
      },
    ],
    featured: true,
    availabilityLabel: "Privé Allocation",
  },
  {
    id: "comp-sebastian",
    slug: "sebastian",
    name: "Sebastian",
    age: 36,
    occupation: "Tech Billionaire",
    tier: "ceo",
    hourlyRate: 1000000,
    tagline: "I've acquired three companies this quarter.",
    bio: "Sebastian wears a bespoke turtleneck under a tailored double-breasted coat and checks fictional Series D term sheets between plates of pounded yam. Polite to elders and terrifyingly accomplished, he renders every family comparison obsolete.",
    image: "/images/companions/sebastian.webp",
    traits: ["Visionary", "Intimidating", "Sharp", "Ultra-Exclusive"],
    interests: ["Fintech infrastructure", "AI governance", "Minimalist art", "Single-origin coffee"],
    conversationTopics: ["Cross-border acquisitions", "Sovereign funds", "Why silence beats hype"],
    familyBehaviour:
      "Takes one brief 'Zurich call' in the hallway, returns with warm respect for your mother, and drops zero unnecessary boasts.",
    specialAbilities: [
      "Silences crypto-bro cousins in four words",
      "Billionaire restraint that commands total room respect",
      "Makes exes reconsider every life decision",
    ],
    reviews: [
      {
        id: "rev-sebastian-1",
        author: "Ifeoma, Maitama (Fictional Client)",
        rating: 5,
        comment:
          "My brother tried to explain blockchain and Sebastian politely corrected his whitepaper logic. Pure cinema.",
      },
    ],
    featured: false,
    availabilityLabel: "By Privé Request",
  },
  {
    id: "comp-dominic",
    slug: "dominic",
    name: "Dominic",
    age: 40,
    occupation: "Oil and Gas Executive",
    tier: "ceo",
    hourlyRate: 1000000,
    tagline: "I prefer to handle these things personally.",
    bio: "Dominic carries old-guard Nigerian executive gravity wrapped in midnight-emerald suiting and gold cufflinks. Unhurried, deeply courteous to parents, and effortlessly authoritative, he makes every auntie whisper 'God has finally answered your mother's prayers.'",
    image: "/images/companions/dominic.webp",
    traits: ["Authoritative", "Regal", "Unshakeable", "Protective"],
    interests: ["Maritime logistics", "Vintage cognac", "Polo", "Philanthropy"],
    conversationTopics: ["Energy policy", "Private diplomacy", "Respecting heritage"],
    familyBehaviour:
      "Addresses elders with timeless Nigerian dignity while radiating the unmistakable presence of someone who signs seven-figure cheques.",
    specialAbilities: [
      "Instant family prestige elevation",
      "Unhurried executive gravitas",
      "Turns dramatic entrances into quiet legends",
    ],
    reviews: [
      {
        id: "rev-dominic-1",
        author: "Amaka, Ikoyi (Fictional Client)",
        rating: 5,
        comment:
          "Dominic stepped out in midnight velvet and my auntie forgot she came to ask about my wedding date.",
      },
    ],
    featured: false,
    availabilityLabel: "Privé Allocation",
  },
];

export function getCompanionBySlug(slug: string): Companion | undefined {
  return COMPANIONS.find((companion) => companion.slug === slug);
}

export function getCompanionById(id: string): Companion | undefined {
  return COMPANIONS.find((companion) => companion.id === id);
}
