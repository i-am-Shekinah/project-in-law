# AUTH_AND_PERSISTENCE_SPEC.md
# Project In-Law — Authentication, Database & Personal Portal

**Project:** GOD NO GO SHAME US™  
**Repository:** `i-am-Shekinah/project-in-law`  
**Status:** Architecture and implementation specification  
**Primary objective:** Introduce real user authentication and persistent, cross-device personal accounts without disrupting the existing public experience or demo portal.

---

# 1. Project Context

GOD NO GO SHAME US™ is a fictional, satirical luxury boyfriend-for-hire agency.

The existing application is a functional Next.js application featuring:

- Public marketing pages.
- Companion catalogue and individual profiles.
- A five-stage booking wizard.
- Simulated booking receipts.
- A public demonstration portal.
- Notifications and user preferences.
- Fictional seed data.
- Browser-local persistence.

The application currently has no real authentication system, backend database, or payment processing.

We are now introducing authentication and persistent user data.

This is an architectural upgrade, not a redesign or a rewrite.

## 1.1 Non-negotiable requirements

1. Preserve the existing visual identity and design language.
2. Preserve all functioning public pages and features.
3. Preserve the existing public demo portal at `/portal`.
4. Introduce a separate, private personal portal for authenticated users.
5. Store authenticated users' profiles, bookings, booking history, notifications, and related data in a database.
6. Ensure personal data follows the user across devices.
7. Keep demo data completely separate from authenticated user data.
8. Do not introduce real payments or actual service fulfilment.
9. Maintain the fictional-service disclaimer.
10. Do not remove existing functionality merely to simplify the authentication implementation.

---

# 2. Target Architecture

Use the following architecture unless inspection reveals a concrete incompatibility that requires discussion first.

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | Existing Next.js 16 application | UI and navigation |
| Authentication | Clerk | Signup, login, Google OAuth, sessions |
| Database | Neon PostgreSQL | Persistent application data |
| ORM | Prisma | Database access and schema management |
| Validation | Zod | Runtime validation of user input |
| Client state | Existing Zustand setup | Temporary UI and client-side state |
| Hosting | Existing Vercel deployment | Application hosting |

## 2.1 Architectural principle

Clerk is responsible for identity and authentication.

Neon PostgreSQL is responsible for application data.

Prisma is the application's database access layer.

Zustand must not remain the authoritative storage mechanism for authenticated user data.

The database is the source of truth for:

- User profiles.
- Confirmed bookings.
- Booking history.
- Booking status.
- Booking add-ons and pricing snapshots.
- Notifications.
- Persisted booking drafts.
- User preferences.

Zustand may continue to manage transient interface state, form progress, modal visibility, temporary selections, and other client-side interactions.

Do not introduce a separate Express backend. Next.js server-side functionality is sufficient for this application's requirements.

---

# 3. Authentication — Clerk

Use `@clerk/nextjs`.

Clerk will provide:

- Email/password registration and login.
- Google authentication.
- Session management.
- Sign-out.
- User profile controls.
- Protected application routes.
- Identity information for associating records with application users.

## 3.1 Mandatory pre-installation inspection

Before running any Clerk initialization command:

1. Inspect the project structure.
2. Inspect `package.json` and the existing authentication-related source files.
3. Identify any existing authentication provider or Clerk integration.
4. Do not read, print, expose, or modify environment variable files during this inspection.
5. Do not assume that the absence of visible integration files means a different Clerk application should be created.

If Clerk is already configured:

- Do not run `clerk init`.
- Preserve the existing Clerk application and keys.
- Identify missing integration components, if any.
- Add only the missing pieces.
- If keys are missing, follow Clerk's recovery procedure for the existing application after confirming which application the user intends to use.

If another authentication provider exists:

- Stop.
- Explain the existing integration and the proposed migration.
- Obtain explicit approval before changing providers.
- Do not remove existing middleware, routes, sessions, or authentication functionality.

## 3.2 Clerk plugin and CLI setup

Follow the supplied Clerk setup instructions.

Check whether the Clerk plugin is installed in the coding agent. If absent, offer the Clerk plugin installation using the supported plugin mechanism. If unavailable, use Clerk's documented fallback installation process after approval.

The coding agent must present this checklist and wait for approval before proceeding with Clerk setup:

