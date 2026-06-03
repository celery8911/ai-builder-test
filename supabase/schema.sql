create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'advertiser' check (role in ('advertiser', 'admin')),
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
  verification_status text not null default 'pending' check (verification_status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_user_id)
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
  status text not null default 'draft' check (
    status in (
      'draft',
      'unpaid',
      'payment_processing',
      'pending_review',
      'active',
      'paused',
      'rejected',
      'ended',
      'cancelled',
      'payment_failed',
      'refunded'
    )
  ),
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
  amount numeric not null check (amount >= 0),
  currency text not null default 'CAD',
  status text not null default 'unpaid' check (status in ('unpaid', 'processing', 'paid', 'failed', 'refunded')),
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
  impressions integer not null default 0 check (impressions >= 0),
  clicks integer not null default 0 check (clicks >= 0),
  leads integer not null default 0 check (leads >= 0),
  spend_amount numeric not null default 0 check (spend_amount >= 0),
  created_at timestamptz not null default now(),
  unique (order_id, date)
);

create table if not exists public.admin_reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.ad_orders(id) on delete cascade,
  admin_user_id uuid not null references public.profiles(id) on delete cascade,
  action text not null check (action in ('approved', 'rejected', 'paused', 'status_changed')),
  from_status text not null check (
    from_status in (
      'draft',
      'unpaid',
      'payment_processing',
      'pending_review',
      'active',
      'paused',
      'rejected',
      'ended',
      'cancelled',
      'payment_failed',
      'refunded'
    )
  ),
  to_status text not null check (
    to_status in (
      'draft',
      'unpaid',
      'payment_processing',
      'pending_review',
      'active',
      'paused',
      'rejected',
      'ended',
      'cancelled',
      'payment_failed',
      'refunded'
    )
  ),
  reason text,
  created_at timestamptz not null default now()
);

create index if not exists advertisers_owner_user_id_idx on public.advertisers (owner_user_id);
create index if not exists ad_orders_created_by_idx on public.ad_orders (created_by);
create index if not exists ad_orders_advertiser_id_idx on public.ad_orders (advertiser_id);
create index if not exists payments_order_id_idx on public.payments (order_id);
create index if not exists payments_advertiser_id_idx on public.payments (advertiser_id);
create index if not exists ad_metrics_order_id_idx on public.ad_metrics (order_id);
create index if not exists admin_reviews_order_id_idx on public.admin_reviews (order_id);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
before update on public.profiles
for each row execute function public.touch_updated_at();

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, role, display_name)
  values (
    new.id,
    new.email,
    'advertiser',
    new.raw_user_meta_data->>'display_name'
  )
  on conflict (id) do update
  set
    email = excluded.email,
    display_name = coalesce(excluded.display_name, public.profiles.display_name);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();

drop trigger if exists advertisers_touch_updated_at on public.advertisers;
create trigger advertisers_touch_updated_at
before update on public.advertisers
for each row execute function public.touch_updated_at();

drop trigger if exists ad_orders_touch_updated_at on public.ad_orders;
create trigger ad_orders_touch_updated_at
before update on public.ad_orders
for each row execute function public.touch_updated_at();

drop trigger if exists payments_touch_updated_at on public.payments;
create trigger payments_touch_updated_at
before update on public.payments
for each row execute function public.touch_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return new;
  end if;

  if old.role is distinct from new.role and not public.is_admin() then
    raise exception 'Only admins can change profile roles.';
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_prevent_role_escalation on public.profiles;
create trigger profiles_prevent_role_escalation
before update on public.profiles
for each row execute function public.prevent_profile_role_escalation();

create or replace function public.prevent_advertiser_verification_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.verification_status is distinct from new.verification_status and not public.is_admin() then
    raise exception 'Only admins can change advertiser verification status.';
  end if;

  return new;
end;
$$;

drop trigger if exists advertisers_prevent_verification_escalation on public.advertisers;
create trigger advertisers_prevent_verification_escalation
before update on public.advertisers
for each row execute function public.prevent_advertiser_verification_escalation();

create or replace function public.enforce_advertiser_order_update_limits()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_admin() then
    return new;
  end if;

  if current_setting('app.complete_mock_payment', true) = 'on' then
    return new;
  end if;

  if old.created_by is distinct from auth.uid() then
    raise exception 'Advertisers can update only their own orders.';
  end if;

  if old.status = 'draft' and new.status in ('draft', 'unpaid') then
    null;
  elsif old.status = 'unpaid' and new.status = 'cancelled' then
    null;
  else
    raise exception 'Advertisers can update draft orders, submit drafts for payment, or cancel unpaid orders only.';
  end if;

  if new.review_reason is distinct from old.review_reason
    or new.starts_at is distinct from old.starts_at
    or new.ends_at is distinct from old.ends_at then
    raise exception 'Only admins can update order review and serving fields.';
  end if;

  return new;
