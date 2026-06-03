# Product Overview

This MVP lets real estate development service advertisers self-onboard, create targeted ad orders, complete payment, and submit ads for platform review.

The business workflow is:

Advertiser registration -> company profile -> ad order -> mock payment -> admin review -> active campaign -> performance metrics.

The product is designed for service providers who want to reach property development audiences, including builders, architects, engineers, mortgage providers, private lenders, material suppliers, legal services, insurance providers, and adjacent development vendors.

## MVP Scope

Advertisers can register, sign in, manage a company profile, create targeted ad orders, complete a mock payment, and track order status from their dashboard. Orders capture location, service type, content context, project type, creative copy, destination URL, duration, budget, and invoice details.

Admins can view advertisers and orders, review paid campaigns, approve or reject pending ads, pause active ads, and keep an audit trail of review decisions.

The MVP focuses on the commercial advertising lifecycle and prepares the system for future intelligent ad matching inside an app or web experience.

## Current Delivery

- Next.js App Router application with advertiser and admin routes.
- Supabase Auth for email/password accounts.
- Supabase Postgres schema with RLS for advertiser-owned data and admin review access.
- Mock payment RPC that records paid payment state and advances orders to review.
- Admin review RPC that activates, rejects, pauses, or ends eligible campaigns while writing audit records.
- Matching score helper for ranking eligible ads by location, service, content context, project type, budget priority, performance, and exposure penalty.

## Deferred Scope

Real Stripe checkout, webhook confirmation, invoice PDFs, email notifications, creative file storage, AI copy generation, AI compliance review, package bidding, pacing, scheduling controls, and live ad placement APIs are intentionally deferred to the next stage.
