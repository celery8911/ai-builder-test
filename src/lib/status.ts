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
