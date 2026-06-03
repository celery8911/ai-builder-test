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
