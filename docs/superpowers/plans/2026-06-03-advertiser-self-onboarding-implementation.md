# Advertiser Self-Onboarding MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Supabase-backed Next.js MVP where advertisers can register, create ad orders, complete mock payment, and have admins review and activate ads.

**Architecture:** Create a single Next.js App Router application with advertiser and admin routes. Supabase provides Auth, Postgres, Storage-ready URL fields, and RLS. Business rules live in focused server-side helper functions and client pages call them through Server Actions.

**Tech Stack:** Next.js, TypeScript, Tailwind CSS, Supabase Auth/Postgres/RLS, `@supabase/ssr`, `@supabase/supabase-js`, Vitest for business logic tests.

---

## File Structure

- `package.json` - project scripts and dependencies.
- `next.config.ts` - Next.js config.
- `tsconfig.json` - TypeScript config.
- `postcss.config.mjs` - Tailwind processing.
- `tailwind.config.ts` - theme and content paths.
- `src/app/globals.css` - base styles and design tokens.
- `src/app/layout.tsx` - root HTML shell.
- `src/app/page.tsx` - demo entry page.
- `src/app/login/page.tsx` - shared login.
- `src/app/register/page.tsx` - advertiser registration.
- `src/app/dashboard/page.tsx` - advertiser dashboard.
- `src/app/profile/page.tsx` - advertiser profile editor.
- `src/app/orders/page.tsx` - advertiser order list.
- `src/app/orders/new/page.tsx` - new order form.
- `src/app/orders/[id]/page.tsx` - order detail.
- `src/app/orders/[id]/payment/page.tsx` - mock payment.
- `src/app/admin/page.tsx` - admin overview.
- `src/app/admin/advertisers/page.tsx` - admin advertiser list.
- `src/app/admin/orders/page.tsx` - admin order list.
- `src/app/admin/orders/[id]/page.tsx` - admin order review.
- `src/components/app-shell.tsx` - layout shell for authenticated pages.
- `src/components/status-badge.tsx` - status label component.
- `src/components/ad-preview.tsx` - reusable ad creative preview.
- `src/components/metric-card.tsx` - dashboard metric tile.
- `src/lib/constants.ts` - service types, contexts, countries, project types.
- `src/lib/types.ts` - domain types.
- `src/lib/status.ts` - order/payment status transitions.
- `src/lib/matching.ts` - ad matching scoring function.
- `src/lib/supabase/browser.ts` - browser Supabase client.
- `src/lib/supabase/server.ts` - server Supabase client.
- `src/lib/auth.ts` - current user/profile helpers and role guards.
- `src/lib/data/advertisers.ts` - advertiser CRUD helpers.
- `src/lib/data/orders.ts` - order CRUD and lifecycle helpers.
- `src/lib/data/payments.ts` - mock payment helpers.
- `src/lib/data/admin.ts` - admin review helpers.
- `src/app/actions/auth.ts` - login/register/logout actions.
- `src/app/actions/advertisers.ts` - profile actions.
- `src/app/actions/orders.ts` - order actions.
- `src/app/actions/payments.ts` - mock payment actions.
- `src/app/actions/admin.ts` - admin review actions.
- `supabase/schema.sql` - tables, enums/check constraints, RLS policies, triggers.
- `supabase/seed.sql` - reference data and sample rows where possible.
- `tests/status.test.ts` - lifecycle unit tests.
- `tests/matching.test.ts` - matching logic unit tests.
- `docs/product-overview.md` - product explanation.
- `docs/database-structure.md` - table and RLS explanation.
- `docs/user-flows.md` - page structure and user flow.
- `docs/next-stage.md` - recommended next features.
- `README.md` - setup, Supabase project creation, env vars, test accounts, demo script.

## Task 1: Scaffold Next.js App

**Files:**
- Create: `package.json`
- Create: `next.config.ts`
- Create: `tsconfig.json`
- Create: `postcss.config.mjs`
- Create: `tailwind.config.ts`
- Create: `src/app/globals.css`
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`

- [ ] **Step 1: Create package manifest**

Write `package.json`:

```json
{
  "name": "ai-builder-advertiser-onboarding",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "test": "vitest run"
  },
  "dependencies": {
    "@supabase/ssr": "^0.6.1",
    "@supabase/supabase-js": "^2.45.4",
    "lucide-react": "^0.468.0",
    "next": "^15.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@types/node": "^22.10.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "autoprefixer": "^10.4.20",
    "eslint": "^9.16.0",
    "eslint-config-next": "^15.0.0",
    "postcss": "^8.4.49",
    "tailwindcss": "^3.4.16",
    "typescript": "^5.7.2",
    "vitest": "^2.1.8"
  }
}
```

- [ ] **Step 2: Add framework config**

Write `next.config.ts`:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    typedRoutes: true
  }
};

export default nextConfig;
```

Write `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

Write `postcss.config.mjs`:

```js
const config = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {}
  }
};

export default config;
```

Write `tailwind.config.ts`:

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17202A",
        mist: "#EEF3F6",
        steel: "#506170",
        moss: "#3E6B55",
        coral: "#C85F43",
        gold: "#B88A2B"
      }
    }
  },
  plugins: []
};

export default config;
```

- [ ] **Step 3: Add global layout and entry page**

Write `src/app/globals.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  color-scheme: light;
  background: #f7f9fa;
  color: #17202a;
}

body {
  min-height: 100vh;
  background: #f7f9fa;
}

input,
textarea,
select {
  font: inherit;
}
```

