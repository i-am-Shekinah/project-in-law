# GOD NO GO SHAME US™
## Product Requirements & Implementation Specification

**Document Type:** Product Requirements Document / Agent Implementation Brief  
**Version:** 1.0  
**Project:** GOD NO GO SHAME US™  
**Product Category:** Satirical Christmas Boyfriend Rental Agency  
**Target Market:** Nigerian audience  
**Currency:** Nigerian Naira (NGN / ₦)  
**Platform:** Responsive Web Application  
**Implementation:** Frontend-only  
**Status:** Ready for Development

---

# 1. PROJECT OVERVIEW

## 1.1 Product Description

GOD NO GO SHAME US™ is a satirical, fictional Nigerian boyfriend rental agency created as a Christmas entertainment project.

The premise is simple:

Christmas is approaching, and Nigerian singles are preparing for the annual interrogation from parents, aunties, uncles and extended family members about their relationship status.

GOD NO GO SHAME US™ offers a fictional solution: rent a boyfriend for the Christmas festivities.

The platform presents itself as a sophisticated, premium companionship agency where visitors can browse fictional male companions, inspect their profiles, configure bookings, receive booking confirmations and manage their bookings through a client dashboard.

The product deliberately combines:

- A premium luxury-business aesthetic.
- Nigerian cultural humour.
- Exaggerated fictional pricing.
- An interactive booking experience.
- A simulated SaaS-style customer portal.

The contrast between the sophisticated presentation and the ridiculous business proposition is central to the product's identity.

**The application must look professionally engineered, even though the underlying business is completely fictional.**

## 1.2 Product Vision

Build an entertaining, polished and fully interactive fictional agency website that makes visitors laugh while delivering an experience comparable to a professionally designed commercial web application.

## 1.3 Primary Objectives

1. Create a memorable luxury brand identity.
2. Showcase twelve fictional boyfriend profiles across four pricing categories.
3. Provide a fully functional multi-step booking wizard.
4. Generate fictional booking confirmations and receipts.
5. Provide a simulated client dashboard with persistent booking history.
6. Ensure all interactions work without requiring a backend.
7. Deliver an excellent responsive experience across desktop, tablet and mobile.

## 1.4 Non-Goals

The application must NOT implement:

- Real boyfriend recruitment.
- Actual matchmaking.
- Real bookings or service fulfilment.
- Real payments or payment verification.
- Backend APIs.
- Database infrastructure.
- Real authentication.
- Collection of sensitive personal information.
- Real-world claims that companions are available for hire.

This is a fictional entertainment experience.

Clearly communicate the fictional nature of the service through appropriate disclaimers, especially around booking, confirmation and the client portal.

---

# 2. PRODUCT IDENTITY AND BRANDING

## 2.1 Brand Name

GOD NO GO SHAME US™

## 2.2 Tagline

Primary tagline:

"Your family deserves answers. You deserve peace."

Alternative marketing copy:

"Tired of explaining why you're still single? We've got you, dear."

"Silence that nosy auntie this Christmas."

"Because sometimes, all you need is a man in a suit and a convincing backstory."

"Your happiness is our business. Your auntie's silence is our specialty."

## 2.3 Brand Personality

The brand should communicate:

- Confidence.
- Exclusivity.
- Sophistication.
- Humour.
- Nigerian cultural familiarity.
- Premium customer service.

The visual identity should remain elegant and restrained.

Humour should primarily come through copywriting, fictional companion personalities, testimonials, FAQ answers and interaction feedback.

Avoid making the entire interface cartoonish.

## 2.4 Visual Direction

**Direction: Luxury / Premium Editorial**

The website should resemble a high-end hospitality, concierge or luxury lifestyle brand.

Reference aesthetic:

- Luxury editorial websites.
- Premium hotel websites.
- High-end fashion brands.
- Private concierge services.
- Modern luxury SaaS dashboards.

### Colour Palette

Primary colours:

| Name | Hex |
|---|---|
| Deep Emerald | #102B25 |
| Champagne Gold | #C5A46D |
| Warm Ivory | #F6F1E8 |
| Charcoal | #242622 |
| White | #FFFFFF |

Supporting colours:

