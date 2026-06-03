import type { Route } from "next";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { MetricCard } from "@/components/metric-card";
import { StatusBadge } from "@/components/status-badge";
import { requireAdmin } from "@/lib/auth";
import { listAllOrders } from "@/lib/data/admin";
import type { OrderStatus } from "@/lib/types";

const ADMIN_ADVERTISERS_ROUTE = "/admin/advertisers" as Route;
const ADMIN_ORDERS_ROUTE = "/admin/orders" as Route;

const trackedStatuses = ["pending_review", "active", "rejected", "paused"] satisfies OrderStatus[];

function adminOrderRoute(orderId: string): Route {
  return `/admin/orders/${orderId}` as Route;
}

export default async function AdminOverviewPage() {
  const profile = await requireAdmin();
  const orders = await listAllOrders();
  const counts = Object.fromEntries(trackedStatuses.map((status) => [status, orders.filter((order) => order.status === status).length])) as Record<
    (typeof trackedStatuses)[number],
    number
  >;
  const reviewQueue = orders.filter((order) => order.status === "pending_review");
  const recentOrders = orders.slice(0, 6);

  return (
    <AppShell profile={profile}>
      <div className="grid gap-6">
        <section className="rounded-lg bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-steel">Admin console</p>
          <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold text-ink">Review overview</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-steel">
                Track orders waiting for review and campaigns currently serving or held by moderation.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link className="inline-flex min-h-11 items-center rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-ink transition hover:border-moss hover:text-moss" href={ADMIN_ADVERTISERS_ROUTE}>
                Advertisers
              </Link>
              <Link className="inline-flex min-h-11 items-center rounded-md bg-moss px-4 py-2 text-sm font-medium text-white transition hover:bg-ink" href={ADMIN_ORDERS_ROUTE}>
                Orders
              </Link>
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Pending review" value={counts.pending_review} />
          <MetricCard label="Active" value={counts.active} />
          <MetricCard label="Rejected" value={counts.rejected} />
          <MetricCard label="Paused" value={counts.paused} />
        </section>

        <section className="rounded-lg bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-ink">Review queue</h2>
              <p className="mt-1 text-sm text-steel">Orders awaiting admin approval or rejection.</p>
            </div>
            <Link className="inline-flex min-h-11 items-center text-sm font-medium text-moss hover:text-ink" href={`${ADMIN_ORDERS_ROUTE}?status=pending_review` as Route}>
              Open queue
            </Link>
          </div>

          {reviewQueue.length > 0 ? (
            <div className="mt-5 divide-y divide-slate-200">
              {reviewQueue.map((order) => (
                <Link className="grid rounded-md px-3 py-4 transition hover:bg-mist/60 sm:grid-cols-[1fr_auto_auto] sm:items-center" href={adminOrderRoute(order.id)} key={order.id}>
                  <div>
                    <p className="font-medium text-ink">{order.title}</p>
                    <p className="mt-1 text-sm text-steel">{order.advertiser?.company_name ?? "Unknown advertiser"}</p>
                  </div>
                  <StatusBadge value={order.status} />
                  <span className="text-sm text-steel">
                    {order.target_city}, {order.target_country}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-5">
              <EmptyState
                description="Paid orders that require moderation will appear here. Use the full orders view to inspect active, paused, rejected, and ended campaigns."
                title="Review queue is clear"
              />
            </div>
          )}
        </section>

        <section className="rounded-lg bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold text-ink">Recent orders</h2>
            <Link className="inline-flex min-h-11 items-center text-sm font-medium text-moss hover:text-ink" href={ADMIN_ORDERS_ROUTE}>
              View all
            </Link>
          </div>

          {recentOrders.length > 0 ? (
            <div className="mt-5 divide-y divide-slate-200">
              {recentOrders.map((order) => (
                <Link className="grid rounded-md px-3 py-4 transition hover:bg-mist/60 sm:grid-cols-[1fr_auto_auto] sm:items-center" href={adminOrderRoute(order.id)} key={order.id}>
                  <div>
                    <p className="font-medium text-ink">{order.title}</p>
                    <p className="mt-1 text-sm text-steel">{order.advertiser?.company_name ?? "Unknown advertiser"}</p>
                  </div>
                  <StatusBadge value={order.status} />
                  <span className="text-sm text-steel">
                    {order.target_city}, {order.target_country}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-5">
              <EmptyState
                action={{ href: ADMIN_ORDERS_ROUTE, label: "Open orders" }}
                description="Orders created by advertisers will appear here with their advertiser, payment, targeting, and review status."
                title="No orders have been created"
              />
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
