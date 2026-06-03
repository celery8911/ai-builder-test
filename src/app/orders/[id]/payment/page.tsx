import type { Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { completeMockPaymentAction } from "@/app/actions/payments";
import { AppShell } from "@/components/app-shell";
import { SubmitButton } from "@/components/submit-button";
import { StatusBadge } from "@/components/status-badge";
import { requireProfile } from "@/lib/auth";
import { getMyOrder } from "@/lib/data/orders";
import { getPaymentForOrder } from "@/lib/data/payments";

type PaymentPageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ error?: string | string[] }>;
};

function orderRoute(orderId: string): Route {
  return `/orders/${orderId}` as Route;
}

function getError(searchParams?: { error?: string | string[] }): string | null {
  const error = searchParams?.error;
  if (Array.isArray(error)) return error[0] ?? null;
  return error ?? null;
}

function formatCurrency(value: number, currency: string) {
  return new Intl.NumberFormat("en-CA", { currency, style: "currency" }).format(value);
}

export default async function PaymentPage({ params, searchParams }: PaymentPageProps) {
  const profile = await requireProfile();
  const { id } = await params;
  const order = await getMyOrder(profile.id, id);
  const error = getError(await searchParams);

  if (!order) {
    notFound();
  }

  const payment = await getPaymentForOrder(profile.id, order.id);
  const canPay = order.status === "unpaid" || order.status === "payment_processing";

  return (
    <AppShell profile={profile}>
      <section className="mx-auto max-w-3xl rounded-lg bg-white p-6 shadow-sm">
        <Link className="text-sm font-medium text-moss hover:text-ink" href={orderRoute(order.id)}>
          Order detail
        </Link>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-medium text-steel">Mock payment</p>
            <h1 className="mt-2 text-2xl font-semibold text-ink">{order.title}</h1>
          </div>
          <StatusBadge value={payment?.status ?? order.status} />
        </div>

        {error ? (
          <p className="mt-5 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-800">
            {error}
          </p>
        ) : null}

        <dl className="mt-6 divide-y divide-slate-200 rounded-md border border-slate-200">
          <div className="flex justify-between gap-4 px-4 py-3">
            <dt className="text-steel">Advertiser invoice</dt>
            <dd className="text-right font-medium text-ink">{order.invoice_name}</dd>
          </div>
          <div className="flex justify-between gap-4 px-4 py-3">
            <dt className="text-steel">Duration</dt>
            <dd className="text-right font-medium text-ink">{order.duration_days} days</dd>
          </div>
          <div className="flex justify-between gap-4 px-4 py-3">
            <dt className="text-steel">Target</dt>
            <dd className="text-right font-medium text-ink">
              {order.target_city}, {order.target_country}
            </dd>
          </div>
          <div className="flex justify-between gap-4 px-4 py-3">
            <dt className="text-steel">Total</dt>
            <dd className="text-right text-lg font-semibold text-ink">{formatCurrency(Number(order.budget_amount), order.currency)}</dd>
          </div>
        </dl>

        {canPay ? (
          <form action={completeMockPaymentAction} className="mt-6">
            <input name="order_id" type="hidden" value={order.id} />
            <SubmitButton className="w-full rounded-md bg-moss px-5 py-3 font-medium text-white transition hover:bg-ink" pendingLabel="Processing payment...">
              Complete mock payment
            </SubmitButton>
          </form>
        ) : (
          <div className="mt-6 rounded-md bg-mist p-4 text-sm text-steel">
            This order is no longer waiting for payment.
          </div>
        )}
      </section>
    </AppShell>
  );
}