end;
$$;

drop trigger if exists ad_orders_enforce_advertiser_update_limits on public.ad_orders;
create trigger ad_orders_enforce_advertiser_update_limits
before update on public.ad_orders
for each row execute function public.enforce_advertiser_order_update_limits();

create or replace function public.complete_mock_payment(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  selected_order public.ad_orders%rowtype;
begin
  select *
  into selected_order
  from public.ad_orders
  where id = p_order_id
    and created_by = auth.uid()
    and status in ('unpaid', 'payment_processing')
  for update;

  if not found then
    raise exception 'Order is not eligible for mock payment completion.';
  end if;

  perform set_config('app.complete_mock_payment', 'on', true);

  insert into public.payments (
    order_id,
    advertiser_id,
    amount,
    currency,
    status,
    provider,
    paid_at
  )
  values (
    selected_order.id,
    selected_order.advertiser_id,
    selected_order.budget_amount,
    selected_order.currency,
    'paid',
    'mock',
    now()
  );

  update public.ad_orders
  set status = 'pending_review'
  where id = selected_order.id;
end;
$$;

revoke execute on function public.complete_mock_payment(uuid) from public;
revoke execute on function public.complete_mock_payment(uuid) from anon;
grant execute on function public.complete_mock_payment(uuid) to authenticated;

create or replace function public.admin_review_order(
  p_order_id uuid,
  p_to_status text,
  p_action text,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  selected_order public.ad_orders%rowtype;
  normalized_reason text := nullif(btrim(coalesce(p_reason, '')), '');
  next_starts_at timestamptz;
  next_ends_at timestamptz;
begin
  if not public.is_admin() then
    raise exception 'Only admins can review orders.';
  end if;

  if auth.uid() is null then
    raise exception 'Admin user is required.';
  end if;

  if p_action is null or p_action not in ('approved', 'rejected', 'paused', 'status_changed') then
    raise exception 'Review action is not supported.';
  end if;

  if p_to_status is null or p_to_status not in (
    'draft',
    'unpaid',
    'payment_processing',
    'pending_review',
    'active',
    'paused',
    'rejected',
    'ended',
    'cancelled',
    'payment_failed',
    'refunded'
  ) then
    raise exception 'Order status is not supported.';
  end if;

  select *
  into selected_order
  from public.ad_orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Order not found.';
  end if;

  if p_action = 'approved' then
    if p_to_status <> 'active' then
      raise exception 'Approval must activate the order.';
    end if;

    if selected_order.status <> 'pending_review' then
      raise exception 'Only orders pending review can be approved.';
    end if;

    if not exists (
      select 1
      from public.payments
      where payments.order_id = selected_order.id
        and payments.status = 'paid'
    ) then
      raise exception 'A paid payment is required before approval.';
    end if;

    next_starts_at := now();
    next_ends_at := next_starts_at + make_interval(days => selected_order.duration_days);

    update public.ad_orders
    set
      status = 'active',
      review_reason = null,
      starts_at = next_starts_at,
      ends_at = next_ends_at
    where id = selected_order.id;
  elsif p_action = 'rejected' then
    if p_to_status <> 'rejected' then
      raise exception 'Rejection must set rejected status.';
    end if;

    if selected_order.status <> 'pending_review' then
      raise exception 'Only orders pending review can be rejected.';
    end if;

    if normalized_reason is null then
      raise exception 'Rejection reason is required.';
    end if;

    update public.ad_orders
    set
      status = 'rejected',
      review_reason = normalized_reason
    where id = selected_order.id;
  elsif p_action = 'paused' then
    if p_to_status <> 'paused' then
      raise exception 'Pause action must set paused status.';
    end if;

    if selected_order.status <> 'active' then
      raise exception 'Only active orders can be paused.';
    end if;

    update public.ad_orders
    set
      status = 'paused',
      review_reason = normalized_reason
    where id = selected_order.id;
  else
    if p_to_status = 'paused' then
      if selected_order.status <> 'active' then
        raise exception 'Only active orders can be manually paused.';
      end if;
    elsif p_to_status = 'ended' then
      if selected_order.status not in ('active', 'paused') then
        raise exception 'Only active or paused orders can be ended.';
      end if;
    else
      raise exception 'Manual status changes are limited to paused or ended.';
    end if;

    update public.ad_orders
    set
      status = p_to_status,
      review_reason = normalized_reason
    where id = selected_order.id;
  end if;

  insert into public.admin_reviews (
    order_id,
    admin_user_id,
    action,
    from_status,
    to_status,
    reason
  )
  values (
    selected_order.id,
    auth.uid(),
    p_action,
    selected_order.status,
    p_to_status,
    normalized_reason
  );
end;
$$;

revoke execute on function public.admin_review_order(uuid, text, text, text) from public;
revoke execute on function public.admin_review_order(uuid, text, text, text) from anon;
grant execute on function public.admin_review_order(uuid, text, text, text) to authenticated;

alter table public.profiles enable row level security;
alter table public.advertisers enable row level security;
alter table public.ad_orders enable row level security;
alter table public.payments enable row level security;
alter table public.ad_metrics enable row level security;
alter table public.admin_reviews enable row level security;

drop policy if exists "profiles read own or admin" on public.profiles;
create policy "profiles read own or admin"
on public.profiles for select
using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own"
on public.profiles for insert
with check (
  id = auth.uid()
  and role = 'advertiser'
);

drop policy if exists "profiles update own or admin" on public.profiles;
create policy "profiles update own or admin"
on public.profiles for update
using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());

drop policy if exists "advertisers read own or admin" on public.advertisers;
create policy "advertisers read own or admin"
on public.advertisers for select
using (owner_user_id = auth.uid() or public.is_admin());

drop policy if exists "advertisers insert own" on public.advertisers;
create policy "advertisers insert own"
on public.advertisers for insert
with check (
  public.is_admin()
  or (
    owner_user_id = auth.uid()
    and verification_status = 'pending'
  )
);

drop policy if exists "advertisers update own or admin" on public.advertisers;
create policy "advertisers update own or admin"
on public.advertisers for update
using (owner_user_id = auth.uid() or public.is_admin())
with check (owner_user_id = auth.uid() or public.is_admin());

drop policy if exists "orders read own or admin" on public.ad_orders;
create policy "orders read own or admin"
on public.ad_orders for select
using (created_by = auth.uid() or public.is_admin());

drop policy if exists "orders insert own" on public.ad_orders;
create policy "orders insert own"
on public.ad_orders for insert
with check (
  public.is_admin()
  or (
    created_by = auth.uid()
    and status in ('draft', 'unpaid')
    and review_reason is null
    and starts_at is null
    and ends_at is null
    and exists (
      select 1
      from public.advertisers
      where advertisers.id = ad_orders.advertiser_id
        and advertisers.owner_user_id = auth.uid()
    )
  )
);

drop policy if exists "orders update own or admin" on public.ad_orders;
drop policy if exists "orders update draft cancel or admin" on public.ad_orders;
create policy "orders update draft cancel or admin"
on public.ad_orders for update
using (
  public.is_admin()
  or (
    created_by = auth.uid()
    and status in ('draft', 'unpaid')
  )
)
with check (
  public.is_admin()
  or (
    created_by = auth.uid()
    and status in ('draft', 'unpaid', 'cancelled')
    and review_reason is null
    and starts_at is null
    and ends_at is null
  )
);

drop policy if exists "payments read own or admin" on public.payments;
create policy "payments read own or admin"
on public.payments for select
using (
  public.is_admin()
  or exists (
    select 1
    from public.ad_orders
    where ad_orders.id = payments.order_id
      and ad_orders.created_by = auth.uid()
  )
);

drop policy if exists "payments insert own or admin" on public.payments;
create policy "payments insert own or admin"
on public.payments for insert
with check (
  public.is_admin()
  or exists (
    select 1
    from public.ad_orders
    where ad_orders.id = payments.order_id
      and ad_orders.advertiser_id = payments.advertiser_id
      and ad_orders.created_by = auth.uid()
      and payments.amount = ad_orders.budget_amount
      and payments.currency = ad_orders.currency
      and payments.provider = 'mock'
      and payments.status in ('unpaid', 'processing')
      and payments.paid_at is null
  )
);

drop policy if exists "payments update own or admin" on public.payments;
drop policy if exists "payments update admin" on public.payments;
create policy "payments update admin"
on public.payments for update
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "metrics read own or admin" on public.ad_metrics;
create policy "metrics read own or admin"
on public.ad_metrics for select
using (
  public.is_admin()
  or exists (
    select 1
    from public.ad_orders
    where ad_orders.id = ad_metrics.order_id
      and ad_orders.created_by = auth.uid()
  )
);

drop policy if exists "metrics insert admin" on public.ad_metrics;
create policy "metrics insert admin"
on public.ad_metrics for insert
with check (public.is_admin());

drop policy if exists "metrics update admin" on public.ad_metrics;
create policy "metrics update admin"
on public.ad_metrics for update
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "reviews read own order or admin" on public.admin_reviews;
create policy "reviews read own order or admin"
on public.admin_reviews for select
using (
  public.is_admin()
  or exists (
    select 1
    from public.ad_orders
    where ad_orders.id = admin_reviews.order_id
      and ad_orders.created_by = auth.uid()
  )
);

drop policy if exists "reviews insert admin" on public.admin_reviews;
create policy "reviews insert admin"
on public.admin_reviews for insert
with check (public.is_admin());
