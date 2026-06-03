# AI Builder Advertiser Self-Onboarding MVP

## Delivery Docs

- [Product overview](docs/product-overview.md)
- [Database structure](docs/database-structure.md)
- [User flows](docs/user-flows.md)
- [Next-stage recommendations](docs/next-stage.md)
- [Design spec](docs/superpowers/specs/2026-06-03-advertiser-self-onboarding-design.md)
- [Implementation plan](docs/superpowers/plans/2026-06-03-advertiser-self-onboarding-implementation.md)

## Setup

1. Create a new Supabase Cloud project.
2. Open the Supabase SQL Editor and run `supabase/schema.sql`.
3. Create two Auth users in Authentication:
   - `advertiser@example.com` / `password123`
   - `admin@example.com` / `password123`
4. Copy both Auth user IDs into `supabase/seed.sql`, uncomment the seed statements, and run them in the SQL Editor. Profile rows are created automatically by the `auth.users` trigger with the `advertiser` role; the seed SQL updates the admin account's profile to `admin`.
5. Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

6. Install dependencies and start the app:

```bash
npm install
npm run dev
```

Order and payment state changes are handled by app server actions. Mock payment completion uses the `complete_mock_payment` database RPC so paid payments and `pending_review` order transitions happen together under controlled ownership checks. Review decisions, active dates, review reasons, and manual status controls use the `admin_review_order` database RPC and admin-only policies.

## Demo Script

1. Log in as `advertiser@example.com`.
2. Edit the company profile.
3. Create a Vancouver construction ad order.
4. Complete mock payment.
5. Confirm the order is pending review.
6. Log in as `admin@example.com`.
7. Approve the order.
8. Return to the advertiser dashboard and confirm the order has active status and metric cards are visible.

Metric cards read from `ad_metrics`. A fresh seed has no metric rows, so impressions, clicks, and leads remain zero unless you insert sample metrics for the demo order.