> Here's what I'll do to get you set up with Clerk.
>
> 1. Add Clerk's agent skills and MCP server for the coding agents on this machine, through the Clerk plugin where possible, if they aren't installed yet.
> 2. Set up Clerk in this project, or scaffold a new Next.js app with Clerk if this directory is empty.
> 3. Start your app with Clerk installed.
> 4. Stay signed out and optionally sign in later to claim the app, or sign in first to use an existing Clerk application.
>
> Shall I proceed?

Do not treat this specification as approval to execute the checklist. Wait for the user's explicit approval.

If approved:

- Use the project's existing package manager.
- Run the Clerk CLI through the package runner.
- Follow the CLI's existing-project detection.
- Do not manually recreate setup that the CLI can perform.
- Do not pass `--no-skills` unless the user explicitly declines installing skills.

### Existing application selection

The default is to remain signed out and allow Clerk CLI to provision a claimable development application.

If the user wants to use an existing Clerk application:

1. Run `npx -y clerk@latest auth login`.
2. Wait for the user to complete authentication.
3. Run `npx -y clerk@latest apps list --json`.
4. Show the available application names and IDs.
5. Ask the user which application to use.
6. Never select an application on the user's behalf.

Only initialize with the explicitly selected application ID.

### Initialization

For an existing Next.js application that does not already use Clerk:

`npx -y clerk@latest init`

Do not override framework or package-manager detection unless explicitly required.

If initialization fails, follow Clerk's manual fallback instructions. Do not begin with manual installation.

### Next.js 16 requirements

This project uses Next.js 16.

- Use `proxy.ts`, not `middleware.ts`, for Clerk middleware integration.
- Use `clerkMiddleware()` from `@clerk/nextjs/server`.
- Wrap the application with `ClerkProvider` inside the `<body>` element.
- Use `await auth()` because Clerk's `auth()` is asynchronous.
- Never expose `CLERK_SECRET_KEY` to client-side code.
- Use `@clerk/nextjs`, not `@clerk/clerk-react`.

If `cacheComponents: true` is enabled:

- Follow Clerk's Suspense requirements for request-dependent components.
- Wrap `<Show>` in `<Suspense>`.
- Wrap server components that call `auth()` or `currentUser()` in appropriate Suspense boundaries.

### Authentication controls

Integrate authentication controls naturally into the existing navigation.

When signed out, users should have access to:

- Sign in.
- Create account.

When signed in, users should have access to:

- A recognisable user control, such as Clerk's `UserButton`.
- Their personal account portal.

Use Clerk's components where appropriate. Do not duplicate existing navigation or introduce a visually disconnected authentication interface.

### Clerk verification

After initialization, run:

`npx -y clerk@latest doctor`

Resolve relevant reported issues.

Start the application and verify:

- Sign-in page.
- Sign-up page.
- Google authentication configuration.
- Signed-in user controls.
- Sign-out.
- Protected route behaviour.

Do not create test users in an existing Clerk application without asking the user first.

---

# 4. Database — Neon PostgreSQL and Prisma

Use Neon PostgreSQL as the persistent data store.

Use Prisma as the ORM.

Before introducing either dependency, inspect the existing project for any database or ORM configuration. Reuse compatible existing infrastructure rather than creating duplicate systems.

## 4.1 Database responsibilities

The database must persist all personal application data independently of the browser.

A user must be able to:

1. Create an account on one device.
2. Make bookings.
3. Sign out.
4. Sign in on another device.
5. See the same profile, bookings, history, and notifications.

Clearing browser storage must not delete confirmed bookings or personal account data.

Signing out must not delete database records.

## 4.2 Proposed data model

Inspect the existing domain models and adapt them rather than blindly duplicating existing types.

The following is the target logical model.

### User

Represents the application-level user associated with a Clerk identity.

Suggested fields:

- `id`
- `clerkUserId` — unique
- `email`
- `firstName`
- `lastName`
- `createdAt`
- `updatedAt`

The Clerk user ID is the external identity reference.

Do not use a client-generated user ID as the authority for ownership.

### Profile

One-to-one relationship with User.

Suggested fields:

- `id`
- `userId` — unique foreign key
- `displayName`
- `phoneNumber` — optional
- `preferences` — only where justified by existing application requirements
- `createdAt`
- `updatedAt`

Avoid collecting unnecessary personal information.

Use Clerk's identity information as the source for authentication-related identity fields. Avoid maintaining conflicting copies of the same information without a clear synchronization strategy.

