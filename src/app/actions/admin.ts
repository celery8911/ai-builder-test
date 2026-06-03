"use server";

import type { Route } from "next";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { reviewOrder } from "@/lib/data/admin";
import type { OrderStatus } from "@/lib/types";

const ADMIN_ORDERS_ROUTE = "/admin/orders" as Route;

const allowedOrderStatuses = [
  "draft",
  "unpaid",
  "payment_processing",
  "pending_review",
  "active",
  "paused",
  "rejected",
  "ended",
  "cancelled",
  "payment_failed",
  "refunded"
] satisfies OrderStatus[];

function adminOrderRoute(orderId: string): Route {
  return `/admin/orders/${orderId}` as Route;
}

function getOrderId(formData: FormData): string {
  return String(formData.get("order_id") ?? "").trim();
}

function getReason(formData: FormData): string {
  return String(formData.get("reason") ?? "").trim();
}

function redirectWithError(orderId: string, message: string): never {
  redirect(`${adminOrderRoute(orderId)}?error=${encodeURIComponent(message)}` as Route);
}

function getManualStatus(formData: FormData): OrderStatus {
  const status = String(formData.get("status") ?? "").trim();

  if (!allowedOrderStatuses.includes(status as OrderStatus)) {
    throw new Error("Status is not supported.");
  }

  return status as OrderStatus;
}

async function revalidateAdminOrder(orderId: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(adminOrderRoute(orderId));
}

export async function approveOrderAction(formData: FormData) {
  const profile = await requireAdmin();
  const orderId = getOrderId(formData);

  if (!orderId) {
    redirect(ADMIN_ORDERS_ROUTE);
  }

  try {
    await reviewOrder(profile.id, orderId, { action: "approved" });
  } catch (error) {
    redirectWithError(orderId, error instanceof Error ? error.message : "Unable to approve order.");
  }

  await revalidateAdminOrder(orderId);
  redirect(adminOrderRoute(orderId));
}

export async function rejectOrderAction(formData: FormData) {
  const profile = await requireAdmin();
  const orderId = getOrderId(formData);

  if (!orderId) {
    redirect(ADMIN_ORDERS_ROUTE);
  }

  const reason = getReason(formData);
  if (!reason) {
    redirectWithError(orderId, "Rejection reason is required.");
  }

  try {
    await reviewOrder(profile.id, orderId, { action: "rejected", reason });
  } catch (error) {
    redirectWithError(orderId, error instanceof Error ? error.message : "Unable to reject order.");
  }

  await revalidateAdminOrder(orderId);
  redirect(adminOrderRoute(orderId));
}

export async function pauseOrderAction(formData: FormData) {
  const profile = await requireAdmin();
  const orderId = getOrderId(formData);
  const reason = getReason(formData);

  if (!orderId) {
    redirect(ADMIN_ORDERS_ROUTE);
  }

  try {
    await reviewOrder(profile.id, orderId, { action: "paused", reason });
  } catch (error) {
    redirectWithError(orderId, error instanceof Error ? error.message : "Unable to pause order.");
  }

  await revalidateAdminOrder(orderId);
  redirect(adminOrderRoute(orderId));
}

export async function updateOrderStatusAction(formData: FormData) {
  const profile = await requireAdmin();
  const orderId = getOrderId(formData);
  const reason = getReason(formData);

  if (!orderId) {
    redirect(ADMIN_ORDERS_ROUTE);
  }

  let status: OrderStatus;
  try {
    status = getManualStatus(formData);
  } catch (error) {
    redirectWithError(orderId, error instanceof Error ? error.message : "Unable to update order status.");
  }

  try {
    await reviewOrder(profile.id, orderId, { action: "status_changed", toStatus: status, reason });
  } catch (error) {
    redirectWithError(orderId, error instanceof Error ? error.message : "Unable to update order status.");
  }

  await revalidateAdminOrder(orderId);
  redirect(adminOrderRoute(orderId));
}
