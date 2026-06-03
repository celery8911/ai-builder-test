import { contentContexts, countries, cities, durationOptions, projectTypes, serviceTypes } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import type { AdOrder } from "@/lib/types";

export type OrderMetrics = {
  impressions: number;
  clicks: number;
  leads: number;
  spendAmount: number;
};

type OrderInsertPayload = {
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
  invoice_name: string;
  invoice_email: string;
  invoice_address: string;
  status: "draft" | "unpaid";
  review_reason: null;
  starts_at: null;
  ends_at: null;
};

const allowedDurations = durationOptions.map((option) => option.value);
const allowedCurrencies = ["CAD", "USD"] as const;

function getFormValue(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

function requireFormValue(formData: FormData, name: string, label: string): string {
  const value = getFormValue(formData, name);
  if (!value) {
    throw new Error(`${label} is required.`);
  }
  return value;
}

function validateChoice(value: string, allowedValues: readonly string[], label: string): string {
  if (!allowedValues.includes(value)) {
    throw new Error(`${label} is not supported.`);
  }
  return value;
}

function validateMultipleChoices(values: string[], allowedValues: readonly string[], label: string): string[] {
  const uniqueValues = Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));

  if (uniqueValues.length === 0) {
    throw new Error(`${label} must include at least one option.`);
  }

  const unsupportedValue = uniqueValues.find((value) => !allowedValues.includes(value));
  if (unsupportedValue) {
    throw new Error(`${label} includes an unsupported option.`);
  }

  return uniqueValues;
}

function validateHttpUrl(value: string, label: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`${label} must be a valid absolute URL.`);
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error(`${label} must start with http:// or https://.`);
  }

  return url.href;
}

function optionalHttpUrl(formData: FormData, name: string, label: string): string | null {
  const value = getFormValue(formData, name);
  if (!value) return null;
  return validateHttpUrl(value, label);
}

function validateBudget(value: string): number {
  const budget = Number(value);
  if (!Number.isFinite(budget) || budget < 0) {
    throw new Error("Budget must be a number greater than or equal to 0.");
  }
  return budget;
}

function validateEmail(value: string): string {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    throw new Error("Invoice email must be a valid email address.");
  }

  return value;
}

function validateDuration(value: string): number {
  const duration = Number(value);
  if (!allowedDurations.includes(duration as (typeof allowedDurations)[number])) {
    throw new Error("Duration is not supported.");
  }
  return duration;
}

function validateCurrency(value: string): string {
  return validateChoice(value || "CAD", allowedCurrencies, "Currency");
}

function parseOrderForm(userId: string, advertiserId: string, formData: FormData): OrderInsertPayload {
  return {
    advertiser_id: advertiserId,
    created_by: userId,
    target_country: validateChoice(requireFormValue(formData, "target_country", "Country"), countries, "Country"),
    target_city: validateChoice(requireFormValue(formData, "target_city", "City"), cities, "City"),
    service_type: validateChoice(requireFormValue(formData, "service_type", "Service type"), serviceTypes, "Service type"),
    content_contexts: validateMultipleChoices(formData.getAll("content_contexts").map(String), contentContexts, "Content contexts"),
    project_types: validateMultipleChoices(formData.getAll("project_types").map(String), projectTypes, "Project types"),
    title: requireFormValue(formData, "title", "Title"),
    description: requireFormValue(formData, "description", "Description"),
    cta_label: requireFormValue(formData, "cta_label", "CTA label"),
    target_url: validateHttpUrl(requireFormValue(formData, "target_url", "Target URL"), "Target URL"),
    creative_asset_url: optionalHttpUrl(formData, "creative_asset_url", "Creative asset URL"),
    duration_days: validateDuration(requireFormValue(formData, "duration_days", "Duration")),
    budget_amount: validateBudget(requireFormValue(formData, "budget_amount", "Budget")),
    currency: validateCurrency(getFormValue(formData, "currency")),
    invoice_name: requireFormValue(formData, "invoice_name", "Invoice name"),
    invoice_email: validateEmail(requireFormValue(formData, "invoice_email", "Invoice email")),
    invoice_address: requireFormValue(formData, "invoice_address", "Invoice address"),
    status: "unpaid",
    review_reason: null,
    starts_at: null,
    ends_at: null
  };
}

