# User Flows

## Advertiser

Register -> Sign in -> Complete profile -> Create order -> Pay -> Pending review -> Active campaign -> View metrics.

1. A new advertiser registers at `/register`.
2. Supabase Auth creates the account, and the database trigger creates a default advertiser role profile.
3. The advertiser signs in at `/login` and lands on `/dashboard`.
4. The advertiser creates or updates company details at `/profile`.
5. The advertiser creates an ad order at `/orders/new`, selecting country, city, service type, content contexts, project types, creative copy, target URL, duration, budget, and invoice details.
6. The order is submitted as `unpaid`, then the advertiser completes the mock payment at `/orders/[id]/payment`.
7. The `complete_mock_payment` RPC creates a paid payment record and moves the order to `pending_review`.
8. The advertiser can view order detail, payment status, review status, review reason, and metric cards at `/orders/[id]` and `/dashboard`.

Advertiser guardrails:

- Advertisers see only their own company profile, orders, payments, metrics, and review records.
- Draft orders can be submitted for payment, and existing orders can be duplicated into a new draft.
- Unpaid orders can be cancelled.
- Review fields, active dates, and advertiser verification cannot be self-approved.

## Admin

Sign in -> Review queue -> Open order -> Approve or reject -> Audit record saved -> Advertiser sees updated status.

1. An admin signs in at `/login`.
2. Role guards route the admin to `/admin`.
3. The admin reviews status counts and the pending queue at `/admin`.
4. The admin can inspect advertisers at `/admin/advertisers` and all orders at `/admin/orders`.
5. The admin opens `/admin/orders/[id]` to review advertiser details, targeting, payment records, creative preview, and review history.
6. Approving a pending paid order calls `admin_review_order`, sets the order to `active`, and creates serving dates.
7. Rejecting a pending order calls `admin_review_order`, sets the order to `rejected`, stores the reason, and writes an audit record.
8. Pausing or ending eligible active/paused orders also goes through `admin_review_order` so the audit trail stays complete.

## Matching

Page context -> Eligible ads -> Country/city/service/context/project matching -> Score -> Rank -> Return ad placements.

The current matching helper scores candidate ads by:

- Country match.
- City match.
- Service type match.
- Content context match.
- Project type match.
- Budget priority.
- Click-through rate.
- Lead rate.
- Exposure penalty.

Before a campaign can be matched for serving, it must be eligible: order `active`, payment `paid`, advertiser verification `approved`, and current time within `starts_at` and `ends_at`.

The MVP does not yet expose a placement API. The helper is ready to be connected to a future endpoint that receives page context, filters eligible ads, scores candidates, ranks them, and returns ad placements to the app or web surface.
