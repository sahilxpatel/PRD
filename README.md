# Horizon 45

> A premium golf subscription platform that turns every score into a shared win — monthly draws, prize pools, and direct charity contributions, all in one dark-mode Next.js app.

---

User Dashboard URL: https://prd-flax.vercel.app/dashboard

Admin Dashboard URL: https://prd-flax.vercel.app/admin

### Test Account Credentials

**Admin Account**

- **Email:** `admin@demo.com`
- **Password:** `demo1234`
- **Role:** `admin` (Has an active monthly membership)

**User Account**

- **Email:** `user@demo.com`
- **Password:** `demo1234`
- **Role:** `user` (Has an active monthly membership)

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Features](#features)
4. [Architecture](#architecture)
5. [Workflow Diagrams](#workflow-diagrams)
6. [Project Structure](#project-structure)
7. [Database Schema](#database-schema)
8. [API Reference](#api-reference)
9. [Environment Variables](#environment-variables)
10. [Local Setup](#local-setup)
11. [Stripe Integration](#stripe-integration)
12. [Draw Engine](#draw-engine)
13. [Prize Pool Logic](#prize-pool-logic)
14. [Admin Dashboard](#admin-dashboard)
15. [Deployment](#deployment)

---

## Overview

Horizon 45 lets golfers:

- **Track** their last 5 round scores (auto-rotated, oldest dropped first)
- **Enter** monthly algorithmic or random draws using those scores as lottery numbers
- **Win** prize money distributed from a shared subscription pool
- **Give back** by routing a percentage of every subscription to a charity of their choice

---

## Tech Stack

| Layer      | Technology                                 |
| ---------- | ------------------------------------------ |
| Framework  | Next.js 15 (App Router)                    |
| Language   | TypeScript                                 |
| Styling    | Tailwind CSS v4 — dark glassmorphic theme  |
| Auth + DB  | Supabase (PostgreSQL + Row Level Security) |
| Payments   | Stripe Subscriptions + Webhooks            |
| Email      | Resend                                     |
| Animation  | Framer Motion                              |
| Validation | Zod                                        |
| Storage    | Supabase Storage (winner proof uploads)    |

---

## Features

- **Score tracking** — log up to 5 rounds; the DB trigger auto-purges the oldest when a 6th is added
- **Monthly draws** — two modes: fully random, or algorithmic (picks numbers based on most/least common community scores)
- **Prize pool distribution** — 40% Match-5 jackpot, 35% Match-4, 25% Match-3; jackpot rolls over when no Match-5 winner
- **Charity integration** — users select a supported charity and assign a contribution percentage (minimum 10%)
- **Subscription tiers** — monthly and yearly Stripe subscriptions; Stripe Customer Portal for self-serve management
- **Admin dashboard** — run draws, review and approve winners, view platform-wide stats
- **Winner proof system** — winners upload proof images to Supabase Storage; admins approve/reject
- **Dynamic hero** — homepage fetches real draw numbers, user scores, and community impact totals live from the DB
- **Email notifications** — subscription and winner events trigger Resend emails

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser (Client)                     │
│                                                             │
│  Next.js App Router — React Server + Client Components     │
│                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │  /        │  │/dashboard│  │  /admin  │  │/charities│  │
│  │ Home      │  │ Member   │  │ Control  │  │ Selector │  │
│  │ Hero +    │  │ Scores   │  │ Room     │  │          │  │
│  │ Marketing │  │ Draw     │  │ Draws    │  │          │  │
│  │           │  │ Winnings │  │ Winners  │  │          │  │
│  │           │  │ Sub      │  │ Stats    │  │          │  │
│  │           │  │ Charity  │  │          │  │          │  │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘  │
└─────────────────────────────────────────────────────────────┘
            │                          │
            ▼                          ▼
┌─────────────────────┐    ┌────────────────────────┐
│  Supabase Client    │    │  Next.js API Routes     │
│  (browser SDK)      │    │  (server-only)          │
│                     │    │                         │
│  scores             │    │  /api/stripe/webhook    │
│  draws (published)  │    │  /api/stripe/checkout   │
│  winnings           │    │  /api/stripe/portal     │
│  charity prefs      │    │  /api/admin/draws/run   │
│  subscriptions      │    │  /api/admin/winners     │
└─────────────────────┘    │  /api/admin/charities   │
            │              │  /api/impact             │
            ▼              └────────────────────────┘
┌─────────────────────┐              │
│     Supabase        │◄─────────────┘
│   (PostgreSQL +     │
│    Row Level        │    ┌──────────────────┐
│    Security)        │    │     Stripe       │
│                     │    │                  │
│  users              │◄───│  Subscriptions   │
│  subscriptions      │    │  Customer Portal │
│  scores             │    │  Webhooks        │
│  draws              │    └──────────────────┘
│  draw_results       │
│  winners            │    ┌──────────────────┐
│  charities          │    │     Resend       │
│  user_charity       │    │                  │
│  [Storage]          │◄───│  Email delivery  │
│   winner-proofs/    │    └──────────────────┘
└─────────────────────┘
```

---

## Workflow Diagrams

### 1. User Subscription Flow

```
User visits /signup
       │
       ▼
Creates account (Supabase Auth)
       │
       ▼ (DB trigger: on_auth_user_created)
Row auto-inserted in public.users (role = 'user')
       │
       ▼
User clicks "Start membership"
       │
       ▼
POST /api/stripe/create-checkout-session
  → Creates Stripe Checkout Session
  → Redirects user to Stripe-hosted page
       │
       ▼
User completes payment
       │
       ▼
Stripe emits: checkout.session.completed
       │
       ▼
POST /api/stripe/webhook (verified with STRIPE_WEBHOOK_SECRET)
  → Upserts subscription in public.subscriptions
  → Saves stripe_customer_id on public.users
  → Sends welcome email via Resend
       │
       ▼
User lands on /dashboard with active subscription
```

### 2. Monthly Draw Flow

```
Admin opens /admin
       │
       ▼
Selects draw mode:
  ┌── Random: picks 5 numbers (1–45) at random
  │
  └── Algorithmic:
        → Reads all scores from public.scores
        → Calculates frequency of each number
        → "Most common" or "Least common" mode
        → Generates draw numbers from that distribution

       │
       ▼
Admin clicks "Run Draw" (optionally "Publish")
       │
       ▼
POST /api/admin/draws/run
  → Upserts draw record (draft or published)
  → For each active user with scores:
       calculateMatchCount(drawNumbers, userScores)
       → match_count ∈ {3, 4, 5} → insert draw_result
       → insert winner row (status: pending)
  → distributePrizePool:
       Match-5: 40% of pool (+ rollover)
       Match-4: 35% of pool
       Match-3: 25% of pool
       No Match-5 winners → jackpot rolls over
  → Updates draw.jackpot_rollover_cents
       │
       ▼
Winners see entries in /dashboard → Winnings panel
Winners upload proof → Supabase Storage (winner-proofs/)
       │
       ▼
Admin reviews proof at /admin → Winner Review
Admin clicks Approve / Reject
       │
       ▼
POST /api/admin/winners  { id, action: 'approve' | 'reject' }
  → Updates winner.status in DB
```

### 3. Charity Contribution Flow

```
User visits /charities
       │
       ▼
Fetches all charities from public.charities (public policy)
       │
       ▼
User selects a charity + contribution percentage (min 10%)
       │
       ▼
POST /api/admin/charities (user-facing upsert)
  → Upserts row in public.user_charity
       │
       ▼
On each Stripe subscription payment:
  Webhook handler reads user_charity preference
  % of subscription amount_cents is attributed to charity
  Displayed as community impact on homepage
```

### 4. Score Tracking Flow

```
User submits score in /dashboard → Score Tracking panel
       │
       ▼
POST to Supabase (scores table)
  INSERT { user_id, score (1–45), date }
       │
       ▼
DB Trigger: scores_limit (AFTER INSERT)
  → Counts rows for user ordered by date DESC
  → Deletes any rows beyond offset 5
  → Maximum 5 scores maintained automatically
       │
       ▼
Unique constraint: (user_id, date) → one score per day
       │
       ▼
Scores appear in:
  - Dashboard → Score Tracking panel (edit / delete)
  - Homepage Hero → "Your latest scores" (read-only)
  - Draw Engine → uses scores as candidate numbers
```

---

## Project Structure

```
src/
├── app/
│   ├── (auth)/               # Auth-gated routes (login, signup)
│   ├── admin/                # Admin Control Room page
│   ├── dashboard/            # Member Dashboard page
│   ├── charities/            # Charity selector page
│   ├── api/
│   │   ├── impact/           # GET  – community impact aggregate
│   │   ├── stripe/
│   │   │   ├── create-checkout-session/   # POST – initiate Stripe checkout
│   │   │   ├── portal/                    # POST – open billing portal session
│   │   │   └── webhook/                   # POST – handle Stripe events
│   │   └── admin/
│   │       ├── draws/run/    # POST – run & publish a draw
│   │       ├── winners/      # GET list / POST approve|reject
│   │       └── charities/    # GET list / POST upsert charity
│   ├── globals.css           # Design tokens, dark theme
│   └── layout.tsx
│
├── components/
│   ├── sections/             # Page-level sections (Hero, CtaBanner, DrawPreview…)
│   └── ui/                   # Primitives (Button, Card, Input, Badge…)
│
├── modules/
│   ├── admin/                # AdminDashboard, AdminDrawControl, AdminWinnerReview
│   ├── auth/                 # DashboardClient, AuthForms
│   ├── charity/              # CharityPanel
│   ├── draw/                 # DrawPanel, WinningsPanel, drawEngine, prizePool
│   ├── scores/               # ScoresPanel, ScoreList, ScoreForm
│   └── subscription/         # SubscriptionPanel
│
├── services/                 # Browser-side Supabase data helpers
│   ├── draws.ts
│   ├── scores.ts
│   ├── subscriptions.ts
│   └── winners.ts
│
├── lib/
│   ├── supabase/             # createSupabaseBrowserClient / ServerClient / AdminClient
│   ├── env/                  # server.ts + public.ts (Zod-validated env)
│   ├── stripe.ts             # Stripe SDK instance
│   ├── admin.ts              # requireAdmin() helper
│   ├── constants.ts          # Brand name, plan details, constants
│   └── utils.ts              # formatDate, formatCurrency, cn()
│
├── hooks/                    # Custom React hooks
└── types/
    ├── database.ts           # DB row types (Draw, Score, Winner…)
    └── domain.ts             # App-level types (ScoreInput, SubscriptionPlan…)
```

---

## Database Schema

### Tables

| Table           | Purpose                                                       |
| --------------- | ------------------------------------------------------------- |
| `users`         | Mirrors `auth.users`; stores role and `stripe_customer_id`    |
| `subscriptions` | Stripe subscription records per user                          |
| `scores`        | Up to 5 score entries per user; auto-purged by trigger        |
| `draws`         | Monthly draw records with numbers, type, and status           |
| `draw_results`  | Per-user match results for each draw                          |
| `winners`       | Users who matched ≥ 3 numbers; proof upload + approval status |
| `charities`     | Platform-curated charity list                                 |
| `user_charity`  | User → charity preference + contribution percentage           |

### Key Constraints

- `scores` — unique `(user_id, date)`, max 5 per user via `enforce_score_limit` trigger
- `draws` — unique `(month)` — one draw per calendar month
- `draw_results` — unique `(draw_id, user_id)`
- `winners` — unique `(user_id, draw_id)`

### Row Level Security

All tables have RLS enabled. Key policies:

- Users can only read/write their own data
- Published draws are publicly readable; draft draws are admin-only
- Charities are publicly readable
- Admin bypass is handled server-side via the `SUPABASE_SERVICE_ROLE_KEY`

---

## API Reference

### Stripe

| Method | Endpoint                              | Description                                                  |
| ------ | ------------------------------------- | ------------------------------------------------------------ |
| `POST` | `/api/stripe/create-checkout-session` | Creates a Stripe Checkout Session for monthly or yearly plan |
| `POST` | `/api/stripe/portal`                  | Opens a Stripe Billing Portal session for the current user   |
| `POST` | `/api/stripe/webhook`                 | Receives Stripe events; updates subscriptions, sends emails  |

### Admin (requires admin role in DB)

| Method | Endpoint               | Description                                                  |
| ------ | ---------------------- | ------------------------------------------------------------ |
| `POST` | `/api/admin/draws/run` | Runs a draw (random or algorithmic), optionally publishes it |
| `GET`  | `/api/admin/winners`   | Lists all pending winners with draw and user metadata        |
| `POST` | `/api/admin/winners`   | Approves or rejects a winner by ID                           |
| `GET`  | `/api/admin/charities` | Lists all charities                                          |
| `POST` | `/api/admin/charities` | Upserts a charity record                                     |

### Public

| Method | Endpoint      | Description                                                                       |
| ------ | ------------- | --------------------------------------------------------------------------------- |
| `GET`  | `/api/impact` | Returns aggregate community impact (`totalImpactCents`) from active subscriptions |

---

## Environment Variables

### Required

```env
NEXT_PUBLIC_SUPABASE_URL=         # From Supabase project settings
NEXT_PUBLIC_SUPABASE_ANON_KEY=    # From Supabase project settings
NEXT_PUBLIC_APP_URL=              # e.g. http://localhost:3000
SUPABASE_SERVICE_ROLE_KEY=        # From Supabase project settings (keep secret)
STRIPE_SECRET_KEY=                # From Stripe Dashboard
STRIPE_PRICE_MONTHLY=             # Stripe Price ID for monthly plan
STRIPE_PRICE_YEARLY=              # Stripe Price ID for yearly plan
```

### Optional but Recommended

```env
STRIPE_WEBHOOK_SECRET=            # Stripe webhook signing secret
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=  # For client-side Stripe.js
RESEND_API_KEY=                   # For email delivery
EMAIL_FROM=                       # e.g. "Horizon 45 <hello@yourdomain.com>"
```

---

## Local Setup

```bash
# 1. Clone and install
git clone <repo-url>
cd prd
npm install

# 2. Configure environment
copy .env.example .env.local
# Fill in all required values (see Environment Variables above)

# 3. Provision the database
# Open your Supabase project → SQL Editor
# Paste and run the full contents of: supabase/schema.sql

# 4. Start the dev server
npm run dev

# 5. (Optional) Forward Stripe webhooks locally
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

### Making yourself an admin (local testing)

After signing up, run this in the Supabase SQL Editor:

```sql
UPDATE public.users
SET role = 'admin'
WHERE email = 'your-email@example.com';
```

Then navigate to `http://localhost:3000/admin` to access the Control Room.

---

## Stripe Integration

### Checkout Flow

1. User clicks "Start membership" → selects plan
2. `POST /api/stripe/create-checkout-session` creates a Stripe session with `STRIPE_PRICE_MONTHLY` or `STRIPE_PRICE_YEARLY`
3. User completes payment on Stripe-hosted page
4. Stripe fires `checkout.session.completed` → `/api/stripe/webhook`
5. Webhook upserts `subscriptions` row and stores `stripe_customer_id`

### Webhook Events Handled

| Event                           | Action                                                      |
| ------------------------------- | ----------------------------------------------------------- |
| `checkout.session.completed`    | Activate subscription, save customer ID, send welcome email |
| `customer.subscription.updated` | Update plan, renewal date, status                           |
| `customer.subscription.deleted` | Mark subscription as cancelled                              |

### Billing Portal

Users with an active subscription can click "Manage billing" → opens Stripe's hosted portal to upgrade, downgrade, or cancel.

---

## Draw Engine

Located in `src/modules/draw/drawEngine.ts`.

### Random Mode

Picks 5 unique numbers between 1 and 45 using a Fisher-Yates shuffle.

### Algorithmic Mode

1. Reads all scores from the `scores` table
2. Calculates frequency of each number (1–45) across all users
3. **Most-common mode**: biases draw toward frequently submitted scores
4. **Least-common mode**: biases draw toward rarely submitted scores
5. Uses a weighted random selection to generate 5 unique numbers

---

## Prize Pool Logic

Located in `src/modules/draw/prizePool.ts`.

The prize pool is built from the sum of `amount_cents` across all active subscriptions.

```
Total Pool
  ├── 40% → Match-5 Jackpot (+ any rolled-over jackpot from prior month)
  ├── 35% → Match-4 Pool
  └── 25% → Match-3 Pool

Each tier is split equally among all winners in that bracket.

If no Match-5 winner:
  → The 40% jackpot rolls over and is added to next month's Match-5 pool.
```

---

## Admin Dashboard

Access at `/admin` (requires `role = 'admin'` in `public.users`).

### Capabilities

- **Run Draw**: Choose random or algorithmic mode, preview or publish immediately
- **Winner Review**: View pending winners with their uploaded proof; approve or reject
- **Stats**: See total active members, pending winners count, and jackpot rollover

---

## Deployment

### Vercel (Recommended)

```bash
# 1. Create a production Supabase project
#    → Run supabase/schema.sql in the SQL Editor

# 2. Create Stripe products
#    → Monthly price → copy price ID
#    → Yearly price → copy price ID

# 3. Add all env vars to your Vercel project settings

# 4. Push to GitHub → Vercel auto-deploys

# 5. Configure Stripe webhook
#    Stripe Dashboard → Webhooks → Add endpoint
#    URL: https://your-domain.com/api/stripe/webhook
#    Events: checkout.session.completed, customer.subscription.updated, customer.subscription.deleted
#    → Copy webhook signing secret → add as STRIPE_WEBHOOK_SECRET
```

### Post-Deployment Checklist

- [ ] Supabase schema applied on production project
- [ ] All environment variables set in Vercel
- [ ] Stripe webhook endpoint registered and secret copied
- [ ] At least one charity added to `public.charities` via Supabase SQL editor
- [ ] Admin role assigned to at least one user account
- [ ] Test subscription flow end-to-end with Stripe test card `4242 4242 4242 4242`
- [ ] Run a draw as admin and verify results in the dashboard
