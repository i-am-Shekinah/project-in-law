# GOD NO GO SHAME US™ (Project In-Law)

> **“Your family deserves answers. You deserve peace.”**

A satirical, Nigerian luxury-concierge web application built for Christmas 2026 entertainment—offering fictional male companions to silence nosy aunties, impress parents, and upgrade holiday family gatherings.

- **Live Deployment:** https://project-in-law.vercel.app/
- **GitHub Repository:** https://github.com/i-am-Shekinah/project-in-law

---

## Important Fictional-Service Disclaimer

**GOD NO GO SHAME US™ is 100% fictional and satirical.**

- No real companions exist or are dispatched.
- No real matchmaking, authentication, backend database, or payment processing takes place.
- All pricing in Nigerian Naira (₦), booking confirmations, souvenir receipts, notifications, and testimonials are simulated locally inside your browser for holiday comedy.
- Do not enter real residential addresses or sensitive personal information.

---

## Screenshots

### Homepage
![GOD NO GO SHAME US Homepage](docs/screenshots/homepage.png)

### Companion Catalogue
![Christmas 2026 Companion Catalogue](docs/screenshots/companions.png)

### Five-Stage Booking Wizard
![Five-Stage Booking Wizard](docs/screenshots/booking-wizard.png)

### Booking Confirmation & Souvenir Receipt
![Booking Confirmation and Souvenir Receipt](docs/screenshots/confirmation.png)

### Demo Client Portal
![Client Portal Dashboard](docs/screenshots/portal.png)

---

## Project Overview & Purpose

Christmas in Nigeria often comes with well-meaning (and relentless) extended-family interrogation about relationship status and marriage timelines. **Project In-Law (GOD NO GO SHAME US™)** contrasts the visual restraint of a private luxury hospitality brand—Deep Emerald (`#102B25`), Warm Ivory (`#F6F1E8`), Champagne Gold (`#C5A46D`), and Burgundy (`#8C353B`)—with exaggerated satirical copywriting, four fictional prestige tiers, a stateful five-stage booking wizard, printable souvenir receipts, and a persistent demo client portal.

---

## Core Features

- **12-Section Editorial Homepage (`/`):** Announcement bar, sticky navigation with accessible mobile drawer, editorial hero, satirical trust indicators, featured companions across all tiers, 3-step walkthrough, value propositions, fictional testimonials, pricing overview, FAQ preview, and closing CTA.
- **Companion Catalogue & Profiles (`/companions`, `/companions/[slug]`):** 12 fictional adult companions across 4 tiers (*Nonchalant* ₦5,000/hr, *Decent Gentleman* ₦10,000/hr, *Devoted* ₦100,000/hr, *Domineering CEO* ₦1,000,000/hr) with live search by name/occupation, tier filter pills, personality trait filter, price sorting, empty states, and preselected **Hire Him** links.
- **Five-Stage Booking Engine (`/book`, `/booking/confirmation/[id]`):** Progressive wizard with draft auto-save, `?companion=<slug>` preselection, `Africa/Lagos` schedule validation, 6 optional add-ons, dress codes, interaction directives, duplicate-submission protection, refresh-resilient confirmations, and `@media print` souvenir receipts.
- **Demo Client Portal (`/portal`, `/portal/bookings`, `/portal/bookings/[id]`, `/portal/profile`):** Zero-auth demo access as *Princess of Ibadan* with live dashboard metrics, upcoming engagement card, status-filtered booking history (`All`, `Upcoming`, `Completed`, `Cancelled`), derived elapsed-duration lifecycle status, confirmed-only cancellation with confirmation dialog, printable receipts, local notification feed, preference editing, and one-click **Reset Demo Data**.
- **Categorised FAQ (`/faq`):** 10 satirical questions and answers organised across four categories.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| Language | TypeScript (strict mode) |
| Styling & UI | Tailwind CSS v4, custom `shadcn/ui`-style Radix/CVA primitives, Lucide React |
| Typography | `Playfair Display` (editorial headings) & `DM Sans` (body/UI) via `next/font/google` |
| State & Persistence | Zustand (`persist` middleware) + browser `localStorage` |
| Validation & Forms | Zod v4 + React Hook Form (`@hookform/resolvers`) |
| Date & Timezone | `date-fns` + `@date-fns/tz` (`Africa/Lagos`) |
| Automated Testing | Vitest |
| CI | GitHub Actions (`pnpm` + Node 22) |

---

## Architecture & Project Structure

