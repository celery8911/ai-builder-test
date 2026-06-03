import type { Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { approveOrderAction, pauseOrderAction, rejectOrderAction, updateOrderStatusAction } from "@/app/actions/admin";
import { AdPreview } from "@/components/ad-preview";
import { AppShell } from "@/components/app-shell";
import { StatusBadge } from "@/components/status-badge";
import { SubmitButton } from "@/components/submit-button";
import { requireAdmin } from "@/lib/auth";
import { getAdminOrder } from "@/lib/data/admin";
import type { OrderStatus } from "@/lib/types";

type AdminOrderDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ error?: string | string[] }>;
};

const ADMIN_ORDERS_ROUTE = "/admin/orders" as Route;

const operationalOrderStatuses = ["paused", "ended"] satisfies OrderStatus[];

function formatCurrency(value: number, currency: string) {
  return new Intl.NumberFormat("en-CA", { currency, style: "currency" }).format(value);
}

function formatDateTime(value: string | null) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en-CA", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function getError(searchParams?: { error?: string | string[] }): string | null {
  const error = searchParams?.error;
  if (Array.isArray(error)) return error[0] ?? null;
  return error ?? null;
}

export default async function AdminOrderDetailPage({ params, searchParams }: AdminOrderDetailPageProps) {
  const profile = await requireAdmin();
  const { id } = await params;
  const order = await getAdminOrder(id);
  const error = getError(await searchParams);

  if (!order) {
    notFound();
  }

  const advertiser = order.advertiser;
  const payment = order.payments[0] ?? null;
  const paymentStatus = payment?.status ?? "unpaid";

  return (
    <AppShell profile={profile}>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="rounded-lg bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <Link className="text-sm font-medium text-moss hover:text-ink" href={ADMIN_ORDERS_ROUTE}>
                Orders
              </Link>
              <h1 className="mt-2 text-2xl font-semibold text-ink">{order.title}</h1>
              <div className="mt-4 flex flex-wrap gap-2">
                <StatusBadge value={order.status} />
                <StatusBadge value={paymentStatus} />
              </div>
            </div>
            <div className="text-sm text-steel sm:text-right">
              <p>{formatCurrency(Number(order.budget_amount), order.currency)}</p>
              <p className="mt-1">{order.duration_days} day campaign</p>
            </div>
          </div>
          {error ? <p className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-800">{error}</p> : null}
        </section>

        <section className="grid gap-6">
          <AdPreview
            creativeAssetUrl={order.creative_asset_url}
            ctaLabel={order.cta_label}
            description={order.description}
            targetUrl={order.target_url}
            title={order.title}
          />

          <section className="rounded-lg bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-ink">Advertiser profile</h2>
            {advertiser ? (
              <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-medium text-steel">Company</dt>
                  <dd className="mt-1 text-ink">{advertiser.company_name}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-steel">Verification</dt>
                  <dd className="mt-1">
                    <StatusBadge value={advertiser.verification_status} />
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-steel">Contact</dt>
                  <dd className="mt-1 text-ink">{advertiser.contact_name}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-steel">Email</dt>
                  <dd className="mt-1 break-words text-ink">{advertiser.email}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-steel">Location</dt>
                  <dd className="mt-1 text-ink">
                    {advertiser.city}, {advertiser.country}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-steel">Service</dt>
                  <dd className="mt-1 text-ink">{advertiser.service_type}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-sm font-medium text-steel">Intro</dt>
                  <dd className="mt-1 whitespace-pre-wrap text-ink">{advertiser.company_intro}</dd>
                </div>
              </dl>
            ) : (
              <p className="mt-4 rounded-md border border-dashed border-slate-300 p-4 text-sm text-steel">The advertiser profile could not be loaded.</p>
            )}
          </section>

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

          <section className="rounded-lg bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-ink">Review history</h2>
            {order.reviews.length > 0 ? (
              <div className="mt-4 divide-y divide-slate-200">
                {order.reviews.map((review) => (
                  <article className="py-4" key={review.id}>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="font-medium capitalize text-ink">{review.action.replaceAll("_", " ")}</p>
                        <p className="mt-1 text-sm text-steel">
                          {review.admin?.display_name ?? review.admin?.email ?? "Admin"} · {formatDateTime(review.created_at)}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge value={review.from_status} />
                        <span className="text-sm text-steel">to</span>
                        <StatusBadge value={review.to_status} />
                      </div>
                    </div>
                    {review.reason ? <p className="mt-3 rounded-md bg-mist p-3 text-sm text-steel">{review.reason}</p> : null}
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-md border border-dashed border-slate-300 p-4 text-sm text-steel">No admin review actions have been recorded.</p>
            )}
          </section>
        </section>

        <aside className="grid gap-6 self-start">
          <section className="rounded-lg bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-ink">Review actions</h2>
            <div className="mt-4 grid gap-3">
              <form action={approveOrderAction}>
                <input name="order_id" type="hidden" value={order.id} />
                <SubmitButton className="w-full rounded-md bg-moss px-4 py-2 text-sm font-medium text-white transition hover:bg-ink" pendingLabel="Approving...">
                  Approve and activate
                </SubmitButton>
              </form>

              <form action={rejectOrderAction} className="rounded-md border border-slate-200 p-3">
                <input name="order_id" type="hidden" value={order.id} />
                <label className="block">
                  <span className="text-sm font-medium text-steel">Rejection reason</span>
                  <textarea className="mt-2 min-h-24 w-full rounded-md border px-3 py-2 text-sm" name="reason" required />
                </label>
                <SubmitButton className="mt-3 w-full rounded-md border border-red-200 px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50" pendingLabel="Rejecting...">
                  Reject order
                </SubmitButton>
              </form>

              <form action={pauseOrderAction} className="rounded-md border border-slate-200 p-3">
                <input name="order_id" type="hidden" value={order.id} />
                <label className="block">
                  <span className="text-sm font-medium text-steel">Pause note</span>
                  <input className="mt-2 w-full rounded-md border px-3 py-2 text-sm" name="reason" />
                </label>
                <SubmitButton className="mt-3 w-full rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-ink transition hover:border-moss hover:text-moss" pendingLabel="Pausing...">
                  Pause order
                </SubmitButton>
              </form>

              <form action={updateOrderStatusAction} className="rounded-md border border-slate-200 p-3">
                <input name="order_id" type="hidden" value={order.id} />
                <label className="block">
                  <span className="text-sm font-medium text-steel">Manual operational status</span>
                  <select
                    className="mt-2 w-full rounded-md border px-3 py-2 text-sm"
                    defaultValue={(operationalOrderStatuses as readonly string[]).includes(order.status) ? order.status : "paused"}
                    name="status"
                    required
                  >
                    {operationalOrderStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status.replaceAll("_", " ")}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="mt-3 block">
                  <span className="text-sm font-medium text-steel">Reason</span>
                  <input className="mt-2 w-full rounded-md border px-3 py-2 text-sm" name="reason" />
                </label>
                <SubmitButton className="mt-3 w-full rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-ink transition hover:border-moss hover:text-moss" pendingLabel="Updating...">
                  Update status
                </SubmitButton>
              </form>
            </div>
          </section>

          <section className="rounded-lg bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-ink">Payment status</h2>
            <dl className="mt-4 grid gap-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-steel">Status</dt>
                <dd>
                  <StatusBadge value={paymentStatus} />
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-steel">Amount</dt>
                <dd className="font-medium text-ink">{payment ? formatCurrency(Number(payment.amount), payment.currency) : formatCurrency(Number(order.budget_amount), order.currency)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-steel">Provider</dt>
                <dd className="font-medium text-ink">{payment?.provider ?? "mock"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-steel">Paid at</dt>
                <dd className="text-right font-medium text-ink">{formatDateTime(payment?.paid_at ?? null)}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-lg bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-ink">Serving window</h2>
            <dl className="mt-4 grid gap-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-steel">Starts</dt>
                <dd className="text-right font-medium text-ink">{formatDateTime(order.starts_at)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-steel">Ends</dt>
                <dd className="text-right font-medium text-ink">{formatDateTime(order.ends_at)}</dd>
              </div>
              {order.review_reason ? <p className="rounded-md bg-red-50 p-3 text-red-800">{order.review_reason}</p> : null}
            </dl>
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