### Booking

Belongs to one User.

Suggested fields:

- `id`
- `userId`
- `bookingReference` — unique
- `companionId`
- `companionNameSnapshot`
- `companionDescriptionSnapshot` — where necessary for historical display
- `bookingDate`
- `startTime`
- `duration`
- `hourlyRateSnapshot`
- `basePrice`
- `addOnTotal`
- `totalPrice`
- `status`
- `notes` — optional, subject to validation
- `createdAt`
- `updatedAt`

Preserve the application's existing booking domain semantics.

The important requirement is that a historical booking must not change financially or visually just because the companion catalogue or pricing changes later.

### BookingAddOn

Belongs to a Booking.

Suggested fields:

- `id`
- `bookingId`
- `addOnId`
- `nameSnapshot`
- `priceSnapshot`
- `createdAt`

Persist the name and price at the time of booking.

Do not calculate historical receipts from current add-on catalogue prices.

### BookingDraft

Belongs to a User.

Suggested fields:

- `id`
- `userId`
- `payload`
- `createdAt`
- `updatedAt`

Use this to preserve an incomplete booking across authentication redirects or devices when appropriate.

Validate draft data before restoring or confirming it.

Do not treat a draft as a confirmed booking.

### Notification

Belongs to a User.

Suggested fields:

- `id`
- `userId`
- `title`
- `message`
- `type`
- `readAt` — nullable
- `createdAt`

Notifications must be scoped to their owner.

### Relationships

- User has one Profile.
- User has many Bookings.
- User has many Notifications.
- User has many BookingDrafts, or one active draft if that better matches the existing workflow.
- Booking has many BookingAddOns.

Use appropriate foreign keys, unique constraints, and indexes.

At minimum, index frequently queried ownership and booking fields, including `userId`, booking date, and status where appropriate.

Use appropriate cascade behaviour, but do not accidentally delete historical bookings or user records as a side effect of ordinary profile updates.

## 4.3 Data integrity

- Use database transactions for multi-record booking creation.
- Generate booking references on the server.
- Validate dates, durations, add-ons, and pricing on the server.
- Recalculate prices using trusted server-side catalogue data.
- Never trust client-submitted totals.
- Preserve historical pricing snapshots.
- Prevent duplicate booking creation from repeated submissions where practical.
- Ensure database constraints enforce important invariants.

---

# 5. Clerk Identity and Database Synchronisation

Clerk manages authentication. The application database manages the user's application record.

Implement an idempotent server-side `getOrCreateUser` operation.

Expected behaviour:

1. Obtain the authenticated identity using Clerk on the server.
2. If no authenticated user exists, reject the protected operation.
3. Find the application User using `clerkUserId`.
4. If the record exists, return it.
5. If it does not exist, create it using trusted Clerk identity information.
6. Ensure repeated calls do not create duplicate records.

Do not depend exclusively on webhooks to create the initial application user. Webhooks can be delayed or fail.

Clerk webhooks may be introduced for account lifecycle synchronisation, particularly user deletion, if implemented.

If webhooks are used:

- Verify webhook signatures.
- Handle retries safely.
- Make handlers idempotent.
- Never trust unsigned webhook payloads.

Define an explicit account deletion policy.

Deleting an account must not leave unintended orphaned records or personal information. The policy should distinguish between data that can be deleted and data that must be retained for legitimate operational or legal reasons. Do not invent a retention requirement; document the decision.

---

# 6. Personal Portal and Demo Portal Separation

This is one of the most important architectural requirements.

The application must have two independent portal experiences.

## 6.1 Public demo portal

Existing route:

`/portal`

This remains publicly accessible.

It must:

- Work without registration.
- Work without login.
- Retain the existing Princess of Ibadan demo persona.
- Retain its seeded fictional bookings and notifications.
- Remain usable independently of Clerk and Neon availability.
- Continue to use its existing isolated demo state/persistence mechanism.

Do not migrate demo records into the authenticated database.

Do not associate the Princess of Ibadan with a real Clerk identity.

Do not require users to register before exploring the demo.

## 6.2 Personal portal

New route:

`/account`

This is the authenticated user's private dashboard.

Suggested routes:

- `/account`
- `/account/bookings`
- `/account/profile`
- `/account/notifications`

The exact route structure can be adjusted to fit existing conventions.

