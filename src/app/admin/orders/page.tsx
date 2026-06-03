import type { Route } from "next";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { StatusBadge } from "@/components/status-badge";
import { requireAdmin } from "@/lib/auth";
import { listAllOrders, type AdminOrderListItem } from "@/lib/data/admin";
import type { OrderStatus } from "@/lib/types";

type AdminOrdersPageProps = {
  searchParams?: Promise<{ status?: string | string[] }>;
};

const orderStatuses = [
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

const filterOptions = ["all", ...orderStatuses] as const;
type StatusFilter = (typeof filterOptions)[number];

function adminOrderRoute(orderId: string): Route {
  return `/admin/orders/${orderId}` as Route;
}

function formatCurrency(value: number, currency: string) {
  return new Intl.NumberFormat("en-CA", { currency, style: "currency" }).format(value);
}

function latestPaymentStatus(order: AdminOrderListItem) {
  return order.payments[0]?.status ?? "unpaid";
}

function getSelectedStatus(searchParams?: { status?: string | string[] }): StatusFilter {
  const rawStatus = searchParams?.status;
  const status = Array.isArray(rawStatus) ? rawStatus[0] : rawStatus;

  if (!status || status === "all") {
    return "all";
  }

  return orderStatuses.includes(status as OrderStatus) ? (status as OrderStatus) : "all";
}

function statusFilterRoute(status: StatusFilter): Route {
  return status === "all" ? "/admin/orders" : (`/admin/orders?status=${status}` as Route);
}

function statusFilterLabel(status: StatusFilter): string {
  return status === "all" ? "All" : status.replaceAll("_", " ");
}

export default async function AdminOrdersPage({ searchParams }: AdminOrdersPageProps) {
  const profile = await requireAdmin();
  const selectedStatus = getSelectedStatus(await searchParams);
  const orders = await listAllOrders();
  const filteredOrders = selectedStatus === "all" ? orders : orders.filter((order) => order.status === selectedStatus);

  return (
    <AppShell profile={profile}>
      <section className="rounded-lg bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5">
          <div>
            <p className="text-sm font-medium text-steel">Admin</p>
            <h1 className="mt-2 text-2xl font-semibold text-ink">Orders</h1>
          </div>
          <nav aria-label="Order status filters" className="flex flex-wrap gap-2">
            {filterOptions.map((status) => {
              const isSelected = status === selectedStatus;

              return (
                <Link
                  aria-current={isSelected ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center rounded-full px-3 py-1.5 text-sm font-medium capitalize transition ${
                    isSelected ? "bg-ink text-white" : "bg-mist text-steel hover:bg-slate-200 hover:text-ink"
                  }`}
                  href={statusFilterRoute(status)}
                  key={status}
                >
                  {statusFilterLabel(status)}
                </Link>
              );
            })}
          </nav>
        </div>

        {filteredOrders.length > 0 ? (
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
              {filteredOrders.map((order) => (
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
          <div className="mt-6">
            <EmptyState
              action={{ href: "/admin/orders" as Route, label: "Show all orders" }}
              description={
                orders.length > 0
                  ? "Try another status filter to inspect the broader queue."
                  : "Orders created by advertisers will appear here after they start the campaign order flow."
              }
              title={orders.length > 0 ? "No orders match this filter" : "No campaign orders yet"}
            />
          </div>
        )}
      </section>
    </AppShell>
  );
}