| Name | Hex |
|---|---|
| Burgundy | #8C353B |
| Muted Beige | #D9CBB6 |
| Soft Neutral | #E8E4DA |

Use emerald and ivory as the primary interface colours, with gold as a restrained accent.

Do not overuse gold, gradients or decorative effects.

### Typography

Preferred typography:

- Playfair Display for editorial headings and companion names.
- DM Sans for body text, navigation, forms and dashboard interfaces.

Use a clear typography hierarchy.

Large, expressive headings should contrast with restrained supporting text.

### Interface Principles

- Generous whitespace.
- High-quality photography.
- Clear visual hierarchy.
- Elegant borders.
- Subtle shadows.
- Restrained corner radii.
- Smooth transitions.
- Consistent spacing.
- Accessible contrast.
- Consistent interaction patterns.

### Christmas Styling

This is a Christmas 2026 special edition.

Use restrained festive elements:

- Subtle Christmas decorations.
- Warm lighting.
- Occasional burgundy accents.
- Elegant festive photography.
- Minimal decorative animations.

Do not turn the website into a generic Christmas template.

---

# 3. APPLICATION ARCHITECTURE

## 3.1 Application Boundaries

Organise the application around three primary experiences.

### A. Public Website

Responsible for discovery and marketing.

Contains:

- Homepage.
- Companion catalogue.
- Companion profiles.
- How-it-works content.
- Testimonials.
- FAQ.

### B. Booking Engine

Responsible for the booking workflow.

Contains:

- Companion selection.
- Occasion selection.
- Scheduling.
- Experience customisation.
- Pricing calculation.
- Review and confirmation.

### C. Client Portal

Responsible for managing fictional bookings.

Contains:

- Dashboard overview.
- Booking history.
- Booking details.
- Receipts.
- Notifications.
- Customer preferences.

These experiences should share the same domain models, business logic and application state.

## 3.2 Route Structure

Implement the following routes using Next.js App Router:

| Route | Description |
|---|---|
| `/` | Homepage |
| `/companions` | Companion catalogue |
| `/companions/[slug]` | Individual companion profile |
| `/book` | Booking wizard |
| `/booking/confirmation/[id]` | Booking confirmation |
| `/portal` | Client dashboard |
| `/portal/bookings` | Booking history |
| `/portal/bookings/[id]` | Booking details |
| `/portal/profile` | Customer profile and preferences |
| `/faq` | Frequently asked questions |

Use sensible route groups and layouts.

The marketing website and client portal should have separate layout structures.

## 3.3 Navigation

Public navigation:

- Logo.
- Home.
- Companions.
- How It Works.
- FAQ.
- Client Portal.
- Primary CTA: Find My Boyfriend.

The navigation should be responsive and include an accessible mobile menu.

The client portal should have its own sidebar navigation on desktop and a mobile-friendly navigation drawer.

---

# 4. COMPANION CATALOGUE

## 4.1 Catalogue Requirements

Create twelve distinct fictional male companions across four pricing tiers.

Each tier contains three companions.

All companions must be fictional adults aged 25 or older.

### Tier 1: The Nonchalant Boyfriend

**Price: ₦5,000/hour**

Personality: Relaxed, unbothered, emotionally economical.

Companions:

1. Chuka — Software Developer.
2. Tobi — Photographer.
3. Malik — Music Executive.

Suggested descriptions:

Chuka:
"I don't know what you want me to say, babe."

Tobi:
"Seen. Will respond when necessary."

Malik:
"Relax. Everything is under control."

Specialities:

- Strategic indifference.
- Selective communication.
- Minimal emotional expenditure.
- Unbothered family appearances.

### Tier 2: The Decent Gentleman

**Price: ₦10,000/hour**

Personality: Respectful, responsible, polite and family-approved.

Companions:

1. Daniel — Architect.
2. Femi — Investment Analyst.
3. David — Doctor.

Suggested descriptions:

Daniel:
"Good evening, sir. Thank you for having me."

Femi:
"I believe family is important, ma."

David:
"Please, allow me to help with the dishes."

Specialities:

- Excellent home training.
- Respectful greetings.
- Proper table manners.
- Impressive conversation.
- Parental approval.