function duplicatePayload(userId: string, existing: AdOrder): OrderInsertPayload {
  return {
    advertiser_id: existing.advertiser_id,
    created_by: userId,
    target_country: existing.target_country,
    target_city: existing.target_city,
    service_type: existing.service_type,
    content_contexts: existing.content_contexts,
    project_types: existing.project_types,
    title: `${existing.title} Copy`,
    description: existing.description,
    cta_label: existing.cta_label,
    target_url: existing.target_url,
    creative_asset_url: existing.creative_asset_url,
    duration_days: existing.duration_days,
    budget_amount: Number(existing.budget_amount),
    currency: existing.currency,
    invoice_name: existing.invoice_name,
    invoice_email: existing.invoice_email,
    invoice_address: existing.invoice_address,
    status: "draft",
    review_reason: null,
    starts_at: null,
    ends_at: null
  };
}

export async function listMyOrders(userId: string): Promise<AdOrder[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("ad_orders").select("*").eq("created_by", userId).order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Unable to load orders: ${error.message}`);
  }

  return (data ?? []) as AdOrder[];
}

export async function getMyOrder(userId: string, orderId: string): Promise<AdOrder | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("ad_orders").select("*").eq("id", orderId).eq("created_by", userId).maybeSingle();

  if (error) {
    throw new Error(`Unable to load order: ${error.message}`);
  }

  return data as AdOrder | null;
}

export async function createOrder(userId: string, advertiserId: string, formData: FormData): Promise<string> {
  const supabase = await createClient();
  const payload = parseOrderForm(userId, advertiserId, formData);
  const { data, error } = await supabase.from("ad_orders").insert(payload).select("id").single();

  if (error) {
    throw new Error(`Unable to create order: ${error.message}`);
  }

  return data.id as string;
}

export async function duplicateOrder(userId: string, orderId: string): Promise<string> {
  const existing = await getMyOrder(userId, orderId);
  if (!existing) {
    throw new Error("Order not found.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase.from("ad_orders").insert(duplicatePayload(userId, existing)).select("id").single();

  if (error) {
    throw new Error(`Unable to duplicate order: ${error.message}`);
  }

  return data.id as string;
}

export async function submitDraftOrder(userId: string, orderId: string): Promise<void> {
  if (!orderId) {
    throw new Error("Order ID is required.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("ad_orders")
    .update({ status: "unpaid" })
    .eq("id", orderId)
    .eq("created_by", userId)
    .eq("status", "draft")
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to submit order: ${error.message}`);
  }

  if (!data) {
    throw new Error("Only draft orders can be submitted for payment.");
  }
}

export async function cancelUnpaidOrder(userId: string, orderId: string): Promise<void> {
  if (!orderId) {
    throw new Error("Order ID is required.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("ad_orders")
    .update({ status: "cancelled" })
    .eq("id", orderId)
    .eq("created_by", userId)
    .eq("status", "unpaid")
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to cancel order: ${error.message}`);
  }

  if (!data) {
    throw new Error("Only unpaid orders can be cancelled.");
  }
}

export async function getOrderMetrics(orderId: string): Promise<OrderMetrics> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("ad_metrics").select("impressions, clicks, leads, spend_amount").eq("order_id", orderId);

  if (error) {
    throw new Error(`Unable to load metrics: ${error.message}`);
  }

  return (data ?? []).reduce<OrderMetrics>(
    (totals, row) => ({
      impressions: totals.impressions + Number(row.impressions),
      clicks: totals.clicks + Number(row.clicks),
      leads: totals.leads + Number(row.leads),
      spendAmount: totals.spendAmount + Number(row.spend_amount)
    }),
    { impressions: 0, clicks: 0, leads: 0, spendAmount: 0 }
  );
}
