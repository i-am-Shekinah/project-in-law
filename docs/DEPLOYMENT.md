# Deployment & Operations Guide — GOD NO GO SHAME US™

This document describes the required **Clerk**, **Neon PostgreSQL**, **Prisma**, and **Vercel** setup to run and deploy the authenticated personal portal alongside the public demo experience.

---

## 1. Environment Variables

Configure these variables in `.env.local` for local development (never commit `.env.local` or secret values) and in Vercel Project Settings separately for **Development**, **Preview**, and **Production**. See [.env.example](../.env.example) for safe placeholder templates.

| Variable | Visibility | Purpose |
|---|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Public | Clerk publishable key (`pk_test_...` for dev/preview, `pk_live_...` for production) |
| `CLERK_SECRET_KEY` | Server-only | Clerk backend secret key (`sk_test_...` / `sk_live_...`) |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Public | Set to `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Public | Set to `/sign-up` |
| `CLERK_WEBHOOK_SIGNING_SECRET` | Server-only | Svix signing secret (`whsec_...`) used by `/api/webhooks/clerk` to verify Clerk lifecycle events |
| `DATABASE_URL` | Server-only | Neon **pooled** PostgreSQL connection string (`-pooler` hostname) used at runtime by Next.js |
| `DATABASE_URL_UNPOOLED` | Server-only | Neon **direct / unpooled** PostgreSQL connection string used by Prisma CLI migrations |
| `DIRECT_URL` | Server-only (optional) | Optional override for the direct migration connection URL (`prisma.config.ts` checks `DIRECT_URL ?? DATABASE_URL_UNPOOLED ?? DATABASE_URL`) |

---

## 2. Clerk Dashboard Configuration

1. **Claim or Create Your Clerk Application:**
   - Local development was initialized with an unclaimed accountless Clerk development instance. To claim it into your Clerk account, run:
     ```bash
     npx -y clerk@latest auth login
     ```
   - For **Production**, create or switch to a production Clerk instance in the Clerk Dashboard and set the `pk_live_...` / `sk_live_...` keys in Vercel Production environment variables.
2. **Authentication Methods (Email/Password & Google OAuth):**
   - In Clerk Dashboard → **User & Authentication → Email, Phone, Username**: enable Email address + Password sign-in/sign-up.
   - In Clerk Dashboard → **SSO Connections**: enable **Google** (Clerk's shared dev credentials work for development; configure your own Google Cloud OAuth Client ID & Secret for production).
3. **Allowed Redirect URLs & Domain:**
   - Add your Vercel production domain (and preview domains if applicable) to Clerk's allowed origins / redirect settings so `?redirect_url=/book` returns cleanly after sign-in/sign-up.
4. **Lifecycle Webhook (`/api/webhooks/clerk`):**
   - In Clerk Dashboard → **Webhooks → Add Endpoint**:
     - **Endpoint URL:** `https://<your-domain>/api/webhooks/clerk`
     - **Subscribed events:** `user.created`, `user.updated`, `user.deleted`
   - Copy the generated **Signing Secret** (`whsec_...`) into `CLERK_WEBHOOK_SIGNING_SECRET`.
   - Deleting a user in Clerk triggers a verified, idempotent transaction that deletes the user's `User`, `Profile`, `Booking`, `BookingAddOn`, `BookingDraft`, and `Notification` records via PostgreSQL `ON DELETE CASCADE`.

---

## 3. Neon PostgreSQL Configuration

1. **Branching Setup:**
   - Neon project `icy-bird-93209879` (`production` branch) is linked via `.neon` and [neon.ts](../neon.ts).
   - Recommended branch isolation:
     - `production` branch → Vercel **Production** `DATABASE_URL` & `DATABASE_URL_UNPOOLED`.
     - Dedicated development/preview branch (`neon checkout dev --create`) → Local `.env.local` & Vercel **Preview** environments so schema experiments never touch production data.
2. **Connection Strings:**
   - Always supply the `-pooler` connection string for `DATABASE_URL` (runtime traffic).
   - Always supply the direct/unpooled connection string for `DATABASE_URL_UNPOOLED` / `DIRECT_URL` (Prisma migrations).

---

## 4. Database Migration Procedure

Do **not** use `prisma db push` against staging or production databases, and do **not** run destructive resets (`prisma migrate reset`) on live databases.

### Local Development Migrations
1. Edit [prisma/schema.prisma](../prisma/schema.prisma).
2. Validate and create a migration:
   ```bash
   pnpm exec prisma validate
   pnpm db:migrate -- --name <migration_name>
   ```
3. Review the generated SQL in `prisma/migrations/` and commit it to Git.

### Production Migration Workflow
Run committed migrations against the **direct/unpooled** database URL before (or during) releasing new production code:
```bash
pnpm db:migrate:deploy
```
Verify applied status:
```bash
pnpm exec prisma migrate status
```
The `postinstall` script in [package.json](../package.json) automatically runs `prisma generate` so the Prisma Client in `src/generated/prisma` is always built during `pnpm install --frozen-lockfile`.

---

## 5. Vercel Deployment Checklist

1. Configure all environment variables separately for **Development**, **Preview**, and **Production** in Vercel.
2. Ensure **Build Command** uses `pnpm build` (and `pnpm install --frozen-lockfile` runs `postinstall` → `prisma generate`).
3. Ensure production migrations (`pnpm db:migrate:deploy`) have been applied to the production Neon branch before promoting a release that introduces new schema changes.
4. Verify `/api/health/db` returns `{"ok":true,"database":"connected"}` after deployment.
5. Verify Clerk webhook deliveries to `/api/webhooks/clerk` succeed with `200 OK` in the Clerk Dashboard webhook logs.

---

## 6. Current Limitations & Manual Steps Required

- **Unclaimed Clerk Dev Instance:** Local setup currently runs on an unclaimed accountless Clerk development application. Run `npx -y clerk@latest auth login` to claim it and manage Google OAuth and webhook settings in the Clerk Dashboard.
- **Google OAuth & Webhook Secret:** Google sign-in availability and live `user.deleted` webhook delivery depend on configuring the Google connection and `CLERK_WEBHOOK_SIGNING_SECRET` in your Clerk Dashboard.
- **Browser UI Verification:** Automated Chrome DevTools browser verification could not run in the build environment because `chrome_devtools` MCP was not connected; run an interactive check across `/sign-in`, `/sign-up`, `/book`, `/account`, and `/portal` in your browser before production launch.