### Tier 3: The Devoted Boyfriend

**Price: ₦100,000/hour**

Personality: Attentive, thoughtful, romantic and emotionally intelligent.

Companions:

1. Nathaniel — Entrepreneur.
2. Emmanuel — Lawyer.
3. Gabriel — Creative Director.

Suggested descriptions:

Nathaniel:
"Have you eaten? I ordered your favourite."

Emmanuel:
"I've been looking forward to meeting your family."

Gabriel:
"I noticed you were uncomfortable. Would you like us to leave?"

Specialities:

- Remembering important dates.
- Thoughtful gestures.
- Romantic compliments.
- Attentiveness.
- Family engagement.

### Tier 4: The Domineering CEO

**Price: ₦1,000,000/hour**

Personality: Wealthy, confident, commanding and intimidatingly successful.

Companions:

1. Alexander — Real Estate Magnate.
2. Sebastian — Tech Billionaire.
3. Dominic — Oil and Gas Executive.

Suggested descriptions:

Alexander:
"Your father and I have a meeting next week."

Sebastian:
"I've acquired three companies this quarter."

Dominic:
"I prefer to handle these things personally."

Specialities:

- Executive presence.
- Luxury lifestyle.
- Corporate intimidation.
- Impressive gifts.
- Unnecessarily expensive appearances.

The CEO tier should feel distinctly more exclusive.

## 4.2 Companion Data Structure

Each companion should have:

- Unique ID.
- URL slug.
- Full name.
- Fictional adult age.
- Occupation.
- Tier.
- Hourly rate.
- Tagline.
- Biography.
- Portrait.
- Personality traits.
- Interests.
- Conversation topics.
- Family interaction style.
- Special abilities.
- Fictional customer reviews.
- Featured indicator.
- Decorative availability status.

## 4.3 Catalogue Functionality

Visitors must be able to:

- Browse all twelve companions.
- Search by name or occupation.
- Filter by pricing tier.
- Filter by personality.
- Sort by price.
- View featured companions.
- Open companion profiles.
- Start a booking directly from a companion card.

Provide proper empty states when searches return no results.

The catalogue must use structured data rather than hardcoded repeated JSX.

## 4.4 Companion Cards

Each card should display:

- Portrait.
- Name.
- Occupation.
- Tier.
- Hourly price.
- Short personality description.
- Decorative availability indicator.
- View Profile action.
- Hire Him action.

Use consistent image ratios and card dimensions.

---

# 5. HOMEPAGE SPECIFICATION

Build a premium, conversion-oriented homepage.

Required sections in this order:

1. Announcement bar.
2. Navigation.
3. Hero.
4. Trust indicators.
5. Featured companions.
6. How It Works.
7. Why Choose Us.
8. Testimonials.
9. Pricing overview.
10. FAQ preview.
11. Final CTA.
12. Footer.

## 5.1 Announcement Bar

Suggested copy:

"CHRISTMAS 2026 SPECIAL — Your family gathering deserves premium representation."

## 5.2 Hero

Primary headline:

"This Christmas, give your relatives something to talk about."

Supporting copy:

"Tired of explaining why you're still single? Let us introduce you to the gentleman your mother has been praying for."

Primary CTA:

"Find My Christmas Boyfriend"

Secondary CTA:

"Explore Our Gentlemen"

The hero should use premium editorial photography, strong typography and an elegant composition.

## 5.3 Trust Indicators

Use clearly fictional, humorous statistics.

Examples:

- 1,200+ Aunties Silenced.
- 98% Parental Approval.
- 100% Fictional Happiness.
- 0 Actual Weddings.

Clearly present these as satirical brand statistics, not verified business claims.

## 5.4 Featured Companions

Display selected companions from different pricing tiers.

Each should link to the appropriate profile.

## 5.5 How It Works

Three steps:

1. Choose Your Gentleman.
2. Customise Your Experience.
3. Secure Your Christmas Happiness.

## 5.6 Testimonials

Create original fictional testimonials.

Examples:

"My mother has stopped asking when I'm getting married. I can finally eat in peace."

— Anonymous, Ibadan.

"My father asked for his business card. I knew we had reached another level."

— Anonymous, Lagos.