Write `src/app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Builder Ads",
  description: "Advertiser self-onboarding MVP"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

Write `src/app/page.tsx`:

```tsx
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-mist px-6 py-10">
      <section className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_420px]">
        <div className="flex min-h-[540px] flex-col justify-between rounded-lg bg-ink p-10 text-white">
          <div>
            <p className="text-sm uppercase tracking-widest text-gold">AI Builder Ads</p>
            <h1 className="mt-6 max-w-3xl text-5xl font-semibold leading-tight">
              Advertiser self-onboarding for real estate development services.
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-slate-200">
              Register, create targeted ad orders, complete payment, and send campaigns through admin review before they appear in property and development content.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link className="rounded-md bg-white px-5 py-3 text-center font-medium text-ink" href="/login">
              Advertiser login
            </Link>
            <Link className="rounded-md border border-white/40 px-5 py-3 text-center font-medium text-white" href="/admin">
              Admin console
            </Link>
          </div>
        </div>
        <div className="rounded-lg bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold">Demo path</h2>
          <ol className="mt-5 space-y-4 text-sm text-steel">
            {[
              "Advertiser signs in and completes company profile.",
              "Advertiser creates a city and service targeted ad order.",
              "Mock payment records a paid transaction.",
              "Order moves to pending review.",
              "Admin reviews, approves, and activates the campaign."
            ].map((item, index) => (
              <li className="flex gap-3" key={item}>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-moss text-xs font-semibold text-white">
                  {index + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
```

- [ ] **Step 4: Install dependencies**

Run: `npm install`

Expected: dependencies install and `package-lock.json` is created.

- [ ] **Step 5: Verify scaffold builds**

Run: `npm run build`

Expected: build completes or fails only because Supabase env vars are not introduced yet. If it fails for syntax or TypeScript errors, fix before continuing.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json next.config.ts tsconfig.json postcss.config.mjs tailwind.config.ts src/app/globals.css src/app/layout.tsx src/app/page.tsx
git commit -m "chore: scaffold next app"
```

## Task 2: Domain Types, Constants, And Lifecycle Tests

**Files:**
- Create: `src/lib/types.ts`
- Create: `src/lib/constants.ts`
- Create: `src/lib/status.ts`
- Create: `src/lib/matching.ts`
- Create: `tests/status.test.ts`
- Create: `tests/matching.test.ts`

- [ ] **Step 1: Write status tests**

Write `tests/status.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { canAdvertiserEditOrder, getOrderStatusAfterPaymentSuccess, isEligibleForAdServing } from "../src/lib/status";

describe("order lifecycle", () => {
  it("moves a paid order to pending review", () => {
    expect(getOrderStatusAfterPaymentSuccess("payment_processing")).toBe("pending_review");
  });

  it("only lets advertisers edit draft orders", () => {
    expect(canAdvertiserEditOrder("draft")).toBe(true);
    expect(canAdvertiserEditOrder("pending_review")).toBe(false);
    expect(canAdvertiserEditOrder("active")).toBe(false);
  });

  it("requires active order, paid payment, approved advertiser, and valid dates for serving", () => {
    expect(
      isEligibleForAdServing({
        orderStatus: "active",
        paymentStatus: "paid",
        advertiserVerificationStatus: "approved",
        startsAt: "2026-06-01T00:00:00.000Z",
        endsAt: "2026-06-30T23:59:59.000Z",
        now: "2026-06-03T12:00:00.000Z"
      })
    ).toBe(true);

    expect(
      isEligibleForAdServing({
        orderStatus: "paused",
        paymentStatus: "paid",
        advertiserVerificationStatus: "approved",
        startsAt: "2026-06-01T00:00:00.000Z",
        endsAt: "2026-06-30T23:59:59.000Z",
        now: "2026-06-03T12:00:00.000Z"
      })
    ).toBe(false);
  });
});
```

- [ ] **Step 2: Write matching tests**

Write `tests/matching.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { scoreAdCandidate } from "../src/lib/matching";

describe("ad matching score", () => {
  it("scores exact city, service, context, and project matches higher", () => {
    const exact = scoreAdCandidate({
      request: {
        country: "Canada",
        city: "Vancouver",
        serviceType: "Construction Build",
        contentContext: "Construction Cost",
        projectType: "Single Family"
      },
      ad: {
        targetCountry: "Canada",
        targetCity: "Vancouver",
        serviceType: "Construction Build",
        contentContexts: ["Construction Cost"],
        projectTypes: ["Single Family"],
        budgetPriority: 8,
        ctr: 0.05,
        leadRate: 0.02,
        exposurePenalty: 0
      }
    });

    const broad = scoreAdCandidate({
      request: {
        country: "Canada",
        city: "Vancouver",
        serviceType: "Construction Build",
        contentContext: "Construction Cost",
        projectType: "Single Family"
      },
      ad: {
        targetCountry: "Canada",
        targetCity: "Toronto",
        serviceType: "Mortgage Service",
        contentContexts: ["Loan"],
        projectTypes: ["Condo"],
        budgetPriority: 3,
        ctr: 0.01,
        leadRate: 0.01,
        exposurePenalty: 5
      }
    });

    expect(exact).toBeGreaterThan(broad);
    expect(exact).toBeGreaterThanOrEqual(120);
  });
});
```

- [ ] **Step 3: Run tests to verify failure**

Run: `npm test -- tests/status.test.ts tests/matching.test.ts`

Expected: FAIL because `src/lib/status.ts` and `src/lib/matching.ts` do not exist.

- [ ] **Step 4: Implement domain types**

Write `src/lib/types.ts`:

```ts
export type UserRole = "advertiser" | "admin";

export type AdvertiserVerificationStatus = "pending" | "approved" | "rejected";

export type OrderStatus =
  | "draft"
  | "unpaid"
  | "payment_processing"
  | "pending_review"
  | "active"
  | "paused"
  | "rejected"
  | "ended"
  | "cancelled"
  | "payment_failed"
  | "refunded";

export type PaymentStatus = "unpaid" | "processing" | "paid" | "failed" | "refunded";

export type Profile = {
  id: string;
  email: string;
  role: UserRole;
  display_name: string | null;
};

export type Advertiser = {
  id: string;
  owner_user_id: string;
  company_name: string;
  contact_name: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  service_type: string;
  company_intro: string;
  website_url: string | null;
  linkedin_url: string | null;
  social_url: string | null;
  logo_url: string | null;
  license_file_url: string | null;
  verification_status: AdvertiserVerificationStatus;
};

export type AdOrder = {
  id: string;
  advertiser_id: string;
  created_by: string;
  target_country: string;
  target_city: string;
  service_type: string;
  content_contexts: string[];
  project_types: string[];
  title: string;
  description: string;
  cta_label: string;
  target_url: string;
  creative_asset_url: string | null;
  duration_days: number;
  budget_amount: number;
  currency: string;
  status: OrderStatus;
  starts_at: string | null;
  ends_at: string | null;
};
```

- [ ] **Step 5: Implement constants**

Write `src/lib/constants.ts`:

```ts
export const serviceTypes = [
  "Architectural Design",
  "Construction Build",
  "Mortgage Service",
  "Private Lending",
  "Engineering Service",
  "Material Supply",
  "Legal / Conveyancing",
  "Insurance",
  "Other"
] as const;

export const contentContexts = [
  "Construction Cost",
  "Loan",
  "Architectural Design",
  "Land Development Analysis",
  "Project Feasibility"
] as const;

export const projectTypes = ["Single Family", "Townhouse", "Condo", "Mixed Use", "Land Assembly"] as const;

export const countries = ["Canada", "United States"] as const;

export const cities = ["Vancouver", "Toronto", "Seattle", "Los Angeles", "New York"] as const;

export const durationOptions = [
  { label: "7 days", value: 7 },
  { label: "30 days", value: 30 },
  { label: "90 days", value: 90 }
] as const;
```

- [ ] **Step 6: Implement lifecycle helpers**

Write `src/lib/status.ts`:

```ts
import type { AdvertiserVerificationStatus, OrderStatus, PaymentStatus } from "./types";

export function getOrderStatusAfterPaymentSuccess(status: OrderStatus): OrderStatus {
  if (status !== "payment_processing" && status !== "unpaid") {
    return status;
  }

  return "pending_review";
}

export function canAdvertiserEditOrder(status: OrderStatus): boolean {
  return status === "draft";
}

export function isEligibleForAdServing(input: {
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  advertiserVerificationStatus: AdvertiserVerificationStatus;
  startsAt: string | null;
  endsAt: string | null;
  now: string;
}): boolean {
  if (input.orderStatus !== "active") return false;
  if (input.paymentStatus !== "paid") return false;
  if (input.advertiserVerificationStatus !== "approved") return false;
  if (!input.startsAt || !input.endsAt) return false;

  const now = new Date(input.now).getTime();
  return now >= new Date(input.startsAt).getTime() && now <= new Date(input.endsAt).getTime();
}
```

- [ ] **Step 7: Implement matching helper**

Write `src/lib/matching.ts`:

```ts
export type MatchRequest = {
  country: string;
  city: string;
  serviceType: string;
  contentContext: string;
  projectType: string;
};

export type AdCandidate = {
  targetCountry: string;
  targetCity: string;
  serviceType: string;
  contentContexts: string[];
  projectTypes: string[];
  budgetPriority: number;
  ctr: number;
  leadRate: number;
  exposurePenalty: number;
};

export function scoreAdCandidate(input: { request: MatchRequest; ad: AdCandidate }): number {
  const { request, ad } = input;
  let score = 0;

  if (ad.targetCountry === request.country) score += 20;
  if (ad.targetCity === request.city) score += 30;
  if (ad.serviceType === request.serviceType) score += 25;
  if (ad.contentContexts.includes(request.contentContext)) score += 25;
  if (ad.projectTypes.includes(request.projectType)) score += 10;

  score += Math.min(Math.max(ad.budgetPriority, 0), 10) * 2;
  score += Math.min(ad.ctr * 200, 10);
  score += Math.min(ad.leadRate * 250, 10);
  score -= Math.max(ad.exposurePenalty, 0);

  return Math.round(score);
}
```

- [ ] **Step 8: Run tests**

Run: `npm test -- tests/status.test.ts tests/matching.test.ts`

Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add src/lib/types.ts src/lib/constants.ts src/lib/status.ts src/lib/matching.ts tests/status.test.ts tests/matching.test.ts
git commit -m "feat: add ad lifecycle and matching logic"
```

## Task 3: Supabase Schema, RLS, And Seed Guidance

**Files:**
- Create: `supabase/schema.sql`
- Create: `supabase/seed.sql`
- Modify: `README.md`

- [ ] **Step 1: Create schema and policies**

Write `supabase/schema.sql` with tables, status checks, trigger helpers, and RLS:

```sql
create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null check (role in ('advertiser', 'admin')) default 'advertiser',
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.advertisers (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references public.profiles(id) on delete cascade,
  company_name text not null,
  contact_name text not null,
  email text not null,
  phone text not null,
  country text not null,
  city text not null,
  service_type text not null,
  company_intro text not null,
  website_url text,
  linkedin_url text,
  social_url text,
  logo_url text,
  license_file_url text,
  verification_status text not null check (verification_status in ('pending', 'approved', 'rejected')) default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(owner_user_id)
);

create table if not exists public.ad_orders (
  id uuid primary key default gen_random_uuid(),
  advertiser_id uuid not null references public.advertisers(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  target_country text not null,
  target_city text not null,
  service_type text not null,
  content_contexts text[] not null default '{}',
  project_types text[] not null default '{}',
  title text not null,
  description text not null,
  cta_label text not null,
  target_url text not null,
  creative_asset_url text,
  duration_days integer not null check (duration_days in (7, 30, 90)),
  budget_amount numeric not null check (budget_amount >= 0),
  currency text not null default 'CAD',
  invoice_name text not null,
  invoice_email text not null,
  invoice_address text not null,
  status text not null check (status in ('draft', 'unpaid', 'payment_processing', 'pending_review', 'active', 'paused', 'rejected', 'ended', 'cancelled', 'payment_failed', 'refunded')) default 'draft',
  review_reason text,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.ad_orders(id) on delete cascade,
  advertiser_id uuid not null references public.advertisers(id) on delete cascade,
  amount numeric not null,
  currency text not null default 'CAD',
  status text not null check (status in ('unpaid', 'processing', 'paid', 'failed', 'refunded')) default 'unpaid',
  provider text not null default 'mock',
  stripe_checkout_session_id text,
  stripe_payment_intent_id text,
  stripe_customer_id text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ad_metrics (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.ad_orders(id) on delete cascade,
  date date not null,
  impressions integer not null default 0,
  clicks integer not null default 0,
  leads integer not null default 0,
  spend_amount numeric not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.ad_orders(id) on delete cascade,
  admin_user_id uuid not null references public.profiles(id) on delete cascade,
  action text not null check (action in ('approved', 'rejected', 'paused', 'status_changed')),
  from_status text not null,
  to_status text not null,
  reason text,
  created_at timestamptz not null default now()
);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch_updated_at before update on public.profiles for each row execute function public.touch_updated_at();
create trigger advertisers_touch_updated_at before update on public.advertisers for each row execute function public.touch_updated_at();
create trigger ad_orders_touch_updated_at before update on public.ad_orders for each row execute function public.touch_updated_at();
create trigger payments_touch_updated_at before update on public.payments for each row execute function public.touch_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.advertisers enable row level security;
alter table public.ad_orders enable row level security;
alter table public.payments enable row level security;
alter table public.ad_metrics enable row level security;
alter table public.admin_reviews enable row level security;

create policy "profiles read own or admin" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles update own or admin" on public.profiles for update using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());
create policy "profiles insert own" on public.profiles for insert with check (id = auth.uid());

create policy "advertisers read own or admin" on public.advertisers for select using (owner_user_id = auth.uid() or public.is_admin());
create policy "advertisers insert own" on public.advertisers for insert with check (owner_user_id = auth.uid());
create policy "advertisers update own or admin" on public.advertisers for update using (owner_user_id = auth.uid() or public.is_admin()) with check (owner_user_id = auth.uid() or public.is_admin());

create policy "orders read own or admin" on public.ad_orders for select using (created_by = auth.uid() or public.is_admin());
create policy "orders insert own" on public.ad_orders for insert with check (created_by = auth.uid());
create policy "orders update own drafts or admin" on public.ad_orders for update using (created_by = auth.uid() or public.is_admin()) with check (created_by = auth.uid() or public.is_admin());

create policy "payments read own or admin" on public.payments for select using (
  public.is_admin() or exists (
    select 1 from public.ad_orders where ad_orders.id = payments.order_id and ad_orders.created_by = auth.uid()
  )
);
create policy "payments insert own or admin" on public.payments for insert with check (
  public.is_admin() or exists (
    select 1 from public.ad_orders where ad_orders.id = payments.order_id and ad_orders.created_by = auth.uid()
  )
);
create policy "payments update own or admin" on public.payments for update using (
  public.is_admin() or exists (
    select 1 from public.ad_orders where ad_orders.id = payments.order_id and ad_orders.created_by = auth.uid()
  )
) with check (
  public.is_admin() or exists (
    select 1 from public.ad_orders where ad_orders.id = payments.order_id and ad_orders.created_by = auth.uid()
  )
);

create policy "metrics read own or admin" on public.ad_metrics for select using (
  public.is_admin() or exists (
    select 1 from public.ad_orders where ad_orders.id = ad_metrics.order_id and ad_orders.created_by = auth.uid()
  )
);
create policy "metrics insert admin" on public.ad_metrics for insert with check (public.is_admin());

create policy "reviews read own order or admin" on public.admin_reviews for select using (
  public.is_admin() or exists (
    select 1 from public.ad_orders where ad_orders.id = admin_reviews.order_id and ad_orders.created_by = auth.uid()
  )
);
create policy "reviews insert admin" on public.admin_reviews for insert with check (public.is_admin());
```

- [ ] **Step 2: Create seed notes**

Write `supabase/seed.sql`:

```sql
-- Create advertiser@example.com and admin@example.com in Supabase Auth first.
-- Then run the statements below after replacing the two UUID marker values
-- with the IDs from Authentication > Users.

-- insert into public.profiles (id, email, role, display_name)
-- values
--   ('ADVERTISER_AUTH_USER_ID', 'advertiser@example.com', 'advertiser', 'Demo Advertiser'),
--   ('ADMIN_AUTH_USER_ID', 'admin@example.com', 'admin', 'Demo Admin')
-- on conflict (id) do update set role = excluded.role, display_name = excluded.display_name;

-- insert into public.advertisers (
--   owner_user_id, company_name, contact_name, email, phone, country, city,
--   service_type, company_intro, website_url, linkedin_url, social_url,
--   logo_url, verification_status
-- )
-- values (
--   'ADVERTISER_AUTH_USER_ID',
--   'North Shore Builders',
--   'Alex Chen',
--   'advertiser@example.com',
--   '+1 604 555 0199',
--   'Canada',
--   'Vancouver',
--   'Construction Build',
--   'Local residential builder focused on cost-controlled infill and custom homes.',
--   'https://example.com',
--   'https://linkedin.com/company/example',
--   'https://instagram.com/example',
--   'https://placehold.co/240x120?text=NSB',
--   'approved'
-- )
-- on conflict (owner_user_id) do nothing;
```

- [ ] **Step 3: Create README setup section**

Write `README.md`:

```md
# AI Builder Advertiser Self-Onboarding MVP

## Setup

1. Create a new Supabase Cloud project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. Create two Auth users:
   - `advertiser@example.com` / `password123`
   - `admin@example.com` / `password123`
4. Copy both Auth user IDs into `supabase/seed.sql`, uncomment the seed statements, and run them.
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

## Demo Script

1. Log in as `advertiser@example.com`.
2. Edit company profile.
3. Create a Vancouver construction ad order.
4. Complete mock payment.
5. Confirm the order is pending review.
6. Log in as `admin@example.com`.
7. Approve the order.
8. Return to advertiser dashboard and confirm active status and metrics.
```

- [ ] **Step 4: Commit**

```bash
git add supabase/schema.sql supabase/seed.sql README.md
git commit -m "feat: add supabase schema and setup docs"
```

## Task 4: Supabase Clients, Auth Helpers, And Auth Pages

**Files:**
- Create: `src/lib/supabase/browser.ts`
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/auth.ts`
- Create: `src/app/actions/auth.ts`
- Create: `src/app/login/page.tsx`
- Create: `src/app/register/page.tsx`

- [ ] **Step 1: Add Supabase browser client**

Write `src/lib/supabase/browser.ts`:

```ts
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

- [ ] **Step 2: Add Supabase server client**

Write `src/lib/supabase/server.ts`:

```ts
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        }
      }
    }
  );
}
```

- [ ] **Step 3: Add auth helpers**

Write `src/lib/auth.ts`:

```ts
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import type { Profile } from "./types";

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  return data as Profile | null;
}

