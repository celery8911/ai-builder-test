# Next-Stage Recommendations

The MVP proves the advertiser onboarding, order, payment, review, and activation lifecycle. The next stage should replace mock edges with production integrations and deepen campaign operations.

## Payments And Billing

- Add Stripe test mode checkout sessions for unpaid orders.
- Confirm payment state through Stripe webhooks instead of direct button-driven success.
- Persist Stripe checkout session, payment intent, customer, and event IDs for reconciliation.
- Generate invoice numbers and invoice PDFs after successful payment.
- Add refund handling that maps Stripe refunds to `refunded` payment and order states.

## Notifications

- Send advertiser emails for registration, payment success, pending review, approval, rejection, pause, and campaign end.
- Send admin notifications when paid orders enter `pending_review`.
- Add retryable notification logs so operational emails can be audited.

## Creative And Compliance

- Move logo, license, and creative assets into Supabase Storage or another managed asset store.
- Add creative moderation checks for image quality, prohibited claims, unsafe copy, broken links, and landing page availability.
- Add AI copy generation for ad title, description, and CTA suggestions based on company profile and target context.
- Add AI compliance checks that flag regulated language, misleading guarantees, missing license details, and mismatched service claims before admin review.

## Campaign Packaging

- Define package tiers for standard, premium, and sponsored placements.
- Add budget pacing so spend and exposure are distributed across the selected duration.
- Add campaign scheduling controls for future start dates, blackout dates, and renewals.
- Add placement inventory constraints so packages reflect real app or web ad supply.

## Ad Placement API

- Build a server endpoint that accepts page context, property/project type, location, and viewer context.
- Filter campaigns by active status, paid payment, approved advertiser, serving window, geography, service, content context, and project type.
- Use the existing matching score helper to rank eligible ads.
- Record impressions, clicks, and leads back into `ad_metrics`.
- Add frequency capping and exposure penalties to avoid over-serving the same advertiser.

## Admin Operations

- Add advertiser verification workflow separate from order review.
- Add searchable review queues by city, service type, payment state, and age.
- Add admin notes and internal-only risk labels.
- Add dashboards for revenue, active campaigns, pending review age, and campaign performance.