"Best imaginary relationship I've ever had."

— Anonymous, Abuja.

Do not represent fictional testimonials as real customer feedback.

## 5.7 FAQ Preview

Display a small selection of frequently asked questions and link to the full FAQ page.

---

# 6. BOOKING WIZARD

This is one of the most important application features.

Implement a complete five-stage booking experience.

The wizard must work on desktop and mobile.

Use a clear progress indicator, back/continue navigation and a persistent booking summary where screen space permits.

## Stage 1: Companion Selection

Allow users to:

- Browse the twelve companions.
- Select a companion.
- View their hourly rate.
- View their profile.
- Change their selection.

If the user arrives from a companion profile, preselect that companion.

## Stage 2: Occasion Selection

Available occasions:

- Christmas Family Dinner.
- Church Christmas Service.
- Family Reunion.
- Wedding.
- Introduction to Parents.
- Annoy My Ex.

Also include a fictional venue preference:

- Family Home.
- Restaurant.
- Church.
- Event Venue.
- Somewhere Dramatic.

Do not collect actual residential addresses.

## Stage 3: Schedule

Fields:

- Booking date.
- Start time.
- Duration.

Duration options:

- 1 hour.
- 3 hours.
- 6 hours.
- 12 hours.
- 24 hours.

Use sensible date validation.

Use the Africa/Lagos timezone for date and time interpretation.

For the Christmas campaign, support 25 December 2026.

The application should not allow invalid or past booking dates.

## Stage 4: Experience Customisation

### Additional Services

| Service | Fee |
|---|---:|
| Premium Gift Presentation | ₦15,000 |
| Professional Family Greetings | ₦5,000 |
| Fake Engagement Rumours | ₦25,000 |
| Father-in-Law Impression Management | ₦20,000 |
| Matching Christmas Outfits | ₦30,000 |
| Cryptocurrency Conversation Mastery | ₦10,000 |

Users can select multiple add-ons.

### Dress Code

Options:

- Traditional Attire.
- Corporate Suit.
- Smart Casual.
- Christmas-Themed Outfit.
- Custom Formal Wear.

### Interaction Preferences

Allow users to choose:

- Speak respectfully to elders.
- Participate in family conversations.
- Help with serving food.
- Discuss career and business.
- Participate in family photographs.
- Remain mysterious and sophisticated.

## Stage 5: Review and Confirmation

Display a complete booking summary:

- Companion details.
- Occasion.
- Venue preference.
- Date.
- Start time.
- Duration.
- Dress code.
- Interaction preferences.
- Selected add-ons.
- Hourly rate.
- Service subtotal.
- Add-on subtotal.
- Final total.

Provide a final confirmation button:

"Secure My Christmas Happiness"

No payment should be requested.

## 6.1 Pricing Calculation

Use the following formula:

Total = (Hourly Rate × Duration) + Add-on Fees

Implement this calculation in a dedicated pricing utility.

All monetary values must be stored as integer NGN amounts.

Format currency using the Nigerian locale.

Do not duplicate pricing calculations inside individual UI components.

## 6.2 Wizard Behaviour

The wizard must:

- Preserve selections when navigating backwards.
- Validate required fields before continuing.
- Persist incomplete drafts.
- Restore drafts after refreshing.
- Allow users to abandon drafts.
- Prevent duplicate submissions from repeated clicks.
- Recalculate totals whenever relevant selections change.
- Generate a unique booking reference upon confirmation.

## 6.3 Booking Confirmation

After successful confirmation, navigate to:

`/booking/confirmation/[id]`

Display:

- Success animation.
- Booking reference.
- Companion name.
- Occasion.
- Schedule.
- Duration.
- Pricing breakdown.
- Final total.
- Fictional booking status.

Suggested heading:

"Congratulations! Your family gathering has been upgraded."

Supporting copy:

"Your imaginary gentleman has been assigned. Please prepare your family."

Available actions:

- View My Dashboard.
- Print Receipt.
- Book Another Gentleman.

The confirmation must survive a page refresh.

---

# 7. CLIENT PORTAL

## 7.1 Access

The client portal must use demo access.

There must be no actual login or registration.

Clicking Client Portal should immediately open the dashboard.