The personal portal must display real database-backed information belonging to the authenticated user.

It must include:

- Personal account overview.
- Booking history.
- Upcoming bookings.
- Booking details and receipts.
- Booking status.
- Profile information.
- Notifications.

All personal information must be retrieved from the database through authenticated server-side operations.

## 6.3 Strict isolation rules

The demo portal and personal portal must not share data stores.

Do not:

- Copy demo bookings into personal accounts.
- Display Princess of Ibadan's data in a personal account.
- Use demo data as fallback data for failed database requests.
- Let an authenticated user's Zustand state overwrite demo state.
- Let a demo portal action create a real database record.

If the personal portal cannot reach the database, display an appropriate error state.

Never silently substitute demo data.

If Clerk or Neon is unavailable, the public demo portal must remain functional to the extent that its existing local implementation permits.

---

# 7. Booking Flow and Authentication

Public browsing must remain available.

Users should be able to:

- Browse companions.
- View profiles.
- Explore pricing.
- Enter the booking wizard.

Authentication should be required before a booking is confirmed and saved to a personal account.

Recommended flow:

1. Visitor selects a companion.
2. Visitor completes the booking details.
3. Visitor reviews the booking summary.
4. If signed out, the application asks them to sign in or create an account before confirmation.
5. The application preserves the booking draft.
6. After authentication, the application restores the draft.
7. The server validates the draft and recalculates pricing.
8. The user confirms the booking.
9. The server creates the Booking and BookingAddOn records in a transaction.
10. The user receives a booking reference and receipt.
11. The booking appears in `/account/bookings`.

The draft must not become a confirmed booking merely because a user signs in.

Do not automatically import demo bookings or other demo state into the user's account.

The user must never be able to confirm a booking on behalf of another user by manipulating request payloads.

---

# 8. Server-Side Architecture and Security

Use Next.js server-side capabilities for protected data operations.

Choose route handlers or server actions based on the existing application structure. Avoid implementing the same business operation in multiple places.

A sensible separation is:

- Authentication/identity helpers.
- Database access layer.
- Booking service.
- Profile service.
- Notification service.
- Validation schemas.
- Route handlers or server actions.

Keep Prisma access on the server.

## 8.1 Authorization

Every protected operation must:

1. Authenticate the request on the server.
2. Resolve the current Clerk identity.
3. Resolve the corresponding application User.
4. Scope the database query to that User.
5. Validate the operation's input.
6. Return only data the user is authorized to access.

Never rely on a user ID supplied by the browser to establish ownership.

For example, a booking lookup must be scoped by both the booking identifier and the authenticated user's application ID.

A user must never be able to read, update, or delete another user's:

- Profile.
- Booking.
- Booking draft.
- Notification.

Hiding a button in the UI is not authorization.

All server actions and route handlers must enforce authorization independently.

## 8.2 Validation

Use Zod for runtime validation.

Validate:

- Registration-related application inputs where applicable.
- Profile updates.
- Booking creation.
- Booking drafts.
- Booking cancellation.
- Notification operations.
- Any user-supplied text.

Do not trust TypeScript types as runtime validation.

## 8.3 Error handling

Distinguish between:

- Unauthenticated requests.
- Unauthorized access.
- Invalid input.
- Missing records.
- Booking conflicts.
- Database unavailability.
- Unexpected server errors.

Do not expose stack traces, secrets, or internal database details to users.

Provide useful UI error states and preserve user-entered data when safe.

Never turn a database failure into a successful-looking demo response.

---

# 9. Zustand and Existing Local Storage

Inspect the current Zustand store and persistence implementation before changing it.

The application already has browser-local state and versioned persistence.

Do not remove or replace it wholesale.

The migration must distinguish between:

1. Public demo portal data.
2. Temporary booking wizard state.
3. Authenticated personal data.

The demo portal retains its independent local persistence.

Authenticated personal data moves to the database.

Temporary wizard state may remain local until confirmation, with an optional persisted BookingDraft for authenticated users.

Do not automatically import existing demo records into the database.

Do not assume all existing localStorage records are genuine personal bookings.

If any existing non-demo user data is discovered, stop and report what was found before designing an import process.

---

# 10. UI and Design Requirements

Preserve the established visual identity:

- Deep emerald.
- Champagne gold.
- Warm ivory.
- Charcoal.
- Existing typography and editorial styling.
- Existing component conventions.

