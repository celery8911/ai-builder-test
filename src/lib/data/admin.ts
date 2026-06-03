import { createClient } from "@/lib/supabase/server";
import type { AdOrder, Advertiser, OrderStatus, PaymentStatus, Profile } from "@/lib/types";

export type AdminAdvertiser = Advertiser & {
  created_at: string;
  updated_at: string;
};

export type AdminPaymentRecord = {
  id: string;
  order_id: string;
  advertiser_id: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  provider: string;
  paid_at: string | null;
  created_at: string;
};

export type AdminReviewAction = "approved" | "rejected" | "paused" | "status_changed";

export type AdminReviewRecord = {
  id: string;
  order_id: string;
  admin_user_id: string;
  action: AdminReviewAction;
  from_status: OrderStatus;
  to_status: OrderStatus;
  reason: string | null;
  created_at: string;
  admin: Pick<Profile, "display_name" | "email"> | null;
};

export type AdminOrderListItem = AdOrder & {
  created_at: string;
  updated_at: string;
  advertiser: Pick<Advertiser, "company_name" | "contact_name" | "email" | "city" | "country" | "service_type"> | null;
  payments: AdminPaymentRecord[];
};

export type AdminOrderDetail = AdminOrderListItem & {
  advertiser: AdminAdvertiser | null;
  reviews: AdminReviewRecord[];
};

type ReviewOrderInput = {
  action: AdminReviewAction;
  toStatus?: OrderStatus;
  reason?: string | null;
};

type OrderWithAdvertiserRow = Omit<AdminOrderListItem, "advertiser"> & {
  advertisers: AdminOrderListItem["advertiser"];
};

type OrderDetailRow = Omit<AdminOrderDetail, "advertiser" | "reviews"> & {
  advertisers: AdminAdvertiser | null;
};

type ReviewRow = Omit<AdminReviewRecord, "admin"> & {
  admin: AdminReviewRecord["admin"] | AdminReviewRecord["admin"][];
};

function normalizeOrderListItem(row: OrderWithAdvertiserRow): AdminOrderListItem {
  return {
    ...row,
    advertiser: row.advertisers,
    payments: sortPayments(row.payments)
  };
}

function sortPayments(payments: AdminPaymentRecord[] | null | undefined): AdminPaymentRecord[] {
  return [...(payments ?? [])].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
}

function normalizeReview(row: ReviewRow): AdminReviewRecord {
  const admin = Array.isArray(row.admin) ? row.admin[0] ?? null : row.admin;
  return { ...row, admin };
}

function getReviewTarget(input: ReviewOrderInput): { action: AdminReviewAction; toStatus: OrderStatus; reason: string | null } {
  if (input.action === "approved") {
    return { action: "approved", toStatus: "active", reason: input.reason?.trim() || null };
  }

  if (input.action === "rejected") {
    return { action: "rejected", toStatus: "rejected", reason: input.reason?.trim() || null };
  }

  if (input.action === "paused") {
    return { action: "paused", toStatus: "paused", reason: input.reason?.trim() || null };
  }

  if (!input.toStatus) {
    throw new Error("Status is required.");
  }

  return { action: "status_changed", toStatus: input.toStatus, reason: input.reason?.trim() || null };
}

function getApprovalWindow(durationDays: number): { starts_at: string; ends_at: string } {
  const startsAt = new Date();
  const endsAt = new Date(startsAt);
  endsAt.setUTCDate(endsAt.getUTCDate() + durationDays);

  return {
    starts_at: startsAt.toISOString(),
    ends_at: endsAt.toISOString()
  };
}

export async function listAllAdvertisers(): Promise<AdminAdvertiser[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("advertisers").select("*").order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Unable to load advertisers: ${error.message}`);
  }

  return (data ?? []) as AdminAdvertiser[];
}

export async function listAllOrders(): Promise<AdminOrderListItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("ad_orders")
    .select(
      `
        *,
        advertisers(company_name, contact_name, email, city, country, service_type),
        payments(id, order_id, advertiser_id, amount, currency, status, provider, paid_at, created_at)
      `
    )
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Unable to load orders: ${error.message}`);
  }

  return ((data ?? []) as OrderWithAdvertiserRow[]).map(normalizeOrderListItem);
}

export async function getAdminOrder(orderId: string): Promise<AdminOrderDetail | null> {
  if (!orderId) {
    return null;
  }

  const supabase = await createClient();
  const { data: order, error: orderError } = await supabase
    .from("ad_orders")
    .select(
      `
        *,
        advertisers(*),
        payments(id, order_id, advertiser_id, amount, currency, status, provider, paid_at, created_at)
      `
    )
    .eq("id", orderId)
    .maybeSingle();

  if (orderError) {
    throw new Error(`Unable to load order: ${orderError.message}`);
  }

  if (!order) {
    return null;
  }

  const { data: reviews, error: reviewsError } = await supabase
    .from("admin_reviews")
    .select("id, order_id, admin_user_id, action, from_status, to_status, reason, created_at, admin:profiles(display_name, email)")
    .eq("order_id", orderId)
    .order("created_at", { ascending: false });

  if (reviewsError) {
    throw new Error(`Unable to load review history: ${reviewsError.message}`);
  }

  const normalizedOrder = order as OrderDetailRow;

  return {
    ...normalizedOrder,
    advertiser: normalizedOrder.advertisers,
    payments: sortPayments(normalizedOrder.payments),
    reviews: ((reviews ?? []) as ReviewRow[]).map(normalizeReview)
  };
}

export async function reviewOrder(adminUserId: string, orderId: string, input: ReviewOrderInput): Promise<void> {
  if (!orderId) {
    throw new Error("Order ID is required.");
  }

  const supabase = await createClient();
  const { data: currentOrder, error: lookupError } = await supabase
    .from("ad_orders")
    .select("id, status, duration_days")
    .eq("id", orderId)
    .maybeSingle();

  if (lookupError) {
    throw new Error(`Unable to load order: ${lookupError.message}`);
  }

  if (!currentOrder) {
    throw new Error("Order not found.");
  }

  const reviewTarget = getReviewTarget(input);
  const updatePayload: Partial<Pick<AdOrder, "status" | "review_reason" | "starts_at" | "ends_at">> = {
    status: reviewTarget.toStatus,
    review_reason: reviewTarget.reason
  };

  if (reviewTarget.action === "approved") {
    Object.assign(updatePayload, getApprovalWindow(Number(currentOrder.duration_days)));
    updatePayload.review_reason = null;
  }

  const { error: updateError } = await supabase.from("ad_orders").update(updatePayload).eq("id", orderId);

  if (updateError) {
    throw new Error(`Unable to update order: ${updateError.message}`);
  }

  const { error: reviewError } = await supabase.from("admin_reviews").insert({
    order_id: orderId,
    admin_user_id: adminUserId,
    action: reviewTarget.action,
    from_status: currentOrder.status as OrderStatus,
    to_status: reviewTarget.toStatus,
    reason: reviewTarget.reason
  });

  if (reviewError) {
    throw new Error(`Unable to record review: ${reviewError.message}`);
  }
}