```text
.
├── .github/workflows/ci.yml          # Automated CI pipeline
├── docs/screenshots/                 # Verified application screenshots
├── public/images/                    # Hero and 12 companion .webp portraits
├── src/
│   ├── app/
│   │   ├── (marketing)/              # Public pages (/, /companions, /companions/[slug], /faq)
│   │   ├── book/                     # Five-stage booking wizard (/book)
│   │   ├── booking/confirmation/[id]/# Refresh-resilient booking confirmation & receipt
│   │   ├── portal/                   # Client portal (/portal, /bookings, /bookings/[id], /profile)
│   │   ├── globals.css               # Design tokens, print styles, reduced-motion rules
│   │   └── layout.tsx                # Root layout, Google fonts, ToastProvider
│   ├── components/
│   │   ├── booking/                  # BookingProgress, BookingWizard, BookingSummary, BookingReceipt
│   │   ├── companions/               # CompanionCard, CompanionFilters, CompanionGrid, CompanionProfileView
│   │   ├── layout/                   # AnnouncementBar, PublicNavbar, PublicFooter, PortalSidebar, PortalHeader
│   │   ├── marketing/                # FaqAccordion
│   │   ├── portal/                   # DashboardStatCard, UpcomingBookingCard, BookingStatusBadge, NotificationItem
│   │   └── ui/                       # Button, Badge, Card, Input, Label, Separator, ConfirmDialog, ToastProvider
│   ├── data/                         # Static companion, add-on, package, testimonial, FAQ, and seed data
│   ├── hooks/                        # Hydration-safe useSyncExternalStore hook (useHydrated)
│   ├── lib/
│   │   ├── booking-lifecycle.ts      # Africa/Lagos schedule parsing, expiry, and dashboard metrics
│   │   ├── constants.ts              # Timezone, storage keys, campaign date, brand disclaimers
│   │   ├── formatters.ts             # NGN currency formatting & WAT date/time formatters
│   │   ├── persistence-schema.ts     # Zod schemas & versioned migration for localStorage payloads
│   │   ├── pricing.ts                # Centralised pricing & add-on snapshot helpers
│   │   ├── storage.ts                # SSR-safe, exception-safe localStorage wrapper
│   │   ├── utils.ts                  # Classname merging utility
│   │   └── validation.ts             # Stage-by-stage and confirmation Zod schemas
│   ├── store/app-store.ts            # Zustand store with versioned persistence & demo actions
│   └── types/index.ts                # Strongly typed domain models
└── tests/                            # Vitest unit & integration test suites
```

### Key Architectural Decisions

- **Why Frontend-Only:** The product is a satirical entertainment experience with an explicit non-goal of real bookings, authentication, payments, or backend infrastructure. Keeping everything client-side makes the demo instant, zero-cost to host, and privacy-safe (no server-side personal data collection).
- **Why Zustand:** Zustand provides lightweight global state shared seamlessly across the booking engine, confirmation routes, and client portal without wrapping the app in complex React context hierarchies, while its `persist` middleware maps cleanly onto `localStorage`.
- **How Local Persistence Works:** State is persisted under `gnns-app-v1` (with `gnns-demo-session-v1` tracking demo session initialization). `src/lib/storage.ts` guards against `typeof window === "undefined"` and throwing/unavailable `localStorage`. On rehydration (`version: 2`), `migrateAndValidatePersistedState` in `src/lib/persistence-schema.ts` validates each slice with Zod, migrates legacy v1 bookings lacking add-on snapshots, salvages valid records if individual entries are malformed, and falls back to seed defaults if storage is corrupted. Client components gate rendering via `useHydrated()` (`useSyncExternalStore`) to prevent SSR hydration mismatches.
- **Booking Drafts vs. Confirmed Bookings:** Incomplete wizard edits live in `BookingDraft` (`companionId`, optional empty selections, `currentStep`), allowing backward navigation and page-refresh recovery without polluting booking history. Once validated and confirmed, `confirmBooking()` creates an immutable `Booking` record with a unique `GNNS-2026-XXXXX` reference, resets the draft, and appends local notifications.
- **How Pricing Snapshots Protect Historical Records:** `Booking` stores `hourlyRate`, `durationHours`, `addOnTotal`, `total`, and `addOns: Array<{ id, name, price }>` captured at confirmation time. `BookingReceipt` renders from `booking.addOns` and `calculateBookingBreakdownFromRecord()`, ensuring future changes to `ADD_ONS` or `COMPANIONS` never alter historical receipts or invoices.
- **How the Companion Catalogue is Structured:** Static catalogue data in `src/data/companions.ts` (12 companions across 4 tiers defined in `src/data/packages.ts`) is strictly separated from mutable Zustand state, allowing `/companions/[slug]` to pre-render statically via `generateStaticParams` while `/book` references companions by ID.
- **How the Client Portal Uses Seeded Demo Data & Lifecycle Calculations:** On first visit, the portal seeds *Princess of Ibadan* with four realistic sample bookings (upcoming, CEO introduction, completed, cancelled) and fictional notifications (`src/data/seed.ts`). Rather than mutating historical records when time passes, `src/lib/booking-lifecycle.ts` derives effective status (`upcoming`, `completed`, `cancelled`) at read time in `Africa/Lagos` by checking whether `date + startTime + durationHours` has elapsed—keeping dashboard counters, filters, upcoming cards, and cancellation eligibility consistent.

