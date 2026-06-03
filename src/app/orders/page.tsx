import type { Route } from "next";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { StatusBadge } from "@/components/status-badge";
import { requireProfile } from "@/lib/auth";
import { listMyOrders } from "@/lib/data/orders";

const NEW_ORDER_ROUTE = "/orders/new" as Route;

function orderRoute(orderId: string): Route {
  return `/orders/${orderId}` as Route;
}

function orderPaymentRoute(orderId: string): Route {
  return `/orders/${orderId}/payment` as Route;
}

function formatCurrency(value: number, currency: string) {
  return new Intl.NumberFormat("en-CA", { currency, style: "currency" }).format(value);
}

export default async function OrdersPage() {
  const profile = await requireProfile();
  const orders = await listMyOrders(profile.id);

  return (
    <AppShell profile={profile}>
      <section className="rounded-lg bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-steel">Orders</p>
            <h1 className="mt-2 text-2xl font-semibold text-ink">Campaign orders</h1>
          </div>
          <Link className="inline-flex min-h-11 items-center justify-center rounded-md bg-moss px-4 py-2 font-medium text-white transition hover:bg-ink" href={NEW_ORDER_ROUTE}>
            New order
          </Link>
        </div>

        {orders.length > 0 ? (
          <div className="mt-6 overflow-hidden rounded-md border border-slate-200">
            <div className="hidden grid-cols-[1fr_160px_140px_120px_120px] gap-4 bg-mist px-4 py-3 text-sm font-medium text-steel md:grid">
              <span>Order</span>
              <span>Target</span>
              <span>Status</span>
              <span>Budget</span>
              <span>Payment</span>
            </div>
            <div className="divide-y divide-slate-200">
              {orders.map((order) => (
                <div className="grid gap-3 px-4 py-4 md:grid-cols-[1fr_160px_140px_120px_120px] md:items-center" key={order.id}>
                  <Link className="font-medium text-ink hover:text-moss" href={orderRoute(order.id)}>
                    {order.title}
                  </Link>
                  <span className="text-sm text-steel">
                    {order.target_city}, {order.target_country}
                  </span>
                  <StatusBadge value={order.status} />
                  <span className="text-sm font-medium text-ink">{formatCurrency(Number(order.budget_amount), order.currency)}</span>
                  {order.status === "draft" ? (
                    <Link className="inline-flex min-h-11 items-center text-sm font-medium text-moss hover:text-ink" href={orderRoute(order.id)}>
                      Open
                    </Link>
                  ) : order.status === "unpaid" || order.status === "payment_processing" ? (
                    <Link className="inline-flex min-h-11 items-center text-sm font-medium text-moss hover:text-ink" href={orderPaymentRoute(order.id)}>
                      Pay
                    </Link>
                  ) : (
                    <span className="text-sm text-steel">Closed</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-6">
            <EmptyState
              action={{ href: NEW_ORDER_ROUTE, label: "Create order" }}
              description="Start with targeting, creative, budget, and invoice details. After mock payment the order will move into admin review."
              title="No campaign orders yet"
            />
          </div>
        )}
      </section>
    </AppShell>
  );
}
