import { describe, expect, it } from "vitest";
import { canAdvertiserEditOrder, getOrderStatusAfterPaymentSuccess, isEligibleForAdServing } from "../src/lib/status";
import type { AdvertiserVerificationStatus, OrderStatus, PaymentStatus } from "../src/lib/types";

const eligibleInput = {
  orderStatus: "active",
  paymentStatus: "paid",
  advertiserVerificationStatus: "approved",
  startsAt: "2026-06-01T00:00:00.000Z",
  endsAt: "2026-06-30T23:59:59.000Z",
  now: "2026-06-03T12:00:00.000Z"
} satisfies {
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  advertiserVerificationStatus: AdvertiserVerificationStatus;
  startsAt: string | null;
  endsAt: string | null;
  now: string;
};

describe("order lifecycle", () => {
  it("moves payment-stage orders to pending review", () => {
    expect(getOrderStatusAfterPaymentSuccess("payment_processing")).toBe("pending_review");
    expect(getOrderStatusAfterPaymentSuccess("unpaid")).toBe("pending_review");
  });

  it("leaves non-transition order statuses unchanged after payment success", () => {
    expect(getOrderStatusAfterPaymentSuccess("active")).toBe("active");
  });

  it("only lets advertisers edit draft orders", () => {
    expect(canAdvertiserEditOrder("draft")).toBe(true);
    expect(canAdvertiserEditOrder("pending_review")).toBe(false);
    expect(canAdvertiserEditOrder("active")).toBe(false);
  });

  it("allows active orders with paid payment, approved advertiser, and valid dates to serve", () => {
    expect(isEligibleForAdServing(eligibleInput)).toBe(true);
  });

  it("excludes every non-serving order status", () => {
    const nonServingStatuses: OrderStatus[] = [
      "draft",
      "unpaid",
      "payment_processing",
      "pending_review",
      "paused",
      "rejected",
      "ended",
      "cancelled",
      "payment_failed",
      "refunded"
    ];

    for (const orderStatus of nonServingStatuses) {
      expect(isEligibleForAdServing({ ...eligibleInput, orderStatus })).toBe(false);
    }
  });

  it("excludes orders without paid payment", () => {
    const unpaidStatuses: PaymentStatus[] = ["unpaid", "processing", "failed", "refunded"];

    for (const paymentStatus of unpaidStatuses) {
      expect(isEligibleForAdServing({ ...eligibleInput, paymentStatus })).toBe(false);
    }
  });

  it("excludes orders without approved advertiser verification", () => {
    const unapprovedStatuses: AdvertiserVerificationStatus[] = ["pending", "rejected"];

    for (const advertiserVerificationStatus of unapprovedStatuses) {
      expect(isEligibleForAdServing({ ...eligibleInput, advertiserVerificationStatus })).toBe(false);
    }
  });

  it("excludes orders with missing or out-of-window serving dates", () => {
    expect(isEligibleForAdServing({ ...eligibleInput, startsAt: null })).toBe(false);
    expect(isEligibleForAdServing({ ...eligibleInput, endsAt: null })).toBe(false);
    expect(isEligibleForAdServing({ ...eligibleInput, now: "2026-05-31T23:59:59.000Z" })).toBe(false);
    expect(isEligibleForAdServing({ ...eligibleInput, now: "2026-07-01T00:00:00.000Z" })).toBe(false);
  });
});
