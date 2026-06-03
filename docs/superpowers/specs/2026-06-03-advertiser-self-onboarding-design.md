# Advertiser Self-Onboarding MVP Design

Date: 2026-06-03

## Goal

Build a clickable, production-shaped MVP for a real estate development advertising self-onboarding system. The MVP should let advertisers register, manage company profiles, create ad orders, complete a mock payment backed by real database records, and wait for platform admin review before ads become active.

The test evaluates whether the system has a complete commercial advertising workflow, not whether it is only a collection of forms.

## Chosen Approach

Use a lightweight full-stack architecture:

- Next.js app for advertiser and admin interfaces.
- Supabase Cloud for Auth, Postgres database, storage, and Row Level Security.
- Email/password authentication.
- Mock payment flow that writes real payment and order status records.
- Stripe-ready schema fields for future integration, but no Stripe webhook in the first MVP.

This keeps the demo realistic while reducing schedule risk for a 2-3 day delivery window.

## Personas And Roles

### Advertiser

Advertisers represent service providers such as builders, mortgage brokers, private lenders, architects, engineers, material suppliers, lawyers, insurance providers, and other development service vendors.

Advertisers can:

- Register and log in.
- Create and edit their company profile.
- Create ad orders.
- Upload or reference logo and creative assets.
- Complete mock payment.
- View their own orders, payment status, review status, and performance metrics.
- Edit draft orders.
- Cancel unpaid orders.
- Duplicate historical orders.

Advertisers cannot:

- View other advertisers' data.
- Approve their own ads.
- Modify core ad content after an order is submitted for review, unless the order is rejected or returned to draft.

### Admin

Admins represent the platform team.

Admins can:

- View all advertisers.
- View all orders.
- Review ad content and targeting.
- Approve orders.
- Reject orders with a reason.
- Pause active ads.
- Manually update order status.
- See audit history for review actions.

## Demo Flow

The primary demo should be short and clear:

1. Log in as advertiser.
2. View advertiser dashboard.
3. Edit company profile.
4. Create an ad order.
5. Complete mock payment.
6. Confirm the order automatically moves to pending review.
7. Log in as admin.
8. Open the pending order.
9. Review targeting and ad preview.
10. Approve the order.
11. Return to advertiser dashboard.
12. Confirm the order is active and shows sample performance metrics.

## Page Structure

### Public

- `/` - Demo entry with advertiser and admin login links.
- `/login` - Shared login page.
- `/register` - Advertiser registration page.

### Advertiser

- `/dashboard` - Company summary, current orders, ad status, payment status, metrics.
- `/profile` - Company profile create/edit page.
- `/orders` - Advertiser's own order list with filters.
- `/orders/new` - New ad order flow.
- `/orders/[id]` - Order detail, creative preview, status timeline, metrics.
- `/orders/[id]/payment` - Mock payment flow.
- `/orders/[id]/duplicate` - Creates a draft copy from a historical order.

### Admin

- `/admin` - Admin overview with review queue and status counts.
- `/admin/advertisers` - All advertisers.
- `/admin/orders` - All orders with status filters.
- `/admin/orders/[id]` - Order review, approval, rejection, pause, manual status change.

## Core User Experience

### Advertiser Registration

Registration collects account credentials and required company basics:

- Company name
- Contact name
- Email
- Phone
- Country
- City
- Service type
- Company introduction
- Website, LinkedIn, or social links
- Logo
- Optional license or qualification file

After registration, the advertiser lands on the dashboard with profile completeness prompts if required fields are missing.

### Dashboard

Dashboard shows:

- Company profile summary.
- Current ad orders.
- Ad delivery status.
- Payment status.
- Sample performance metrics:
  - Impressions
  - Clicks
  - Leads
- Profile edit entry.
- Create order CTA.

### Ad Order Creation

The order flow collects:

- Target country
- Target city
- Service type
- Content contexts:
  - Construction cost page
  - Loan page
  - Architectural design page
  - Land development analysis page
  - Project feasibility page
- Optional project/property type targeting.
- Ad title
- Ad description
- CTA label
- Target URL
- Ad image or logo
- Duration:
  - 7 days
  - 30 days
  - 90 days
- Budget
- Invoice information

Orders can be saved as draft before payment. Once submitted for payment, the order becomes unpaid.

### Payment

The first MVP uses mock payment:

1. Unpaid order enters payment page.
2. User clicks pay.
3. Payment record becomes processing.
4. Mock success changes payment status to paid.
5. Order status automatically changes to pending_review.

Payment statuses:

- `unpaid`
- `processing`
- `paid`
- `failed`
- `refunded`

The schema includes future Stripe fields:

- `stripe_checkout_session_id`
- `stripe_payment_intent_id`
- `stripe_customer_id`

### Order Management

Order statuses:

- `draft`
- `unpaid`
- `payment_processing`
- `pending_review`
- `active`
- `paused`
- `rejected`
- `ended`
- `cancelled`
- `payment_failed`
- `refunded`

Allowed advertiser actions:

- View order detail in all states.
- Edit draft orders.
- Cancel unpaid orders.
- View payment status.
- View delivery metrics.
- Duplicate historical orders into a new draft.

### Admin Review

Admins review:

- Advertiser identity and company profile.
- Target country, city, service type, and content context.
- Ad title, description, CTA, link, and creative image.
- Budget and delivery dates.

Admin actions:

- Approve order: status becomes active.
- Reject order: status becomes rejected and requires a reason.
- Pause order: status becomes paused.
- Manually update order status.

Every review action writes an audit record.

For the demo seed data, the test advertiser should start with `verification_status = 'approved'` so the main review flow can focus on ad order approval. The database still keeps advertiser verification status because real ad serving should eventually require both advertiser and order approval.

## Data Model

### `profiles`

Stores auth-level profile metadata.

- `id` uuid primary key, references `auth.users.id`
- `email` text
- `role` text, one of `advertiser`, `admin`
- `display_name` text
- `created_at` timestamptz
- `updated_at` timestamptz

### `advertisers`

Stores advertiser company information.

- `id` uuid primary key
- `owner_user_id` uuid references `profiles.id`
- `company_name` text
- `contact_name` text
- `email` text
- `phone` text
- `country` text
- `city` text
- `service_type` text
- `company_intro` text
- `website_url` text
- `linkedin_url` text
- `social_url` text
- `logo_url` text
- `license_file_url` text nullable
- `verification_status` text, one of `pending`, `approved`, `rejected`
- `created_at` timestamptz
- `updated_at` timestamptz

### `ad_orders`

Stores ad order, targeting, budget, status, and lifecycle data.

- `id` uuid primary key
- `advertiser_id` uuid references `advertisers.id`
- `created_by` uuid references `profiles.id`
- `target_country` text
- `target_city` text
- `service_type` text
- `content_contexts` text array
- `project_types` text array
- `title` text
- `description` text
- `cta_label` text
- `target_url` text
- `creative_asset_url` text
- `duration_days` integer
- `budget_amount` numeric
- `currency` text
- `invoice_name` text
- `invoice_email` text
- `invoice_address` text
- `status` text
- `review_reason` text nullable
- `starts_at` timestamptz nullable
- `ends_at` timestamptz nullable
- `created_at` timestamptz
- `updated_at` timestamptz

### `payments`

Stores payment records.

- `id` uuid primary key
- `order_id` uuid references `ad_orders.id`
- `advertiser_id` uuid references `advertisers.id`
- `amount` numeric
- `currency` text
- `status` text
- `provider` text, default `mock`
- `stripe_checkout_session_id` text nullable
- `stripe_payment_intent_id` text nullable
- `stripe_customer_id` text nullable
- `paid_at` timestamptz nullable
- `created_at` timestamptz
- `updated_at` timestamptz

### `ad_metrics`

Stores delivery metrics. MVP can seed or generate sample values.

- `id` uuid primary key
- `order_id` uuid references `ad_orders.id`
- `date` date
- `impressions` integer
- `clicks` integer
- `leads` integer
- `spend_amount` numeric
- `created_at` timestamptz

### `admin_reviews`

Stores review audit history.

- `id` uuid primary key
- `order_id` uuid references `ad_orders.id`
- `admin_user_id` uuid references `profiles.id`
- `action` text, one of `approved`, `rejected`, `paused`, `status_changed`
- `from_status` text
- `to_status` text
- `reason` text nullable
- `created_at` timestamptz

### Reference Data

Reference tables can be real tables or static app constants in MVP:

- `service_types`
- `content_contexts`
- `target_locations`
- `project_types`

For the first build, static constants are acceptable if the database schema remains ready to normalize them later.

## Status Rules

### Order Lifecycle

```text
draft
-> unpaid
-> payment_processing
-> pending_review
-> active
-> ended
```

Exception branches:

```text
unpaid -> cancelled
payment_processing -> unpaid
payment_processing -> payment_failed
pending_review -> rejected
active -> paused
paused -> active
active -> ended
active -> refunded
```