export async function requireProfile(): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  return profile;
}

export async function requireAdmin(): Promise<Profile> {
  const profile = await requireProfile();
  if (profile.role !== "admin") redirect("/dashboard");
  return profile;
}
```

- [ ] **Step 4: Add auth actions**

Write `src/app/actions/auth.ts`:

```ts
"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signInAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect(`/login?error=${encodeURIComponent(error.message)}`);

  const { data } = await supabase.from("profiles").select("role").eq("email", email).single();
  redirect(data?.role === "admin" ? "/admin" : "/dashboard");
}

export async function signUpAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const displayName = String(formData.get("displayName") ?? "");
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error || !data.user) redirect(`/register?error=${encodeURIComponent(error?.message ?? "Registration failed")}`);

  await supabase.from("profiles").insert({
    id: data.user.id,
    email,
    role: "advertiser",
    display_name: displayName
  });

  redirect("/profile");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
```

- [ ] **Step 5: Add login page**

Write `src/app/login/page.tsx`:

```tsx
import Link from "next/link";
import { signInAction } from "@/app/actions/auth";

export default function LoginPage({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-mist px-6">
      <form action={signInAction} className="w-full max-w-md rounded-lg bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-ink">Sign in</h1>
        {searchParams.error ? <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{searchParams.error}</p> : null}
        <label className="mt-6 block text-sm font-medium text-steel">Email</label>
        <input className="mt-2 w-full rounded-md border px-3 py-2" name="email" type="email" defaultValue="advertiser@example.com" required />
        <label className="mt-4 block text-sm font-medium text-steel">Password</label>
        <input className="mt-2 w-full rounded-md border px-3 py-2" name="password" type="password" defaultValue="password123" required />
        <button className="mt-6 w-full rounded-md bg-moss px-4 py-2 font-medium text-white" type="submit">Sign in</button>
        <p className="mt-4 text-sm text-steel">
          New advertiser? <Link className="font-medium text-moss" href="/register">Create account</Link>
        </p>
      </form>
    </main>
  );
}
```

- [ ] **Step 6: Add register page**

Write `src/app/register/page.tsx`:

```tsx
import Link from "next/link";
import { signUpAction } from "@/app/actions/auth";