Initial demo customer:

**Display Name:** Princess of Ibadan.

Show a visible Demo Experience indicator.

## 7.2 Portal Layout

Desktop:

- Sidebar navigation.
- Top navigation bar.
- Main content area.
- Notification indicator.

Mobile:

- Responsive navigation drawer.
- Compact header.
- Stacked content cards.
- Comfortable touch targets.

## 7.3 Dashboard Overview

Display:

- Welcome message.
- Total bookings.
- Upcoming bookings.
- Completed bookings.
- Total hours booked.
- Recent activity.
- Notifications.
- Upcoming engagement card.

Use realistic seeded demo data.

## 7.4 My Bookings

Display booking history.

Include:

- Booking reference.
- Companion.
- Occasion.
- Date.
- Duration.
- Total price.
- Status.

Support filtering by:

- All.
- Upcoming.
- Completed.
- Cancelled.

## 7.5 Booking Details

Display all booking information, including:

- Companion profile.
- Occasion.
- Schedule.
- Selected add-ons.
- Dress code.
- Interaction preferences.
- Price breakdown.
- Booking status.

Available actions:

- Print receipt.
- Cancel booking when eligible.
- Return to bookings.

Cancellation must require confirmation.

Cancelled bookings must remain in the booking history.

## 7.6 Profile

Display and allow editing of:

- Customer display name.
- Preferred companion tier.
- Preferred dress code.

Persist changes locally.

## 7.7 Notifications

Implement local notifications.

Examples:

- Your Christmas gentleman has been assigned.
- Your booking confirmation is ready.
- Your imaginary CEO is currently in a board meeting.
- Your booking has been cancelled.

All notifications must be clearly fictional.

## 7.8 Reset Demo Data

Provide a reset-demo-data action.

It should:

- Ask for confirmation.
- Restore the initial demo customer.
- Restore seeded bookings.
- Restore sample notifications.
- Clear incomplete booking drafts.
- Restore default preferences.

---

# 8. FAQ PAGE

Create an elegant FAQ page with categorised questions and expandable answers.

Required questions:

1. Are these real boyfriends?
2. Can I introduce him to my parents?
3. Does he come with a family?
4. Can he speak Yoruba?
5. Can I hire more than one?
6. Does the CEO actually own a company?
7. What happens if my auntie likes him too much?
8. Do you offer refunds?
9. Can I marry my hired boyfriend?
10. Is this service available after Christmas?

Answers should be humorous while clearly reinforcing that this is a fictional project.

---

# 9. DOMAIN MODELS

Implement strongly typed domain models.

Suggested TypeScript definitions:

```typescript
type CompanionTier =
  | "nonchalant"
  | "decent"
  | "devoted"
  | "ceo";

type Companion = {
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
};

type Review = {
  id: string;
  author: string;
  rating: number;
  comment: string;
};

type Occasion =
  | "christmas-dinner"
  | "church-service"
  | "family-reunion"
  | "wedding"
  | "introduction"
  | "ex-revenge";

type BookingStatus =
  | "confirmed"
  | "completed"
  | "cancelled";

type AddOn = {
  id: string;
  name: string;
  description: string;
  price: number;
};

type Booking = {
  id: string;
  reference: string;
  companionId: string;
  occasion: Occasion;
  date: string;
  startTime: string;
  durationHours: number;
  venuePreference: string;
  addOnIds: string[];
  dressCode: string;
  interactionPreferences: string[];
  hourlyRate: number;
  addOnTotal: number;
  total: number;
  status: BookingStatus;
  createdAt: string;
  isDemo: true;
};

type Customer = {
  id: string;
  displayName: string;
  preferences: {
    preferredTier: CompanionTier | null;
    preferredDressCode: string;
  };
};
```

Extend these definitions where necessary.

Use separate types for booking drafts and confirmed bookings.

The confirmed booking must contain a price snapshot.

Do not rely on current catalogue prices to recalculate historical bookings.

---

# 10. TECHNICAL STACK

Use the following technologies:

| Technology | Responsibility |
|---|---|
| Next.js App Router | Application framework |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| shadcn/ui | UI primitives |
| Lucide React | Icons |
| Zustand | Global state |
| Zod | Runtime validation |
| React Hook Form | Form management |
| localStorage | Persistence |
| date-fns | Date utilities |

