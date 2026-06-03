import type { Route } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, BarChart3, CreditCard, MapPinned, ShieldCheck } from "lucide-react";

const LOGIN_ROUTE = "/login" as Route;
const ADMIN_LOGIN_ROUTE = "/login?role=admin&message=Sign%20in%20with%20the%20admin%20test%20account." as Route;

const workflow = [
  { label: "Company profile", value: "Verified service record", icon: BadgeCheck },
  { label: "Campaign order", value: "City, service, context", icon: MapPinned },
  { label: "Payment", value: "Mock now, Stripe-ready", icon: CreditCard },
  { label: "Review", value: "Admin approval trail", icon: ShieldCheck }
];

const queueRows = [
  { advertiser: "North Shore Builders", city: "Vancouver", service: "Construction Build", status: "Active" },
  { advertiser: "Permit Studio Co.", city: "Toronto", service: "Architectural Design", status: "Pending review" },
  { advertiser: "Harbor Private Lending", city: "Seattle", service: "Private Lending", status: "Paid" }
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#f7f9fa] text-ink">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <Link className="text-base font-semibold transition hover:text-moss" href={"/" as Route}>
            AI Builder Ads
          </Link>
          <nav aria-label="Public navigation" className="flex flex-wrap items-center gap-2 text-sm">
            <Link className="inline-flex min-h-11 items-center rounded-md px-3 py-2 font-medium text-steel transition hover:bg-mist hover:text-ink" href={LOGIN_ROUTE}>
              Advertiser login
            </Link>
            <Link className="inline-flex min-h-11 items-center rounded-md border border-slate-300 px-3 py-2 font-medium text-ink transition hover:border-moss hover:text-moss" href={ADMIN_LOGIN_ROUTE}>
              Admin console
            </Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:min-h-[calc(100vh-73px)] lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:py-12">
        <div className="max-w-2xl">
          <p className="inline-flex rounded-full bg-mist px-3 py-1 text-sm font-medium text-steel">Advertiser onboarding, payment, review, and matching readiness</p>
          <h1 className="mt-6 text-5xl font-semibold leading-tight text-ink sm:text-6xl">AI Builder Ads</h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-steel">
            A commercial advertising operations layer for real estate development services. Advertisers can onboard, pay, and submit campaigns while admins control approval before ads reach city and project content.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-moss px-5 py-3 font-medium text-white transition hover:bg-ink" href={LOGIN_ROUTE}>
              Open advertiser portal
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link className="inline-flex min-h-11 items-center justify-center rounded-md border border-slate-300 bg-white px-5 py-3 font-medium text-ink transition hover:border-moss hover:text-moss" href={ADMIN_LOGIN_ROUTE}>
              Review as admin
            </Link>
          </div>

          <dl className="mt-10 grid gap-4 sm:grid-cols-3">
            <div>
              <dt className="text-sm font-medium text-steel">Serving contexts</dt>
              <dd className="mt-1 text-2xl font-semibold text-ink">5</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-steel">Order states</dt>
              <dd className="mt-1 text-2xl font-semibold text-ink">11</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-steel">Access model</dt>
              <dd className="mt-1 text-2xl font-semibold text-ink">RLS</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-medium text-steel">Operations console</p>
              <h2 className="mt-1 text-xl font-semibold text-ink">Campaign review queue</h2>
            </div>
            <span className="inline-flex rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-800">Commercial flow ready</span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {workflow.map((item) => {
              const Icon = item.icon;
              return (
                <div className="rounded-md border border-slate-200 bg-mist/40 p-3" key={item.label}>
                  <Icon aria-hidden="true" className="h-4 w-4 text-moss" />
                  <p className="mt-3 text-sm font-medium text-ink">{item.label}</p>
                  <p className="mt-1 text-xs leading-5 text-steel">{item.value}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-5 overflow-hidden rounded-md border border-slate-200">
            <div className="hidden grid-cols-[1fr_120px_150px_120px] gap-4 bg-mist px-4 py-3 text-sm font-medium text-steel md:grid">
              <span>Advertiser</span>
              <span>City</span>
              <span>Service</span>
              <span>Status</span>
            </div>
            <div className="divide-y divide-slate-200">
              {queueRows.map((row) => (
                <div className="grid gap-2 px-4 py-4 text-sm md:grid-cols-[1fr_120px_150px_120px] md:gap-4" key={`${row.advertiser}-${row.status}`}>
                  <span className="min-w-0 break-words font-medium text-ink">{row.advertiser}</span>
                  <span className="text-steel">
                    <span className="font-medium text-ink md:hidden">City: </span>
                    {row.city}
                  </span>
                  <span className="text-steel">
                    <span className="font-medium text-ink md:hidden">Service: </span>
                    {row.service}
                  </span>
                  <span className="font-medium text-moss">{row.status}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 grid gap-4 rounded-md bg-ink p-5 text-white sm:grid-cols-[1fr_auto] sm:items-center">
            <div>
              <p className="text-sm font-medium text-slate-300">Matching signal</p>
              <p className="mt-1 text-lg font-semibold">Country, city, service type, content context, project type, budget, CTR, and delivery window.</p>
            </div>
            <div className="flex items-center gap-2 rounded-md bg-white px-3 py-2 text-sm font-medium text-ink">
              <BarChart3 aria-hidden="true" className="h-4 w-4 text-moss" />
              Ranked ads
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
