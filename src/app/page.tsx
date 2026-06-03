import Link from "next/link";
import type { Route } from "next";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-mist px-6 py-10">
      <section className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_420px]">
        <div className="flex min-h-[540px] flex-col justify-between rounded-lg bg-ink p-10 text-white">
          <div>
            <p className="text-sm uppercase tracking-widest text-gold">AI Builder Ads</p>
            <h1 className="mt-6 max-w-3xl text-5xl font-semibold leading-tight">
              Advertiser self-onboarding for real estate development services.
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-slate-200">
              Register, create targeted ad orders, complete payment, and send campaigns through admin review before they appear in property and development content.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link className="rounded-md bg-white px-5 py-3 text-center font-medium text-ink" href={"/login" as Route}>
              Advertiser login
            </Link>
            <Link className="rounded-md border border-white/40 px-5 py-3 text-center font-medium text-white" href={"/login?role=admin&message=Sign%20in%20with%20the%20admin%20test%20account." as Route}>
              Admin console
            </Link>
          </div>
        </div>
        <div className="rounded-lg bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold">Demo path</h2>
          <ol className="mt-5 space-y-4 text-sm text-steel">
            {[
              "Advertiser signs in and completes company profile.",
              "Advertiser creates a city and service targeted ad order.",
              "Mock payment records a paid transaction.",
              "Order moves to pending review.",
              "Admin reviews, approves, and activates the campaign."
            ].map((item, index) => (
              <li className="flex gap-3" key={item}>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-moss text-xs font-semibold text-white">
                  {index + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