### Payment Lifecycle

```text
unpaid
-> processing
-> paid
```

Exception branches:

```text
processing -> failed
paid -> refunded
```

### Business Rules

- Payment success changes order status to `pending_review`.
- Admin approval changes order status to `active`.
- Admin rejection requires a rejection reason.
- Active ads require paid payment, valid dates, approved order status, and approved advertiser verification.
- Paused, rejected, ended, cancelled, unpaid, payment failed, refunded, and draft orders are excluded from ad matching.

## Row Level Security

RLS is required on application tables.

### Advertiser Permissions

Advertisers can:

- Read and update their own `profiles` row.
- Read, insert, and update their own `advertisers` row.
- Read, insert, and update orders where `created_by = auth.uid()` or where the order belongs to their advertiser profile.
- Read payments for their own orders.
- Insert mock payment records only for their own orders.
- Read metrics for their own orders.

Advertisers cannot:

- Read other advertisers.
- Read other orders.
- Update review-only fields such as `status`, `review_reason`, `starts_at`, and `ends_at` after review submission, except through approved server actions.

### Admin Permissions

Admins can:

- Read all advertiser, order, payment, metric, and review records.
- Update order statuses.
- Insert review audit records.
- Pause or reactivate ads.

Admin access is determined by `profiles.role = 'admin'`.

## Intelligent Matching Logic

The ad serving API should use a filter-then-score model.

### Step 1: Eligibility Filter

Exclude ads unless all are true:

- Order status is `active`.
- Payment status is `paid`.
- Current date is within `starts_at` and `ends_at`.
- Advertiser verification status is `approved`.
- Ad creative has not been rejected.

### Step 2: Context Matching

Compare active ads against request context:

- Country
- City
- Service type
- Page content context
- Current property or project type

### Step 3: Scoring

Example scoring:

- Country match: +20
- City exact match: +30
- Service type match: +25
- Content context match: +25
- Project type match: +10
- Higher package or budget priority: +0 to +20
- Strong CTR or lead conversion: +0 to +15
- Overexposure penalty: -0 to -20

### Step 4: Ranking And Rotation

Sort by score, then apply:

- Frequency capping.
- Budget pacing.
- Rotation among close-scoring ads.
- Fallback to country-level ads if no city-level ads match.

### Simple Flow

```text
Page context received
-> Filter active and eligible ads
-> Match country/city/service/context/project type
-> Score candidates
-> Adjust by budget, CTR, conversion, and exposure
-> Return ranked ads for placement
```

## API Extension Design

Future App/Web integration can expose:

- `POST /api/ads/match`
  - Input: country, city, service type, page context, project type, user/session metadata.
  - Output: ranked ads and tracking impression IDs.
- `POST /api/ads/impression`
  - Records impression event.
- `POST /api/ads/click`
  - Records click event.
- `POST /api/ads/lead`
  - Records inquiry/conversion event.

The MVP can simulate these through local data and seeded metrics.

## Test Accounts

The implementation should provide:

- Advertiser account:
  - Email: `advertiser@example.com`
  - Password: `password123`
- Admin account:
  - Email: `admin@example.com`
  - Password: `password123`

If Supabase Auth seed automation is limited, the README should explain how to create these accounts in the Supabase dashboard and assign `profiles.role`.

## Delivery Checklist

Required delivery artifacts:

- Public demo URL.
- Advertiser test account.
- Admin test account.
- Product explanation document.
- Data table structure document.
- User flow or page structure diagram.
- Next-stage feature recommendations.

The implementation should include these docs in the repository even if the final demo URL is added later.

## Next-Stage Features

Recommended next features:

- Stripe test mode and webhook-based payment confirmation.
- Real invoice generation.
- Email notifications for payment success, approval, rejection, and campaign ending.
- Creative asset moderation workflow.
- AI-generated ad title and description.
- AI compliance review for ad content and landing page.
- Package tiers and priority bidding.
- Budget pacing and delivery forecasting.
- Scheduled campaign start dates.
- Multi-city and multi-country targeting.
- Real ad placement API for the existing App/Web.
- Event-level analytics for impression, click, and lead tracking.
- Admin audit logs and role-based admin permissions.

## Scope Boundaries

The first MVP will not include:

- Production Stripe webhook flow.
- Complex bidding marketplace.
- Real-time analytics pipeline.
- Multi-admin permission tiers.
- Automated advertiser identity verification.
- Full invoice PDF generation.

These are intentionally deferred so the demo can prioritize a complete self-onboarding, payment, review, and activation workflow.