Use compatible stable package versions.

Do not introduce a backend.

Do not install unnecessary libraries.

If the existing project already contains suitable dependencies, inspect and reuse them instead of reinstalling or replacing everything.

---

# 11. PROJECT STRUCTURE

Use a modular, feature-oriented structure.

Suggested structure:

```text
src/
├── app/
│   ├── (marketing)/
│   │   ├── page.tsx
│   │   ├── companions/
│   │   │   ├── page.tsx
│   │   │   └── [slug]/page.tsx
│   │   └── faq/page.tsx
│   │
│   ├── book/page.tsx
│   ├── booking/
│   │   └── confirmation/[id]/page.tsx
│   │
│   ├── portal/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── bookings/
│   │   └── profile/page.tsx
│   │
│   ├── layout.tsx
│   └── globals.css
│
├── components/
│   ├── ui/
│   ├── layout/
│   ├── marketing/
│   ├── companions/
│   ├── booking/
│   └── portal/
│
├── features/
│   ├── companions/
│   ├── bookings/
│   ├── customers/
│   └── notifications/
│
├── lib/
│   ├── pricing.ts
│   ├── storage.ts
│   ├── validation.ts
│   ├── formatters.ts
│   └── constants.ts
│
├── data/
│   ├── companions.ts
│   ├── packages.ts
│   ├── addons.ts
│   └── testimonials.ts
│
├── store/
│   └── app-store.ts
│
└── types/
    └── index.ts
```

This is a proposed structure, not a requirement to create unnecessary folders.

Adapt the exact structure to the existing project where appropriate.

Keep components cohesive and responsibilities clear.

Avoid oversized components and excessive abstraction.

---

# 12. STATE MANAGEMENT AND PERSISTENCE

Use Zustand with persistence middleware.

Suggested state:

- Customer profile.
- Confirmed bookings.
- Booking draft.
- Notifications.
- Portal preferences.
- Demo session.

Suggested storage keys:

- `gnns-app-v1`
- `gnns-demo-session-v1`

Requirements:

1. Initialise the demo customer automatically.
2. Seed sample bookings on first visit.
3. Persist confirmed bookings.
4. Persist incomplete booking drafts.
5. Persist customer preferences.
6. Restore state after refresh.
7. Support reset-demo-data.
8. Handle corrupted or unavailable storage gracefully.

### Important Next.js Consideration

Prevent hydration mismatches.

Do not access browser-only APIs during server rendering.

Use a hydration-safe Zustand persistence strategy.

Ensure the portal does not briefly display incorrect empty data before persisted state has been restored.

Keep static catalogue data separate from mutable application state.

---

# 13. IMAGES AND ASSETS

The companion portraits are a major part of the visual experience.

Create or source twelve distinct, high-quality fictional male portraits.

The desired direction is:

- Premium editorial photography.
- Nigerian/African male representation.
- Distinct facial appearances.
- Adult subjects.
- Elegant styling.
- Consistent photographic quality.
- Appropriate outfits for each personality tier.

The CEO companions should have more luxurious visual styling.

Do not reuse one photograph across multiple companions.

Preferred local asset directory:

```text
public/images/companions/
```

Suggested filenames:

```text
chuka.webp
tobi.webp
malik.webp
daniel.webp
femi.webp
david.webp
nathaniel.webp
emmanuel.webp
gabriel.webp
alexander.webp
sebastian.webp
dominic.webp
```

If image-generation capability is available, use it to create distinct fictional portraits.

Otherwise, use appropriately licensed image sources or tasteful local placeholders.

Never reference image files that do not exist.

Provide graceful image fallbacks.

---

# 14. COMPONENT ARCHITECTURE

Create reusable components where appropriate.

Suggested components:

### Layout
- `PublicNavbar`
- `PublicFooter`
- `AnnouncementBar`
- `MobileNavigation`
- `PortalSidebar`
- `PortalHeader`

### Companions
- `CompanionCard`
- `CompanionGrid`
- `CompanionFilters`
- `CompanionProfile`
- `CompanionReviews`
- `PriceDisplay`

