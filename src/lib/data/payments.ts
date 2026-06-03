import { createClient } from "@/lib/supabase/server";
import { getMyOrder } from "@/lib/data/orders";
import type { PaymentStatus } from "@/lib/types";

export type PaymentRecord = {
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

export async function getPaymentForOrder(userId: string, orderId: string): Promise<PaymentRecord | null> {
  const order = await getMyOrder(userId, orderId);
  if (!order) {
    return null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("payments")
    .select("id, order_id, advertiser_id, amount, currency, status, provider, paid_at, created_at")
    .eq("order_id", orderId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Unable to load payment: ${error.message}`);
  }

  return data as PaymentRecord | null;
}

export async function completeMockPayment(userId: string, orderId: string): Promise<void> {
  if (!orderId) {
    throw new Error("Order ID is required.");
  }

  const order = await getMyOrder(userId, orderId);
  if (!order) {
    throw new Error("Order not found.");
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("complete_mock_payment", { p_order_id: orderId });

  if (error) {
    throw new Error(`Unable to complete payment: ${error.message}`);
  }
}