export default function RegisterPage({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-mist px-6 py-10">
      <form action={signUpAction} className="w-full max-w-md rounded-lg bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold text-ink">Create advertiser account</h1>
        {searchParams.error ? <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{searchParams.error}</p> : null}
        <label className="mt-6 block text-sm font-medium text-steel">Contact name</label>
        <input className="mt-2 w-full rounded-md border px-3 py-2" name="displayName" required />
        <label className="mt-4 block text-sm font-medium text-steel">Email</label>
        <input className="mt-2 w-full rounded-md border px-3 py-2" name="email" type="email" required />
        <label className="mt-4 block text-sm font-medium text-steel">Password</label>
        <input className="mt-2 w-full rounded-md border px-3 py-2" name="password" type="password" minLength={8} required />
        <button className="mt-6 w-full rounded-md bg-moss px-4 py-2 font-medium text-white" type="submit">Create account</button>
        <p className="mt-4 text-sm text-steel">
          Already registered? <Link className="font-medium text-moss" href="/login">Sign in</Link>
        </p>
      </form>
    </main>
  );
}
```

- [ ] **Step 7: Commit**

```bash
git add src/lib/supabase/browser.ts src/lib/supabase/server.ts src/lib/auth.ts src/app/actions/auth.ts src/app/login/page.tsx src/app/register/page.tsx
git commit -m "feat: add supabase auth flow"
```

## Task 5: Shared UI Components

**Files:**
- Create: `src/components/app-shell.tsx`
- Create: `src/components/status-badge.tsx`
- Create: `src/components/ad-preview.tsx`
- Create: `src/components/metric-card.tsx`

- [ ] **Step 1: Add app shell**

Write `src/components/app-shell.tsx`:

```tsx
import Link from "next/link";
import { signOutAction } from "@/app/actions/auth";
import type { Profile } from "@/lib/types";