### Booking
- `BookingProgress`
- `BookingStep`
- `CompanionSelection`
- `OccasionSelection`
- `ScheduleSelection`
- `ExperienceCustomisation`
- `BookingSummary`
- `BookingReceipt`

### Portal
- `DashboardStatCard`
- `UpcomingBookingCard`
- `BookingTable`
- `BookingStatusBadge`
- `NotificationItem`
- `ProfileSettings`

Use shadcn/ui primitives where appropriate.

Do not build custom components for functionality already provided by suitable existing primitives.

---

# 15. INTERACTION AND UX REQUIREMENTS

Every visible interactive control must perform its advertised action.

Required behaviours include:

- Navigation.
- Search.
- Filtering.
- Sorting.
- Profile navigation.
- Booking initiation.
- Wizard navigation.
- Form validation.
- Price calculation.
- Booking confirmation.
- Receipt printing.
- Booking cancellation.
- Profile editing.
- Notification interaction.
- Demo data reset.

Use appropriate:

- Loading states.
- Empty states.
- Error states.
- Success feedback.
- Confirmation dialogs.
- Toast notifications.
- Hover states.
- Focus states.
- Disabled states.

Avoid inert buttons and decorative controls that look functional.

Use accessible labels and semantic HTML.

Support keyboard navigation.

Respect reduced-motion preferences.

---

# 16. RESPONSIVE DESIGN

The application must work across:

- Desktop.
- Laptop.
- Tablet.
- Mobile.

Desktop:

- Full navigation.
- Multi-column companion catalogue.
- Sidebar client portal.
- Two-column booking wizard where appropriate.

Tablet:

- Compact navigation.
- Two-column catalogue.
- Responsive portal layout.

Mobile:

- Mobile navigation drawer.
- Single-column catalogue.
- Stacked profile layout.
- Mobile-friendly booking wizard.
- Comfortable touch targets.
- Responsive booking summary.
- No horizontal overflow.

Mobile usability is a first-class requirement, not an afterthought.

---

# 17. ENGINEERING RULES

Follow these rules throughout implementation.

1. Inspect the existing workspace before modifying files.
2. Preserve existing project configuration where appropriate.
3. Use TypeScript throughout.
4. Avoid unnecessary `any` types.
5. Keep business logic separate from presentation.
6. Centralise pricing calculations.
7. Centralise seed data.
8. Use Zod for relevant runtime validation.
9. Use reusable components without overengineering.
10. Use semantic HTML and accessible interactions.
11. Avoid unnecessary dependencies.
12. Avoid duplicated state.
13. Avoid hardcoded repeated data in components.
14. Handle Next.js hydration correctly.
15. Use proper error handling.
16. Keep the application frontend-only.
17. Never introduce real payment functionality.
18. Never collect actual personal or payment information.
19. Never claim a real service has been booked.
20. Ensure all demo data is clearly identifiable as fictional.

### Important Pricing Rule

A confirmed booking must retain the companion's hourly rate at the time of confirmation.

Historical booking totals must never change when catalogue data is modified.

### Important Persistence Rule

Booking confirmation must be written to persistent client-side storage before navigating to the confirmation page.

### Important Navigation Rule

Direct navigation to a valid booking confirmation URL must work after a refresh.

Handle missing or invalid booking references gracefully.

---

# 18. IMPLEMENTATION PHASES

Do not attempt to implement the entire application in one uncontrolled pass.

Work through the following phases.

## Phase 1: Project Foundation

- Inspect repository.
- Inspect existing dependencies.
- Establish or adapt project structure.
- Configure design tokens.
- Configure fonts.
- Set up global styles.
- Initialise shadcn/ui if necessary.
- Build shared navigation and footer.
- Establish responsive layouts.

**Validation:** Project builds successfully and shared layouts render correctly.

## Phase 2: Companion Catalogue

- Implement domain types.
- Create all twelve companion records.
- Implement pricing tiers.
- Build companion cards.
- Build catalogue filters.
- Build sorting and search.
- Build individual profiles.
- Add companion portraits.

**Validation:** All twelve companions display correctly, and catalogue interactions work.

## Phase 3: Booking Engine