---

## Booking Workflow

1. **Stage 1 — Gentleman:** Choose from all 12 companions (or arrive preselected via `/book?companion=<slug>`).
2. **Stage 2 — Occasion & Venue:** Pick an occasion (e.g., *Christmas Family Dinner*, *Introduction to Parents*, *Annoy My Ex*) and a fictional venue preference (no real address collected).
3. **Stage 3 — Schedule (`Africa/Lagos`):** Select a real calendar date (quick-fill available for `2026-12-25`), start time in WAT, and duration (`1`, `3`, `6`, `12`, or `24` hours). Past dates, impossible dates (e.g., `2026-02-30`), and elapsed same-day WAT times are rejected.
4. **Stage 4 — Experience Customisation:** Select any combination of 6 satirical add-ons, dress code, and at least one interaction directive.
5. **Stage 5 — Review & Confirmation:** Review the full formatted itinerary and simulated NGN breakdown, then click **Secure My Christmas Happiness**. A duplicate-submission lock prevents double-clicks, Zod validates the full payload, the booking and add-on snapshots are persisted to `localStorage`, and the browser navigates to `/booking/confirmation/[id]`.

---

## Pricing Calculation Approach

All monetary values are stored as integer Naira (`NGN`) and formatted with `Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN" })`. Calculations are centralised in `src/lib/pricing.ts`:

```text
Service Subtotal = Hourly Rate × Duration Hours
Add-ons Subtotal = Σ Snapshot Add-on Prices (deduplicated)
Simulated Total  = Service Subtotal + Add-ons Subtotal
```

---

## Demo Portal Access

1. Click **Client Portal** in the navigation bar (or visit `/portal`). No registration or password is required; you enter immediately as **Princess of Ibadan**.
2. Use **Dashboard** (`/portal`) to inspect total bookings, upcoming vs. completed counts, total active/completed hours, next upcoming engagement, and notifications.
3. Visit **My Bookings** (`/portal/bookings`) to filter by `All`, `Upcoming`, `Completed`, or `Cancelled`, and open any booking to print a receipt or cancel an upcoming confirmed booking.
4. Visit **Profile & Preferences** (`/portal/profile`) to update your display name, preferred tier, and preferred dress code, or click **Reset Demo Data** to restore all initial seeded records and clear any active booking draft.

---

## Getting Started

### Prerequisites

- **Node.js:** v22+ recommended (matches CI)
- **pnpm:** v10+ (tested with pnpm v10 in CI; compatible with lockfile v9)

### Installation

```bash
pnpm install --frozen-lockfile
```

### Local Development

```bash
pnpm dev
```

Open http://localhost:3000 in your browser.

### Verification Commands

```bash
pnpm test        # Run Vitest unit & integration test suite
pnpm lint        # Run ESLint across the repository
pnpm typecheck   # Run TypeScript compiler checks (tsc --noEmit)
pnpm build       # Build optimised Next.js production bundle
pnpm start       # Start the production server locally
```

---

## Deployment

The project is configured for zero-override deployment on **Vercel**:

1. Import the GitHub repository into Vercel with the **Next.js** preset and `./` root directory.
2. Vercel detects `pnpm-lock.yaml` automatically and runs `pnpm install`, `pnpm run build`, and serves `.next`.
3. No environment variables or database integrations are required.

---

## Known Limitations

- **Browser-Local Persistence Only:** Bookings, drafts, preferences, and notification read states live in `localStorage` per browser/device; clearing browser site data resets the state to seeded defaults.
- **Client-Side Clock Dependency:** Lifecycle status transitions (`confirmed` → `completed` once `date + startTime + durationHours` elapses) evaluate against the user's system clock converted to `Africa/Lagos`.
- **Static & Demo Scope:** No real user accounts, multi-user sync, or real payment gateways exist by design.