Authentication pages must feel like part of the product.

Do not use generic Clerk styling if it clashes with the existing design.

Where Clerk's prebuilt components are used, configure their appearance to fit the application.

If the project uses shadcn/ui and Clerk components:

- Follow Clerk's current shadcn integration instructions.
- Install `@clerk/ui` if required.
- Apply the documented theme integration.
- Do not introduce unnecessary UI dependencies.

The public navigation should clearly distinguish:

- Sign in / Create account when signed out.
- Personal account access when signed in.
- Public demo portal access for everyone.

The demo portal must remain discoverable.

Do not replace `/portal` with `/account`.

---

# 11. Environment Variables and Deployment

Inspect the existing deployment configuration without printing secret values.

Expected configuration may include:

**Clerk**

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
- `CLERK_SECRET_KEY`

**Database**

- `DATABASE_URL`
- `DIRECT_URL` if required by the chosen Neon/Prisma configuration.

Use the appropriate Neon connection strings for pooled runtime connections and direct migration connections, following current Prisma and Neon guidance.

Requirements:

- Never commit secrets.
- Never expose server-side secrets to client components.
- Keep `.env.local` out of version control.
- Update `.env.example` with variable names and safe placeholders only.
- Do not ask the user to paste secret keys into chat.
- Do not print existing environment files.
- Configure Vercel environment variables separately for development, preview, and production.
- Do not run production migrations without an explicit deployment plan.

Before deployment, document the required Neon and Clerk dashboard configuration.

---

# 12. Database Migrations

Use Prisma migrations for the persistent schema.

Do not use `prisma db push` as the production schema management strategy.

Recommended workflow:

1. Define the Prisma schema.
2. Validate the schema.
3. Generate the Prisma client.
4. Create and review a development migration.
5. Apply it to the development database.
6. Test application behaviour.
7. Document the production migration procedure.

Do not delete or reset an existing database to make the migration work.

If a database already exists, inspect its state before modifying it.

---

# 13. Testing Requirements

Extend the existing test suite rather than replacing it.

The project already has tests covering application state, booking lifecycle, persistence, pricing, and validation.

Add tests for the new architecture.

## 13.1 Authentication

- Signed-out users can access public pages.
- Signed-out users can access `/portal`.
- Signed-out users cannot access private account pages.
- Signed-in users can access their personal portal.
- Sign-out removes access to private pages.

## 13.2 User isolation

Create at least two test users.

Verify that:

- User A cannot read User B's bookings.
- User A cannot modify User B's profile.
- User A cannot access User B's notifications.
- User A cannot manipulate request IDs to access User B's records.

Test authorization at the server boundary, not just through the UI.

## 13.3 Booking persistence

- A confirmed booking survives page refresh.
- A confirmed booking survives browser storage clearing.
- A booking appears after signing in on another device/session.
- Historical pricing remains unchanged after catalogue price changes.
- Booking add-on snapshots remain correct.
- Duplicate submissions do not create unintended duplicate bookings.
- Booking status follows the existing lifecycle rules.

## 13.4 Demo isolation

- `/portal` works without authentication.
- Demo seed data remains available.
- Demo actions do not create authenticated database records.
- Personal account pages never display demo data.
- Database failures do not cause demo fallback inside `/account`.

## 13.5 Database and validation

- Invalid booking payloads are rejected.
- Unauthenticated database operations are rejected.
- Database errors are handled safely.
- Foreign key and unique constraints behave as expected.

Use the existing test framework and conventions.

Add integration or end-to-end tests where they materially improve confidence. Do not introduce an unnecessary testing framework merely for its own sake.

---

# 14. Implementation Phases

Implement this upgrade in controlled phases.

Do not attempt a large, unreviewed rewrite.

## Phase 0 — Repository and architecture inspection

Before editing:

1. Inspect the repository structure.
2. Inspect `package.json` and the package manager lockfile.
3. Inspect Next.js configuration.
4. Inspect existing routes and layouts.
5. Inspect Zustand stores and persistence.
6. Inspect booking, companion, notification, and profile domain types.
7. Inspect existing tests and CI workflow.
8. Check for existing authentication and database integrations.
9. Identify the components that need to change.

Do not inspect or print environment variable values.

Produce a concise implementation plan identifying:

- Existing components to preserve.
- Components to modify.
- New components and services required.
- Potential migration risks.
- Any conflicts with this specification.

