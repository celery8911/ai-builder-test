"use server";

import type { Route } from "next";
import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { completeMockPayment } from "@/lib/data/payments";

const ORDERS_ROUTE = "/orders" as Route;

function orderRoute(orderId: string): Route {
  return `/orders/${orderId}` as Route;
}

function orderPaymentRoute(orderId: string): Route {
  return `/orders/${orderId}/payment` as Route;
}

export async function completeMockPaymentAction(formData: FormData) {
  const profile = await requireProfile();
  const orderId = String(formData.get("order_id") ?? "");

  if (!orderId) {
    redirect(ORDERS_ROUTE);
  }

  try {
    await completeMockPayment(profile.id, orderId);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to complete payment.";
    redirect(`${orderPaymentRoute(orderId)}?error=${encodeURIComponent(message)}` as Route);
  }

  redirect(orderRoute(orderId));
}
