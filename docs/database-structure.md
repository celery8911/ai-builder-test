# Database Structure

The Supabase database is defined in `supabase/schema.sql`. It uses Postgres tables, check-constrained text statuses, triggers, RPCs, and Row Level Security so advertisers can only manage their own commercial records while admins can review the whole queue.

## Tables

| Table | Purpose | Key access rule |
| --- | --- | --- |
| `profiles` | Auth-linked user metadata with `advertiser` or `admin` role. | Users can read/update their own profile; admins can read/update all profiles. Non-admins cannot change roles. |
| `advertisers` | Company profile, contact details, service type, URLs, logo/license URLs, and verification status. | Advertisers can create/read/update their own company row; admins can read/update all rows. Non-admins cannot change `verification_status`. |
| `ad_orders` | Campaign targeting, creative copy, CTA URL, duration, budget, invoice fields, order status, review reason, and serving window. | Advertisers can insert their own draft/unpaid orders, update drafts, submit drafts to unpaid, and cancel unpaid orders. Admins can manage review and serving fields. |
| `payments` | Payment records for orders, including mock provider state and Stripe-ready IDs. | Advertisers can read payments for their own orders. Inserts are owner-scoped and mock-only for unpaid/processing states; paid completion is handled by RPC. Admins can read/update all payments. |
| `ad_metrics` | Daily impressions, clicks, leads, and spend by order. | Advertisers can read metrics for their own orders. Admins can insert/update metrics and read all metrics. |
| `admin_reviews` | Audit log of admin review actions, status changes, reasons, and reviewer profile. | Admins insert review records. Advertisers can read review history attached to their own orders. |

## Triggers And Helpers

- `handle_new_auth_user()` creates a `profiles` row with role `advertiser` whenever a Supabase Auth user is created.
- `touch_updated_at()` maintains `updated_at` on profiles, advertisers, orders, and payments.
- `is_admin()` checks whether the current authenticated user has `profiles.role = 'admin'`.
- `prevent_profile_role_escalation()` blocks non-admin profile role changes.
- `prevent_advertiser_verification_escalation()` blocks non-admin verification status changes.
- `enforce_advertiser_order_update_limits()` keeps advertiser order updates limited to draft edits, draft submission to unpaid, and unpaid cancellation. It also protects review reason and serving dates from advertiser edits.

## Statuses

Advertiser verification statuses:

- `pending`
- `approved`
- `rejected`

Payment statuses:

- `unpaid`
- `processing`
- `paid`
- `failed`
- `refunded`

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

## Status Transitions

Advertiser-driven transitions:

- New order inserts as `unpaid` from the create order flow.
- Draft duplicates insert as `draft`.
- Draft orders can be submitted to `unpaid`.
- Unpaid orders can be cancelled to `cancelled`.
- Unpaid or payment-processing orders can be completed by `complete_mock_payment`, which creates a paid payment and moves the order to `pending_review`.

Admin-driven transitions:

- `pending_review` -> `active` through approval. Approval requires at least one paid payment and sets `starts_at` to now and `ends_at` based on `duration_days`.
- `pending_review` -> `rejected` through rejection. A rejection reason is required.
- `active` -> `paused` through pause.
- `active` or `paused` -> `ended` through manual status change.

Serving eligibility also requires an `active` order, a `paid` payment, an `approved` advertiser, and a current time inside the order serving window.

## RPCs

`complete_mock_payment(p_order_id uuid)`

- Callable by authenticated users.
- Locks an eligible order owned by the current user in `unpaid` or `payment_processing`.
- Inserts a `payments` row with `status = 'paid'`, `provider = 'mock'`, amount/currency copied from the order, and `paid_at = now()`.
- Updates the order to `pending_review`.

`admin_review_order(p_order_id uuid, p_to_status text, p_action text, p_reason text default null)`

- Callable by authenticated users but internally restricted to admins by `is_admin()`.
- Supports `approved`, `rejected`, `paused`, and `status_changed`.
- Validates the requested transition, required payment, and required rejection reason.
- Updates order status/review fields and writes an `admin_reviews` audit record.