Do not start implementation until the inspection findings and plan have been presented and approved.

## Phase 1 — Clerk integration

Follow the Clerk setup procedure in Section 3.

Verify authentication before proceeding.

Do not combine Clerk initialization with an unrelated application redesign.

## Phase 2 — Database foundation

1. Configure Neon and Prisma.
2. Define the data model.
3. Generate and review migrations.
4. Implement the Prisma client.
5. Implement `getOrCreateUser`.
6. Test database connectivity and identity mapping.

Do not expose database access to client components.

## Phase 3 — Personal account infrastructure

1. Add protected account routes.
2. Add server-side authentication and authorization helpers.
3. Implement user-scoped profile operations.
4. Implement booking retrieval.
5. Implement notification retrieval.
6. Add suitable loading, empty, and error states.

The personal portal should use real database data.

## Phase 4 — Booking persistence

1. Integrate booking confirmation with the database.
2. Preserve booking drafts across authentication.
3. Recalculate pricing on the server.
4. Store historical snapshots.
5. Implement booking history and receipt retrieval.
6. Implement booking status updates and cancellation according to existing business rules.

## Phase 5 — Demo isolation and regression

1. Verify the existing `/portal` behaviour.
2. Verify its seeded data and local persistence.
3. Confirm no demo records enter the database.
4. Confirm personal portal failures never display demo information.
5. Regression-test public marketing, catalogue, profiles, and booking wizard.

## Phase 6 — Final verification and deployment preparation

Run:

- Clerk doctor.
- Unit tests.
- Integration tests.
- Lint.
- Type checking.
- Production build.

Verify the authentication and booking flows in a browser.

Document:

- Required Clerk configuration.
- Required Neon configuration.
- Environment variable names.
- Migration commands.
- Vercel deployment requirements.
- Any remaining limitations.

Do not claim a test passed unless it was actually executed and passed.

---

# 15. Completion Criteria

The work is complete only when all of the following are true:

- [ ] Existing public application remains functional.
- [ ] Clerk authentication is correctly integrated.
- [ ] Users can create accounts and sign in.
- [ ] Google sign-in is configured when the required Clerk dashboard settings are available.
- [ ] Users can sign out.
- [ ] Authenticated routes are protected.
- [ ] Neon PostgreSQL is connected.
- [ ] Prisma schema and migrations are valid.
- [ ] Application users are reliably associated with Clerk identities.
- [ ] User profiles persist in the database.
- [ ] Confirmed bookings persist in the database.
- [ ] Booking history persists across devices.
- [ ] Historical pricing and add-on snapshots are preserved.
- [ ] Notifications persist and are user-scoped.
- [ ] Users cannot access another user's data.
- [ ] `/portal` remains publicly accessible.
- [ ] The Princess of Ibadan demo remains independent of authentication.
- [ ] Demo and personal data are completely isolated.
- [ ] Database errors never silently fall back to demo data.
- [ ] Existing tests still pass.
- [ ] New security and persistence tests pass.
- [ ] Lint, type checking, and production build pass.
- [ ] Deployment requirements are documented.

---

# 16. Working Instructions for the Coding Agent

These instructions take priority over convenience or implementation speed.

1. Inspect before editing.
2. Do not assume the repository matches an old description; verify its current state.
3. Do not replace working features unnecessarily.
4. Do not make architectural decisions that contradict this specification without explaining why.
5. Do not modify environment files or expose secrets during inspection.
6. Do not initialize a new Clerk application if an existing Clerk integration is detected.
7. Do not choose an existing Clerk application on the user's behalf.
8. Do not execute Clerk setup until the user approves the checklist.
9. Do not reset, delete, or destructively migrate an existing database.
10. Do not merge demo data with personal account data.
11. Do not implement fake authentication or pretend localStorage is a database.
12. Do not implement real payments or actual service fulfilment.
13. Keep changes focused and reviewable.
14. After each phase, report the files changed, decisions made, commands executed, and verification results.
15. If a required dashboard configuration or user decision is missing, stop and ask instead of guessing.

**First action:** Perform Phase 0 only. Present the repository findings and proposed implementation plan. Wait for approval before making code changes.

The goal is a reliable full-stack application with genuine authentication, persistent user accounts, secure data isolation, and a preserved public demo — not simply a login screen added to the existing frontend.