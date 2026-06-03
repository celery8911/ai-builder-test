"use server";

import type { Route } from "next";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { getMyAdvertiser } from "@/lib/data/advertisers";
import { cancelUnpaidOrder, createOrder, duplicateOrder, submitDraftOrder } from "@/lib/data/orders";

const NEW_ORDER_ROUTE = "/orders/new" as Route;
const ORDERS_ROUTE = "/orders" as Route;
const PROFILE_ROUTE = "/profile" as Route;

function orderPaymentRoute(orderId: string): Route {
  return `/orders/${orderId}/payment` as Route;
}

function orderRoute(orderId: string): Route {
  return `/orders/${orderId}` as Route;
}

function redirectWithError(path: typeof NEW_ORDER_ROUTE, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}` as Route);
}

export async function createOrderAction(formData: FormData) {
  const profile = await requireProfile();
  const advertiser = await getMyAdvertiser(profile.id);

  if (!advertiser) {
    redirect(PROFILE_ROUTE);
  }

  let orderId: string;
  try {
    orderId = await createOrder(profile.id, advertiser.id, formData);
  } catch (error) {
    redirectWithError(NEW_ORDER_ROUTE, error instanceof Error ? error.message : "Unable to create order.");
  }

  redirect(orderPaymentRoute(orderId));
}

export async function cancelOrderAction(formData: FormData) {
  const profile = await requireProfile();
  await cancelUnpaidOrder(profile.id, String(formData.get("order_id") ?? ""));
  redirect(ORDERS_ROUTE);
}

export async function duplicateOrderAction(formData: FormData) {
  const profile = await requireProfile();
  const newOrderId = await duplicateOrder(profile.id, String(formData.get("order_id") ?? ""));
  redirect(orderRoute(newOrderId));
}

export async function submitDraftOrderAction(formData: FormData) {
  const profile = await requireProfile();
  const orderId = String(formData.get("order_id") ?? "");
  await submitDraftOrder(profile.id, orderId);
  redirect(orderPaymentRoute(orderId));
}
