# Credit Card Benefit Tracker (`cc-benefit-tracker`)

A web app for tracking credit card perks, reset intervals, and personal wallet cards.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4
- **Database:** PostgreSQL (Vercel Postgres / Prisma Postgres)
- **ORM:** Prisma v7 (`@prisma/adapter-pg` + `pg` driver adapter, `prisma.config.ts`)
- **Authentication:** Clerk (`@clerk/nextjs` Core 3 + `@clerk/nextjs/webhooks`)
- **Local Webhook Tunneling:** ngrok

---

## Prerequisites

Before setting up the project locally, make sure you have:

- **Node.js** (v20+) and **npm**
- A **PostgreSQL database** (e.g., via Vercel Postgres / Prisma Postgres)
- A **Clerk** account ([dashboard.clerk.com](https://dashboard.clerk.com))
- **ngrok** installed and authenticated on your machine ([ngrok.com](https://ngrok.com))

---

## First-Time Local Setup

### 1. Clone & Install Dependencies

```bash
git clone <your-repo-url>
cd cc-benefit-tracker
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root of the project (next to `package.json`) with the following variables:

```env
# PostgreSQL connection string (from Vercel / Prisma Postgres)
DATABASE_URL="postgresql://..."

# Clerk API Keys (from Clerk Dashboard -> API Keys, Development instance)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="pk_test_..."
CLERK_SECRET_KEY="sk_test_..."

# Clerk Webhook Signing Secret (generated in Step 5 below)
# IMPORTANT: Must be named CLERK_WEBHOOK_SIGNING_SECRET for Clerk's verifyWebhook() helper
CLERK_WEBHOOK_SIGNING_SECRET="whsec_..."
```

> **Note:** Never commit `.env` to Git. Whenever you edit `.env`, you **must** stop (`Ctrl + C`) and restart `npm run dev` for Next.js to load the changes.

### 3. Set Up the Database (Prisma v7)

Push your schema to Postgres, generate the Prisma Client types, and seed the initial credit cards and benefits:

```bash
# 1. Push schema tables to Postgres
npx prisma db push

# 2. Generate the TypeScript Prisma Client
# (Required in Prisma v7 — db push does not auto-run generate)
npx prisma generate

# 3. Seed the database with initial cards & benefits (uses tsx via prisma.config.ts)
npx prisma db seed
```

To browse your database tables visually at any time:

```bash
npx prisma studio
```

### 4. Set Up ngrok (One-Time Auth)

If you are setting up ngrok on a new machine:

1. Sign up for a free account at [ngrok.com](https://ngrok.com) and copy your **Authtoken**.
2. Install ngrok (e.g., `brew install ngrok` on macOS).
3. Authenticate your CLI:

```bash
ngrok config add-authtoken <your-ngrok-authtoken>
```

### 5. Connect Clerk Webhooks to Localhost

Clerk needs a public URL to notify your local database when a new user signs up (`user.created`).

1. **Start your Next.js dev server** in Terminal 1:
   ```bash
   npm run dev
   ```
2. **Start your ngrok tunnel** in Terminal 2:
   ```bash
   ngrok http 3000
   ```
   Copy the `https://...` **Forwarding** URL displayed in the terminal (e.g., `https://your-random-name.ngrok-free.dev`).
3. **Create the Webhook Endpoint in Clerk:**
   - Go to [Clerk Dashboard](https://dashboard.clerk.com) and make sure you are in the **Development** instance.
   - Navigate to **Webhooks** in the sidebar and click **Add Endpoint**.
   - Set the **Endpoint URL** to:
     ```text
     https://<your-ngrok-forwarding-url>/api/webhooks/clerk
     ```
   - Under **Subscribe to events**, check **`user.created`**.
   - Click **Create**.
4. **Add the Signing Secret to `.env`:**
   - Copy the **Signing Secret** (`whsec_...`) from the endpoint page.
   - Paste it into `.env` as `CLERK_WEBHOOK_SIGNING_SECRET="whsec_..."`.
   - **Restart `npm run dev`** (`Ctrl + C`, then `npm run dev`).

### 6. Test the Full Sign-Up & Database Sync Flow

1. Open [http://localhost:3000](http://localhost:3000) and click **Sign Up** to create a test account.
2. Verify in your terminals:
   - **ngrok terminal:** `POST /api/webhooks/clerk 200 OK` _(you can also inspect raw payloads at [http://127.0.0.1:4040](http://127.0.0.1:4040))_.
   - **Next.js terminal:** `User user_... synced to database`.
3. Open Prisma Studio (`npx prisma studio`), click **User**, and refresh to confirm the new user row exists.

> **Tip:** Clerk only fires `user.created` at the moment of registration. If you need to re-test sign-up with the same email, delete the test user under **Clerk Dashboard → Users** first.

---

## Daily Local Dev Startup Checklist

Whenever you come back to work on the app locally:

1. **Terminal 1 (App):** Run `npm run dev` → app runs at `http://localhost:3000`.
2. **Terminal 2 (Only needed if testing new user sign-ups):**
   - Run `ngrok http 3000`.
   - _Free plan gotcha:_ ngrok generates a **new URL** every time you restart it. Update your Endpoint URL in **Clerk Dashboard → Webhooks** to `https://<new-ngrok-url>/api/webhooks/clerk` (keep the same endpoint so your `CLERK_WEBHOOK_SIGNING_SECRET` doesn't change).
3. **Terminal 3 (Optional DB Viewer):** Run `npx prisma studio` to inspect tables.

---

## Useful Prisma Commands

| Command               | What it does                                                                 |
| --------------------- | ---------------------------------------------------------------------------- |
| `npx prisma db push`  | Syncs `prisma/schema.prisma` changes directly to Postgres                    |
| `npx prisma generate` | Regenerates TypeScript types after any schema change (required in Prisma v7) |
| `npx prisma db seed`  | Runs `prisma/seed.ts` via `tsx` (configured in `prisma.config.ts`)           |
| `npx prisma studio`   | Opens a local web UI to view/edit database rows                              |

---

## Deploying to Vercel

1. **Environment Variables:** Add `DATABASE_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, and `CLERK_WEBHOOK_SIGNING_SECRET` in **Vercel Dashboard → Project Settings → Environment Variables**.
   - _Note:_ Ignore Vercel's warning about the `NEXT_PUBLIC_` prefix for `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`—that key is intentionally public.
   - Always **Redeploy** after adding or editing environment variables in Vercel.
2. **Prisma Build Hook:** `package.json` includes `"postinstall": "prisma generate"` so Vercel builds the Prisma Client before running `next build`.
3. **Production Webhooks:** When launching to production, switch Clerk to a **Production** instance, update Vercel's env vars with your live keys, and point your Clerk webhook endpoint to `https://<your-live-domain>/api/webhooks/clerk`.

---

## Troubleshooting & Known Warnings

### Common Errors

- **`Missing webhook signing secret` (400 error on `/api/webhooks/clerk`):**
  Ensure your `.env` uses `CLERK_WEBHOOK_SIGNING_SECRET` (not `CLERK_WEBHOOK_SECRET`) and restart `npm run dev`.
- **`Foreign key constraint violated: UserCard_user_id_fkey` (500 error saving wallet):**
  Your logged-in Clerk user does not exist in the Postgres `User` table yet. Make sure ngrok + the Clerk webhook are running, delete the user in Clerk, and sign up again.
- **`500 MIDDLEWARE_INVOCATION_FAILED` on Vercel:**
  Missing `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` or `CLERK_SECRET_KEY` in Vercel Environment Variables. Add both and redeploy.
- **`PrismaClientValidationError: Unknown argument` after editing `schema.prisma`:**
  You forgot to run `npx prisma generate` after `npx prisma db push`.

### Safe-to-Ignore Dev Warnings

- **`SECURITY WARNING: The SSL modes 'prefer', 'require'...` (`pg-connection-string`):** Harmless future-version deprecation notice from the Postgres driver.
- **`A tree hydrated but some attributes...` mentioning `data-brext-...`:** Caused by browser extensions injecting attributes into the DOM. Test in an Incognito window to confirm.
- **`Clerk has been loaded with development keys`:** Expected while running locally in development mode.
- **`The "middleware" file convention is deprecated. Please use "proxy" instead`:** Next.js 16 naming notice; does not block local development.
