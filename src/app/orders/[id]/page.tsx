import type { Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cancelOrderAction, duplicateOrderAction, submitDraftOrderAction } from "@/app/actions/orders";
import { AdPreview } from "@/components/ad-preview";
import { AppShell } from "@/components/app-shell";
import { MetricCard } from "@/components/metric-card";
import { StatusBadge } from "@/components/status-badge";
import { SubmitButton } from "@/components/submit-button";
import { requireProfile } from "@/lib/auth";
import { getOrderMetrics, getMyOrder } from "@/lib/data/orders";
import { getPaymentForOrder } from "@/lib/data/payments";

type OrderDetailPageProps = {
  params: Promise<{ id: string }>;
};

const ORDERS_ROUTE = "/orders" as Route;

function orderPaymentRoute(orderId: string): Route {
  return `/orders/${orderId}/payment` as Route;
}

function formatCurrency(value: number, currency = "CAD") {
  return new Intl.NumberFormat("en-CA", { currency, style: "currency" }).format(value);
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const profile = await requireProfile();
  const { id } = await params;
  const order = await getMyOrder(profile.id, id);

  if (!order) {
    notFound();
  }

  const [metrics, payment] = await Promise.all([getOrderMetrics(order.id), getPaymentForOrder(profile.id, order.id)]);
  const canSubmitDraft = order.status === "draft";
  const canPay = order.status === "unpaid" || order.status === "payment_processing";
  const canCancel = order.status === "unpaid";
  const paymentStatus = payment?.status ?? (order.status === "draft" ? "draft" : "unpaid");

  return (
    <AppShell profile={profile}>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <section className="rounded-lg bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <Link className="text-sm font-medium text-moss hover:text-ink" href={ORDERS_ROUTE}>
                Orders
              </Link>
              <h1 className="mt-2 text-2xl font-semibold text-ink">{order.title}</h1>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <StatusBadge value={order.status} />
                <StatusBadge value={paymentStatus} />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {canSubmitDraft ? (
                <form action={submitDraftOrderAction}>
                  <input name="order_id" type="hidden" value={order.id} />
                  <SubmitButton className="rounded-md bg-moss px-4 py-2 text-sm font-medium text-white transition hover:bg-ink" pendingLabel="Submitting...">
                    Submit to payment
                  </SubmitButton>
                </form>
              ) : canPay ? (
                <Link className="inline-flex min-h-11 items-center rounded-md bg-moss px-4 py-2 text-sm font-medium text-white transition hover:bg-ink" href={orderPaymentRoute(order.id)}>
                  Pay
                </Link>
              ) : null}
              {canCancel ? (
                <form action={cancelOrderAction}>
                  <input name="order_id" type="hidden" value={order.id} />
                  <SubmitButton className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-ink transition hover:border-red-300 hover:text-red-700" pendingLabel="Cancelling...">
                    Cancel
                  </SubmitButton>
                </form>
              ) : null}
              <form action={duplicateOrderAction}>
                <input name="order_id" type="hidden" value={order.id} />
                <SubmitButton className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-ink transition hover:border-moss hover:text-moss" pendingLabel="Duplicating...">
                  Duplicate
                </SubmitButton>
              </form>
            </div>
          </div>
        </section>

        <section className="grid gap-6">
          <AdPreview
            creativeAssetUrl={order.creative_asset_url}
            ctaLabel={order.cta_label}
            description={order.description}
            targetUrl={order.target_url}
            title={order.title}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <MetricCard label="Impressions" value={metrics.impressions.toLocaleString("en-CA")} />
            <MetricCard label="Clicks" value={metrics.clicks.toLocaleString("en-CA")} />
            <MetricCard label="Leads" value={metrics.leads.toLocaleString("en-CA")} />
          </div>

          <section className="rounded-lg bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-ink">Targeting</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-medium text-steel">Location</dt>
                <dd className="mt-1 text-ink">
                  {order.target_city}, {order.target_country}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-steel">Service type</dt>
                <dd className="mt-1 text-ink">{order.service_type}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-steel">Content contexts</dt>
                <dd className="mt-2 flex flex-wrap gap-2">
                  {order.content_contexts.map((context) => (
                    <span className="rounded-full bg-mist px-3 py-1 text-sm text-steel" key={context}>
                      {context}
                    </span>
                  ))}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-steel">Project types</dt>
                <dd className="mt-2 flex flex-wrap gap-2">
                  {order.project_types.map((projectType) => (
                    <span className="rounded-full bg-mist px-3 py-1 text-sm text-steel" key={projectType}>
                      {projectType}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </section>
        </section>

        <aside className="grid gap-6 self-start">
          <section className="rounded-lg bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-ink">Order summary</h2>
            <dl className="mt-4 grid gap-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-steel">Duration</dt>
                <dd className="font-medium text-ink">{order.duration_days} days</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-steel">Budget</dt>
                <dd className="font-medium text-ink">{formatCurrency(Number(order.budget_amount), order.currency)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-steel">Payment</dt>
                <dd>
                  <StatusBadge value={paymentStatus} />
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-steel">Spend</dt>
                <dd className="font-medium text-ink">{formatCurrency(metrics.spendAmount, order.currency)}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-lg bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-ink">Status timeline</h2>
            <div className="mt-4 grid gap-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-steel">Payment</span>
                <StatusBadge value={paymentStatus} />
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-steel">Admin review</span>
                <StatusBadge value={order.status} />
              </div>
              {order.review_reason ? <p className="rounded-md bg-red-50 p-3 text-red-800">{order.review_reason}</p> : null}
            </div>
          </section>

          <section className="rounded-lg bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-ink">Invoice</h2>
            <dl className="mt-4 grid gap-3 text-sm">
              <div>
                <dt className="font-medium text-steel">Name</dt>
                <dd className="mt-1 text-ink">{order.invoice_name}</dd>
              </div>
              <div>
                <dt className="font-medium text-steel">Email</dt>
                <dd className="mt-1 break-words text-ink">{order.invoice_email}</dd>
              </div>
              <div>
                <dt className="font-medium text-steel">Address</dt>
                <dd className="mt-1 whitespace-pre-wrap text-ink">{order.invoice_address}</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