- Build booking draft state.
- Implement five-stage wizard.
- Implement Zod validation.
- Implement pricing calculations.
- Implement persistent drafts.
- Implement confirmation generation.
- Implement booking receipt.

**Validation:** A complete booking can be created, persisted and retrieved after refresh.

## Phase 4: Client Portal

- Implement demo access.
- Build dashboard.
- Seed sample data.
- Build booking history.
- Build booking details.
- Implement cancellation.
- Implement receipt printing.
- Implement profile settings.
- Implement notifications.
- Implement demo reset.

**Validation:** Portal reflects the same application state used by the booking engine.

## Phase 5: Polish and Quality Assurance

- Refine animations.
- Refine responsive layouts.
- Improve accessibility.
- Verify image loading.
- Test all interactions.
- Check hydration.
- Check TypeScript.
- Check production build.
- Verify all acceptance criteria.

**Validation:** The application passes the acceptance checklist.

---

# 19. ACCEPTANCE CRITERIA

The project is complete only when the following conditions are satisfied.

## Public Website

- Homepage renders correctly.
- All public navigation works.
- Twelve companions are displayed.
- Search works.
- Filters work.
- Sorting works.
- Individual profiles work.
- Testimonials and FAQ render correctly.
- Mobile navigation works.

## Booking Engine

- All five stages work.
- Selections persist when navigating backwards.
- Validation works.
- Pricing is accurate.
- Add-ons are calculated correctly.
- Booking references are generated.
- Duplicate submissions are prevented.
- Confirmation works after refresh.
- Receipts display accurate information.

## Client Portal

- Demo access requires no registration.
- Seed data appears on first visit.
- Newly created bookings appear immediately.
- Booking filters work.
- Booking details render correctly.
- Cancellation works.
- Cancelled bookings remain in history.
- Receipts can be printed.
- Profile changes persist.
- Notifications work.
- Demo reset restores the initial state.

## Engineering

- No TypeScript errors.
- No avoidable hydration errors.
- No broken images.
- No non-functional buttons.
- No horizontal overflow on mobile.
- No real payment functionality.
- No real authentication.
- No unnecessary backend infrastructure.
- No collection of sensitive personal information.
- Production build succeeds.

---

# 20. FINAL DELIVERY REQUIREMENTS

At completion, provide:

1. A summary of the implemented features.
2. The final project structure.
3. A list of installed dependencies.
4. Instructions for running the application locally.
5. A list of completed implementation phases.
6. Any known limitations.
7. Confirmation that the production build succeeds.
8. Any acceptance criteria that remain incomplete.

Do not claim that an item has been implemented or tested unless it actually has been verified.

---

# 21. INSTRUCTIONS TO THE CODING AGENT

You are acting as a senior frontend engineer and product-minded software architect.

Your task is to implement GOD NO GO SHAME US™ according to this specification.

This is not an invitation to redesign the product or replace the agreed requirements with your own interpretation.

The product decisions in this document are authoritative.

### Working Method

1. Inspect the current workspace before making changes.
2. Determine whether the project is new or already configured.
3. Present a concise implementation plan and identify any important conflicts with the existing codebase.
4. Preserve existing working configuration where possible.
5. Implement the application in the specified phases.
6. Validate each phase before proceeding.
7. Fix errors rather than working around them.
8. Keep the implementation maintainable and appropriately scoped.
9. Do not leave important features as placeholders.
10. Do not silently omit requirements.

If an implementation detail is unspecified, choose the simplest maintainable solution consistent with the product vision.

Do not ask for approval for every small implementation decision.

However, do not make destructive changes to existing project files or introduce major architectural changes without explaining why.

### Priority Order

When trade-offs arise, prioritise:

1. Correct functionality.
2. Product requirements.
3. Responsive user experience.
4. Visual quality.
5. Maintainability.
6. Performance.

### Final Instruction

Build a genuinely polished product.

The result should feel like an expensive Nigerian luxury concierge platform that happens to be a completely ridiculous Christmas prank.

The website must be entertaining, visually cohesive, technically sound and fully usable.

**Remember: GOD NO GO SHAME US™.**

Because sometimes, all you need is a man in a suit and a convincing backstory.

---

END OF SPECIFICATION