export function AppShell({ profile, children }: { profile: Profile; children: React.ReactNode }) {
  const isAdmin = profile.role === "admin";

  return (
    <div className="min-h-screen bg-mist">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link className="font-semibold text-ink" href={isAdmin ? "/admin" : "/dashboard"}>AI Builder Ads</Link>
          <nav className="flex items-center gap-4 text-sm text-steel">
            {isAdmin ? (
              <>
                <Link href="/admin/advertisers">Advertisers</Link>
                <Link href="/admin/orders">Orders</Link>
              </>
            ) : (
              <>
                <Link href="/dashboard">Dashboard</Link>
                <Link href="/profile">Profile</Link>
                <Link href="/orders">Orders</Link>
                <Link href="/orders/new">New order</Link>
              </>
            )}
            <form action={signOutAction}>
              <button className="rounded-md border px-3 py-1.5" type="submit">Sign out</button>
            </form>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}
```

- [ ] **Step 2: Add status badge**

Write `src/components/status-badge.tsx`:

```tsx
const styles: Record<string, string> = {
  draft: "bg-slate-100 text-slate-700",
  unpaid: "bg-amber-100 text-amber-800",
  payment_processing: "bg-blue-100 text-blue-800",
  pending_review: "bg-gold/20 text-amber-900",
  active: "bg-green-100 text-green-800",
  paused: "bg-slate-200 text-slate-800",
  rejected: "bg-red-100 text-red-800",
  ended: "bg-slate-100 text-slate-600",
  cancelled: "bg-slate-100 text-slate-600",
  payment_failed: "bg-red-100 text-red-800",
  refunded: "bg-purple-100 text-purple-800",
  paid: "bg-green-100 text-green-800",
  processing: "bg-blue-100 text-blue-800",
  failed: "bg-red-100 text-red-800"
};

export function StatusBadge({ value }: { value: string }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${styles[value] ?? "bg-slate-100 text-slate-700"}`}>
      {value.replaceAll("_", " ")}
    </span>
  );
}
```

- [ ] **Step 3: Add ad preview and metric card**

Write `src/components/ad-preview.tsx`:

```tsx
export function AdPreview(props: {
  title: string;
  description: string;
  ctaLabel: string;
  targetUrl: string;
  creativeAssetUrl?: string | null;
}) {
  return (
    <article className="rounded-lg border bg-white p-4">
      <div className="flex gap-4">
        <div className="flex h-20 w-28 shrink-0 items-center justify-center rounded-md bg-mist text-xs text-steel">
          {props.creativeAssetUrl ? "Creative" : "Logo"}
        </div>
        <div>
          <h3 className="font-semibold text-ink">{props.title}</h3>
          <p className="mt-1 text-sm text-steel">{props.description}</p>
          <a className="mt-3 inline-flex rounded-md bg-moss px-3 py-1.5 text-sm font-medium text-white" href={props.targetUrl}>
            {props.ctaLabel}
          </a>
        </div>
      </div>
    </article>
  );
}
```

Write `src/components/metric-card.tsx`:

```tsx
export function MetricCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg bg-white p-5 shadow-sm">
      <p className="text-sm text-steel">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-ink">{value}</p>
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add src/components/app-shell.tsx src/components/status-badge.tsx src/components/ad-preview.tsx src/components/metric-card.tsx
git commit -m "feat: add shared dashboard components"
```

## Task 6: Advertiser Data Helpers And Profile Page

**Files:**
- Create: `src/lib/data/advertisers.ts`
- Create: `src/app/actions/advertisers.ts`
- Create: `src/app/profile/page.tsx`

- [ ] **Step 1: Add advertiser data helpers**

Write `src/lib/data/advertisers.ts`:

```ts
import { createClient } from "@/lib/supabase/server";
import type { Advertiser } from "@/lib/types";

export async function getMyAdvertiser(userId: string): Promise<Advertiser | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("advertisers").select("*").eq("owner_user_id", userId).maybeSingle();
  return data as Advertiser | null;
}

export async function upsertMyAdvertiser(userId: string, formData: FormData) {
  const supabase = await createClient();
  const payload = {
    owner_user_id: userId,
    company_name: String(formData.get("company_name") ?? ""),
    contact_name: String(formData.get("contact_name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    country: String(formData.get("country") ?? ""),
    city: String(formData.get("city") ?? ""),
    service_type: String(formData.get("service_type") ?? ""),
    company_intro: String(formData.get("company_intro") ?? ""),
    website_url: String(formData.get("website_url") ?? ""),
    linkedin_url: String(formData.get("linkedin_url") ?? ""),
    social_url: String(formData.get("social_url") ?? ""),
    logo_url: String(formData.get("logo_url") ?? ""),
    license_file_url: String(formData.get("license_file_url") ?? ""),
    verification_status: "approved"
  };

  await supabase.from("advertisers").upsert(payload, { onConflict: "owner_user_id" });
}
```

- [ ] **Step 2: Add profile action**

Write `src/app/actions/advertisers.ts`:

```ts
"use server";

import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { upsertMyAdvertiser } from "@/lib/data/advertisers";

export async function saveAdvertiserProfileAction(formData: FormData) {
  const profile = await requireProfile();
  await upsertMyAdvertiser(profile.id, formData);
  redirect("/dashboard");
}
```

- [ ] **Step 3: Add profile page**

Write `src/app/profile/page.tsx`:

```tsx
import { saveAdvertiserProfileAction } from "@/app/actions/advertisers";
import { AppShell } from "@/components/app-shell";
import { requireProfile } from "@/lib/auth";
import { serviceTypes, countries, cities } from "@/lib/constants";
import { getMyAdvertiser } from "@/lib/data/advertisers";

export default async function ProfilePage() {
  const profile = await requireProfile();
  const advertiser = await getMyAdvertiser(profile.id);

  return (
    <AppShell profile={profile}>
      <form action={saveAdvertiserProfileAction} className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg bg-white p-6 shadow-sm lg:col-span-2">
          <h1 className="text-2xl font-semibold text-ink">Company profile</h1>
          <p className="mt-2 text-sm text-steel">This profile is used by admins during ad review and by the matching system during ad serving.</p>
        </section>
        {[
          ["company_name", "Company name"],
          ["contact_name", "Contact name"],
          ["email", "Email"],
          ["phone", "Phone"],
          ["website_url", "Website"],
          ["linkedin_url", "LinkedIn"],
          ["social_url", "Social link"],
          ["logo_url", "Logo URL"],
          ["license_file_url", "License or qualification URL"]
        ].map(([name, label]) => (
          <label className="block rounded-lg bg-white p-5 shadow-sm" key={name}>
            <span className="text-sm font-medium text-steel">{label}</span>
            <input className="mt-2 w-full rounded-md border px-3 py-2" name={name} defaultValue={(advertiser as never)?.[name] ?? ""} />
          </label>
        ))}
        <label className="block rounded-lg bg-white p-5 shadow-sm">
          <span className="text-sm font-medium text-steel">Country</span>
          <select className="mt-2 w-full rounded-md border px-3 py-2" name="country" defaultValue={advertiser?.country ?? "Canada"}>
            {countries.map((country) => <option key={country}>{country}</option>)}
          </select>
        </label>
        <label className="block rounded-lg bg-white p-5 shadow-sm">
          <span className="text-sm font-medium text-steel">City</span>
          <select className="mt-2 w-full rounded-md border px-3 py-2" name="city" defaultValue={advertiser?.city ?? "Vancouver"}>
            {cities.map((city) => <option key={city}>{city}</option>)}
          </select>
        </label>
        <label className="block rounded-lg bg-white p-5 shadow-sm">
          <span className="text-sm font-medium text-steel">Service type</span>
          <select className="mt-2 w-full rounded-md border px-3 py-2" name="service_type" defaultValue={advertiser?.service_type ?? "Construction Build"}>
            {serviceTypes.map((type) => <option key={type}>{type}</option>)}
          </select>
        </label>
        <label className="block rounded-lg bg-white p-5 shadow-sm lg:col-span-2">
          <span className="text-sm font-medium text-steel">Company introduction</span>
          <textarea className="mt-2 min-h-32 w-full rounded-md border px-3 py-2" name="company_intro" defaultValue={advertiser?.company_intro ?? ""} />
        </label>
        <button className="rounded-md bg-moss px-5 py-3 font-medium text-white lg:col-span-2" type="submit">Save profile</button>
      </form>
    </AppShell>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add src/lib/data/advertisers.ts src/app/actions/advertisers.ts src/app/profile/page.tsx
git commit -m "feat: add advertiser profile management"
```

## Task 7: Orders, Payments, And Advertiser Dashboard

**Files:**
- Create: `src/lib/data/orders.ts`
- Create: `src/lib/data/payments.ts`
- Create: `src/app/actions/orders.ts`
- Create: `src/app/actions/payments.ts`
- Create: `src/app/dashboard/page.tsx`
- Create: `src/app/orders/page.tsx`
- Create: `src/app/orders/new/page.tsx`
- Create: `src/app/orders/[id]/page.tsx`
- Create: `src/app/orders/[id]/payment/page.tsx`

- [ ] **Step 1: Add order and payment helpers**

Write `src/lib/data/orders.ts`:

```ts
import { createClient } from "@/lib/supabase/server";
import type { AdOrder } from "@/lib/types";

export async function listMyOrders(userId: string): Promise<AdOrder[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("ad_orders").select("*").eq("created_by", userId).order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as AdOrder[];
}

export async function getMyOrder(userId: string, orderId: string): Promise<AdOrder | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("ad_orders").select("*").eq("id", orderId).eq("created_by", userId).maybeSingle();
  if (error) throw new Error(error.message);
  return data as AdOrder | null;
}

export async function createOrder(userId: string, advertiserId: string, formData: FormData): Promise<string> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("ad_orders")
    .insert({
      advertiser_id: advertiserId,
      created_by: userId,
      target_country: String(formData.get("target_country") ?? "Canada"),
      target_city: String(formData.get("target_city") ?? "Vancouver"),
      service_type: String(formData.get("service_type") ?? "Construction Build"),
      content_contexts: formData.getAll("content_contexts").map(String),
      project_types: formData.getAll("project_types").map(String),
      title: String(formData.get("title") ?? ""),
      description: String(formData.get("description") ?? ""),
      cta_label: String(formData.get("cta_label") ?? "Learn more"),
      target_url: String(formData.get("target_url") ?? ""),
      creative_asset_url: String(formData.get("creative_asset_url") ?? ""),
      duration_days: Number(formData.get("duration_days") ?? 30),
      budget_amount: Number(formData.get("budget_amount") ?? 0),
      currency: String(formData.get("currency") ?? "CAD"),
      invoice_name: String(formData.get("invoice_name") ?? ""),
      invoice_email: String(formData.get("invoice_email") ?? ""),
      invoice_address: String(formData.get("invoice_address") ?? ""),
      status: "unpaid"
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return data.id as string;
}

export async function duplicateOrder(userId: string, orderId: string): Promise<string> {
  const existing = await getMyOrder(userId, orderId);
  if (!existing) throw new Error("Order not found");
  const supabase = await createClient();
  const { id, status, starts_at, ends_at, ...copyable } = existing;
  const { data, error } = await supabase
    .from("ad_orders")
    .insert({ ...copyable, status: "draft", starts_at: null, ends_at: null, title: `${existing.title} Copy` })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return data.id as string;
}

export async function cancelUnpaidOrder(userId: string, orderId: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.from("ad_orders").update({ status: "cancelled" }).eq("id", orderId).eq("created_by", userId).eq("status", "unpaid");
  if (error) throw new Error(error.message);
}

export async function getOrderMetrics(orderId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("ad_metrics").select("*").eq("order_id", orderId);
  if (error) throw new Error(error.message);
  const rows = data ?? [];
  return {
    impressions: rows.reduce((sum, row) => sum + Number(row.impressions), 0),
    clicks: rows.reduce((sum, row) => sum + Number(row.clicks), 0),
    leads: rows.reduce((sum, row) => sum + Number(row.leads), 0)
  };
}
```

Write `src/lib/data/payments.ts`:

```ts
import { createClient } from "@/lib/supabase/server";

export async function getPaymentForOrder(orderId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("payments").select("*").eq("order_id", orderId).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function completeMockPayment(userId: string, orderId: string): Promise<void> {
  const supabase = await createClient();
  const { data: order, error: orderError } = await supabase
    .from("ad_orders")
    .select("id, advertiser_id, budget_amount, currency")
    .eq("id", orderId)
    .eq("created_by", userId)
    .single();
  if (orderError) throw new Error(orderError.message);

  const { error: paymentError } = await supabase.from("payments").insert({
    order_id: order.id,
    advertiser_id: order.advertiser_id,
    amount: order.budget_amount,
    currency: order.currency,
    status: "paid",
    provider: "mock",
    paid_at: new Date().toISOString()
  });
  if (paymentError) throw new Error(paymentError.message);

  const { error: updateError } = await supabase.from("ad_orders").update({ status: "pending_review" }).eq("id", orderId).eq("created_by", userId);
  if (updateError) throw new Error(updateError.message);
}
```

- [ ] **Step 2: Add advertiser order actions**

Write `src/app/actions/orders.ts` with Server Actions:

```ts
"use server";

import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { getMyAdvertiser } from "@/lib/data/advertisers";
import { cancelUnpaidOrder, createOrder, duplicateOrder } from "@/lib/data/orders";

export async function createOrderAction(formData: FormData) {
  const profile = await requireProfile();
  const advertiser = await getMyAdvertiser(profile.id);
  if (!advertiser) redirect("/profile");
  const orderId = await createOrder(profile.id, advertiser.id, formData);
  redirect(`/orders/${orderId}/payment`);
}

export async function cancelOrderAction(formData: FormData) {
  const profile = await requireProfile();
  await cancelUnpaidOrder(profile.id, String(formData.get("order_id") ?? ""));
  redirect("/orders");
}

export async function duplicateOrderAction(formData: FormData) {
  const profile = await requireProfile();
  const newOrderId = await duplicateOrder(profile.id, String(formData.get("order_id") ?? ""));
  redirect(`/orders/${newOrderId}`);
}
```

Write `src/app/actions/payments.ts`:

```ts
"use server";

import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { completeMockPayment } from "@/lib/data/payments";

export async function completeMockPaymentAction(formData: FormData) {
  const profile = await requireProfile();
  const orderId = String(formData.get("order_id") ?? "");
  await completeMockPayment(profile.id, orderId);
  redirect(`/orders/${orderId}`);
}
```

- [ ] **Step 3: Add advertiser pages**

Implement:

- `src/app/dashboard/page.tsx` with `MetricCard`, recent orders, profile summary, and create order CTA.
- `src/app/orders/page.tsx` with current user's orders and status badges.
- `src/app/orders/new/page.tsx` with all required order fields.
- `src/app/orders/[id]/page.tsx` with ad preview, status timeline, payment status, metrics, cancel/duplicate actions.
- `src/app/orders/[id]/payment/page.tsx` with mock payment summary and pay button.

Use `contentContexts`, `serviceTypes`, `projectTypes`, `countries`, `cities`, and `durationOptions` from `src/lib/constants.ts`.

- [ ] **Step 4: Run build**

Run: `npm run build`

Expected: PASS with no TypeScript errors.

- [ ] **Step 5: Commit**

```bash
git add src/lib/data/orders.ts src/lib/data/payments.ts src/app/actions/orders.ts src/app/actions/payments.ts src/app/dashboard/page.tsx src/app/orders
git commit -m "feat: add advertiser order and payment flow"
```

## Task 8: Admin Review Console

**Files:**
- Create: `src/lib/data/admin.ts`
- Create: `src/app/actions/admin.ts`
- Create: `src/app/admin/page.tsx`
- Create: `src/app/admin/advertisers/page.tsx`
- Create: `src/app/admin/orders/page.tsx`
- Create: `src/app/admin/orders/[id]/page.tsx`

- [ ] **Step 1: Add admin data helpers**

Write `src/lib/data/admin.ts`:

```ts
import { createClient } from "@/lib/supabase/server";
import type { OrderStatus } from "@/lib/types";

export async function listAllAdvertisers() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("advertisers").select("*").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function listAllOrders() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("ad_orders").select("*, advertisers(company_name, city, country)").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function getAdminOrder(orderId: string) {
  const supabase = await createClient();
  const { data: order, error } = await supabase.from("ad_orders").select("*, advertisers(*)").eq("id", orderId).single();
  if (error) throw new Error(error.message);
  const { data: payments } = await supabase.from("payments").select("*").eq("order_id", orderId).order("created_at", { ascending: false });
  const { data: metrics } = await supabase.from("ad_metrics").select("*").eq("order_id", orderId);
  const { data: reviews } = await supabase.from("admin_reviews").select("*").eq("order_id", orderId).order("created_at", { ascending: false });
  return { order, payments: payments ?? [], metrics: metrics ?? [], reviews: reviews ?? [] };
}

export async function reviewOrder(adminUserId: string, orderId: string, toStatus: OrderStatus, action: "approved" | "rejected" | "paused" | "status_changed", reason?: string) {
  const supabase = await createClient();
  const { data: current, error: readError } = await supabase.from("ad_orders").select("status, duration_days").eq("id", orderId).single();
  if (readError) throw new Error(readError.message);

  const startsAt = toStatus === "active" ? new Date() : null;
  const endsAt = startsAt ? new Date(startsAt.getTime() + Number(current.duration_days) * 24 * 60 * 60 * 1000) : null;
  const updatePayload = {
    status: toStatus,
    review_reason: reason ?? null,
    starts_at: startsAt?.toISOString() ?? undefined,
    ends_at: endsAt?.toISOString() ?? undefined
  };

  const { error: updateError } = await supabase.from("ad_orders").update(updatePayload).eq("id", orderId);
  if (updateError) throw new Error(updateError.message);

  const { error: reviewError } = await supabase.from("admin_reviews").insert({
    order_id: orderId,
    admin_user_id: adminUserId,
    action,
    from_status: current.status,
    to_status: toStatus,
    reason: reason ?? null
  });
  if (reviewError) throw new Error(reviewError.message);
}
```

- [ ] **Step 2: Add admin actions**

Write `src/app/actions/admin.ts`:

```ts
"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { reviewOrder } from "@/lib/data/admin";
import type { OrderStatus } from "@/lib/types";

export async function approveOrderAction(formData: FormData) {
  const profile = await requireAdmin();
  const orderId = String(formData.get("order_id") ?? "");
  await reviewOrder(profile.id, orderId, "active", "approved");
  redirect(`/admin/orders/${orderId}`);
}

export async function rejectOrderAction(formData: FormData) {
  const profile = await requireAdmin();
  const orderId = String(formData.get("order_id") ?? "");
  const reason = String(formData.get("reason") ?? "");
  if (!reason.trim()) throw new Error("Rejection reason is required");
  await reviewOrder(profile.id, orderId, "rejected", "rejected", reason);
  redirect(`/admin/orders/${orderId}`);
}

export async function pauseOrderAction(formData: FormData) {
  const profile = await requireAdmin();
  const orderId = String(formData.get("order_id") ?? "");
  await reviewOrder(profile.id, orderId, "paused", "paused", "Paused by admin");
  redirect(`/admin/orders/${orderId}`);
}

export async function updateOrderStatusAction(formData: FormData) {
  const profile = await requireAdmin();
  const orderId = String(formData.get("order_id") ?? "");
  const status = String(formData.get("status") ?? "pending_review") as OrderStatus;
  await reviewOrder(profile.id, orderId, status, "status_changed", "Manual status update");
  redirect(`/admin/orders/${orderId}`);
}
```

- [ ] **Step 3: Add admin pages**

Implement:

- `src/app/admin/page.tsx` with counts for pending review, active, rejected, paused.
- `src/app/admin/advertisers/page.tsx` with all advertisers.
- `src/app/admin/orders/page.tsx` with filters and status badges.
- `src/app/admin/orders/[id]/page.tsx` with ad preview, advertiser profile, payment status, review forms, and review history.

- [ ] **Step 4: Run build**

Run: `npm run build`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/data/admin.ts src/app/actions/admin.ts src/app/admin
git commit -m "feat: add admin review console"
```

## Task 9: Delivery Documents

**Files:**
- Create: `docs/product-overview.md`
- Create: `docs/database-structure.md`
- Create: `docs/user-flows.md`
- Create: `docs/next-stage.md`
- Modify: `README.md`

- [ ] **Step 1: Write product overview**

Create `docs/product-overview.md` explaining:

```md
# Product Overview

This MVP lets real estate development service advertisers self-onboard, create targeted ad orders, complete payment, and submit ads for platform review.

The business workflow is:

Advertiser registration -> company profile -> ad order -> mock payment -> admin review -> active campaign -> performance metrics.

The MVP focuses on the commercial advertising lifecycle and prepares the system for future intelligent ad matching inside an App/Web experience.
```

- [ ] **Step 2: Write database structure**

Create `docs/database-structure.md` summarizing all tables from `supabase/schema.sql`, role permissions, and status transitions.

- [ ] **Step 3: Write user flows**

Create `docs/user-flows.md`:

```md
# User Flows

## Advertiser

Register -> Sign in -> Complete profile -> Create order -> Pay -> Pending review -> Active campaign -> View metrics.

## Admin

Sign in -> Review queue -> Open order -> Approve or reject -> Audit record saved -> Advertiser sees updated status.

## Matching

Page context -> Eligible ads -> Country/city/service/context/project matching -> Score -> Rank -> Return ad placements.
```

- [ ] **Step 4: Write next-stage recommendations**

Create `docs/next-stage.md` with Stripe test mode, webhook confirmation, invoices, emails, creative moderation, AI copy generation, AI compliance checks, package tiers, budget pacing, scheduling, and ad placement API.

- [ ] **Step 5: Update README links**

Add links in `README.md` to all delivery docs and the design spec.

- [ ] **Step 6: Commit**

```bash
git add docs/product-overview.md docs/database-structure.md docs/user-flows.md docs/next-stage.md README.md
git commit -m "docs: add MVP delivery documentation"
```

## Task 10: Verification And Demo Readiness

**Files:**
- Modify any file needed to fix verification failures.

- [ ] **Step 1: Run unit tests**

Run: `npm test`

Expected: PASS.

- [ ] **Step 2: Run production build**

Run: `npm run build`

Expected: PASS.

- [ ] **Step 3: Start dev server**

Run: `npm run dev`

Expected: local dev server starts, usually at `http://localhost:3000`.

- [ ] **Step 4: Browser verification**

Open the app in the in-app browser and verify:

- `/` loads.
- `/login` loads.
- Advertiser login works after Supabase setup.
- Advertiser dashboard loads.
- Profile save works.
- Order creation redirects to payment.
- Mock payment moves order to pending review.
- Admin login reaches `/admin`.
- Admin approval moves order to active.

- [ ] **Step 5: Final commit for fixes**

If verification required fixes:

```bash
git add .
git commit -m "fix: prepare advertiser onboarding demo"
```

## Self-Review

- Spec coverage: This plan covers registration/login, dashboard, profile, order creation, mock payment, order management, admin review, data structure, RLS, matching logic, delivery docs, and demo verification.
- Scope control: Stripe, invoice PDFs, email notifications, AI copy generation, AI compliance review, package bidding, and real ad placement APIs are deferred to next-stage docs.
- Type consistency: Status values match the design spec and the planned Supabase schema.
- The plan has no deferred implementation markers. The page tasks define exact files, data dependencies, and required UI behavior; helper and action tasks include concrete code blocks.
