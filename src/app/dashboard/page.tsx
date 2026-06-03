import type { Route } from "next";
import Link from "next/link";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { MetricCard } from "@/components/metric-card";
import { StatusBadge } from "@/components/status-badge";
import { requireProfile } from "@/lib/auth";
import { getMyAdvertiser } from "@/lib/data/advertisers";
import { getOrderMetrics, listMyOrders, type OrderMetrics } from "@/lib/data/orders";

const NEW_ORDER_ROUTE = "/orders/new" as Route;
const ORDERS_ROUTE = "/orders" as Route;
const PROFILE_ROUTE = "/profile" as Route;

function orderRoute(orderId: string): Route {
  return `/orders/${orderId}` as Route;
}

function formatCurrency(value: number, currency = "CAD") {
  return new Intl.NumberFormat("en-CA", { currency, style: "currency" }).format(value);
}

function totalMetrics(metrics: OrderMetrics[]): OrderMetrics {
  return metrics.reduce(
    (totals, metric) => ({
      impressions: totals.impressions + metric.impressions,
      clicks: totals.clicks + metric.clicks,
      leads: totals.leads + metric.leads,
      spendAmount: totals.spendAmount + metric.spendAmount
    }),
    { impressions: 0, clicks: 0, leads: 0, spendAmount: 0 }
  );
}

export default async function DashboardPage() {
  const profile = await requireProfile();
  const advertiser = await getMyAdvertiser(profile.id);
  const orders = await listMyOrders(profile.id);
  const metrics = totalMetrics(await Promise.all(orders.map((order) => getOrderMetrics(order.id))));
  const recentOrders = orders.slice(0, 5);
  const committedBudget = orders.reduce((sum, order) => sum + Number(order.budget_amount), 0);

  return (
    <AppShell profile={profile}>
      <div className="grid gap-6">
        <section className="flex flex-col gap-4 rounded-lg bg-white p-6 shadow-sm md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm font-medium text-steel">Advertiser dashboard</p>
            <h1 className="mt-2 text-2xl font-semibold text-ink">{advertiser?.company_name ?? profile.display_name ?? profile.email}</h1>
            <div className="mt-4 flex flex-wrap gap-2 text-sm text-steel">
              {advertiser ? (
                <>
                  <span className="rounded-full bg-mist px-3 py-1">{advertiser.city}</span>
                  <span className="rounded-full bg-mist px-3 py-1">{advertiser.service_type}</span>
                  <StatusBadge value={advertiser.verification_status} />
                </>
              ) : (
                <span className="rounded-full bg-amber-100 px-3 py-1 font-medium text-amber-800">Profile needed</span>
              )}
            </div>
          </div>
          <Link className="inline-flex min-h-11 items-center justify-center rounded-md bg-moss px-4 py-2 font-medium text-white transition hover:bg-ink" href={advertiser ? NEW_ORDER_ROUTE : PROFILE_ROUTE}>
            {advertiser ? "Create order" : "Complete profile"}
          </Link>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard label="Orders" value={orders.length} />
          <MetricCard label="Committed budget" value={formatCurrency(committedBudget)} />
          <MetricCard label="Impressions" value={metrics.impressions.toLocaleString("en-CA")} />
          <MetricCard label="Leads" value={metrics.leads.toLocaleString("en-CA")} />
        </section>

        <section className="rounded-lg bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-lg font-semibold text-ink">Recent orders</h2>
            <Link className="text-sm font-medium text-moss hover:text-ink" href={ORDERS_ROUTE}>
              View all
            </Link>
          </div>

          {recentOrders.length > 0 ? (
            <div className="mt-5 divide-y divide-slate-200">
              {recentOrders.map((order) => (
                <Link className="grid rounded-md px-3 py-4 transition hover:bg-mist/60 sm:grid-cols-[1fr_auto_auto] sm:items-center" href={orderRoute(order.id)} key={order.id}>
                  <div>
                    <p className="font-medium text-ink">{order.title}</p>
                    <p className="mt-1 text-sm text-steel">
                      {order.target_city} · {order.service_type}
                    </p>
                  </div>
                  <StatusBadge value={order.status} />
                  <span className="text-sm font-medium text-ink">{formatCurrency(Number(order.budget_amount), order.currency)}</span>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-5">
              <EmptyState
                action={advertiser ? { href: NEW_ORDER_ROUTE, label: "Create first order" } : { href: PROFILE_ROUTE, label: "Complete profile" }}
                description={
                  advertiser
                    ? "Create a campaign order to choose targeting, budget, creative, and submit it for payment and admin review."
                    : "Complete the company profile first so orders have an advertiser record for review and matching."
                }
                title={advertiser ? "No campaign orders yet" : "Company profile required"}
              />
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
