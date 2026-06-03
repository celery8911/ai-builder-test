import type { Route } from "next";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { StatusBadge } from "@/components/status-badge";
import { requireAdmin } from "@/lib/auth";
import { listAllOrders } from "@/lib/data/admin";

function adminOrderRoute(orderId: string): Route {
  return `/admin/orders/${orderId}` as Route;
}

function formatCurrency(value: number, currency: string) {
  return new Intl.NumberFormat("en-CA", { currency, style: "currency" }).format(value);
}

function latestPaymentStatus(order: Awaited<ReturnType<typeof listAllOrders>>[number]) {
  return order.payments[0]?.status ?? "unpaid";
}

export default async function AdminOrdersPage() {
  const profile = await requireAdmin();
  const orders = await listAllOrders();

  return (
    <AppShell profile={profile}>
      <section className="rounded-lg bg-white p-6 shadow-sm">
        <div>
          <p className="text-sm font-medium text-steel">Admin</p>
          <h1 className="mt-2 text-2xl font-semibold text-ink">Orders</h1>
        </div>

        {orders.length > 0 ? (
          <div className="mt-6 overflow-hidden rounded-md border border-slate-200">
            <div className="hidden grid-cols-[1fr_200px_150px_130px_120px_100px] gap-4 bg-mist px-4 py-3 text-sm font-medium text-steel xl:grid">
              <span>Order</span>
              <span>Advertiser</span>
              <span>Target</span>
              <span>Status</span>
              <span>Payment</span>
              <span>Budget</span>
            </div>
            <div className="divide-y divide-slate-200">
              {orders.map((order) => (
                <Link
                  className="grid gap-3 px-4 py-4 transition hover:bg-mist/60 xl:grid-cols-[1fr_200px_150px_130px_120px_100px] xl:items-center"
                  href={adminOrderRoute(order.id)}
                  key={order.id}
                >
                  <div className="min-w-0">
                    <p className="break-words font-medium text-ink">{order.title}</p>
                    <p className="mt-1 text-sm text-steel">{order.service_type}</p>
                  </div>
                  <div className="text-sm">
                    <p className="font-medium text-ink">{order.advertiser?.company_name ?? "Unknown advertiser"}</p>
                    <p className="mt-1 break-words text-steel">{order.advertiser?.email ?? "No email"}</p>
                  </div>
                  <span className="text-sm text-steel">
                    {order.target_city}, {order.target_country}
                  </span>
                  <StatusBadge value={order.status} />
                  <StatusBadge value={latestPaymentStatus(order)} />
                  <span className="text-sm font-medium text-ink">{formatCurrency(Number(order.budget_amount), order.currency)}</span>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-md border border-dashed border-slate-300 p-6 text-sm text-steel">No campaign orders have been created.</div>
        )}
      </section>
    </AppShell>
  );
}
