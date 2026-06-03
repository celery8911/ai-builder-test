import { redirect } from "next/navigation";
import { createOrderAction } from "@/app/actions/orders";
import { AppShell } from "@/components/app-shell";
import { SubmitButton } from "@/components/submit-button";
import { requireProfile } from "@/lib/auth";
import { cities, contentContexts, countries, durationOptions, projectTypes, serviceTypes } from "@/lib/constants";
import { getMyAdvertiser } from "@/lib/data/advertisers";

type NewOrderPageProps = {
  searchParams?: Promise<{ error?: string | string[] }>;
};

function getError(searchParams?: { error?: string | string[] }): string | null {
  const error = searchParams?.error;
  if (Array.isArray(error)) return error[0] ?? null;
  return error ?? null;
}

export default async function NewOrderPage({ searchParams }: NewOrderPageProps) {
  const profile = await requireProfile();
  const advertiser = await getMyAdvertiser(profile.id);
  const error = getError(await searchParams);

  if (!advertiser) {
    redirect("/profile");
  }

  return (
    <AppShell profile={profile}>
      <form action={createOrderAction} className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="rounded-lg bg-white p-6 shadow-sm lg:col-span-2">
          <p className="text-sm font-medium text-steel">New order</p>
          <h1 className="mt-2 text-2xl font-semibold text-ink">Create a campaign order</h1>
          {error ? (
            <p className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-800">
              {error}
            </p>
          ) : null}
        </section>

        <section className="grid gap-5">
          <div className="rounded-lg bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-ink">Creative</h2>
            <div className="mt-5 grid gap-4">
              <label className="block">
                <span className="text-sm font-medium text-steel">Title</span>
                <input className="mt-2 w-full rounded-md border px-3 py-2" maxLength={120} name="title" required />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-steel">Description</span>
                <textarea className="mt-2 min-h-28 w-full rounded-md border px-3 py-2" maxLength={500} name="description" required />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-sm font-medium text-steel">CTA label</span>
                  <input className="mt-2 w-full rounded-md border px-3 py-2" defaultValue="Learn more" maxLength={40} name="cta_label" required />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-steel">Target URL</span>
                  <input className="mt-2 w-full rounded-md border px-3 py-2" name="target_url" required type="url" />
                </label>
              </div>
              <label className="block">
                <span className="text-sm font-medium text-steel">Creative asset URL</span>
                <input className="mt-2 w-full rounded-md border px-3 py-2" name="creative_asset_url" type="url" />
              </label>
            </div>
          </div>

          <div className="rounded-lg bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-ink">Targeting</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-steel">Country</span>
                <select className="mt-2 w-full rounded-md border px-3 py-2" defaultValue={advertiser.country} name="target_country" required>
                  {countries.map((country) => (
                    <option key={country}>{country}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-sm font-medium text-steel">City</span>
                <select className="mt-2 w-full rounded-md border px-3 py-2" defaultValue={advertiser.city} name="target_city" required>
                  {cities.map((city) => (
                    <option key={city}>{city}</option>
                  ))}
                </select>
              </label>
              <label className="block sm:col-span-2">
                <span className="text-sm font-medium text-steel">Service type</span>
                <select className="mt-2 w-full rounded-md border px-3 py-2" defaultValue={advertiser.service_type} name="service_type" required>
                  {serviceTypes.map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </select>
              </label>
            </div>

            <fieldset className="mt-5">
              <legend className="text-sm font-medium text-steel">Content contexts</legend>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {contentContexts.map((context, index) => (
                  <label className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm text-ink" key={context}>
                    <input defaultChecked={index === 0} name="content_contexts" type="checkbox" value={context} />
                    {context}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-5">
              <legend className="text-sm font-medium text-steel">Project types</legend>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {projectTypes.map((projectType, index) => (
                  <label className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm text-ink" key={projectType}>
                    <input defaultChecked={index === 0} name="project_types" type="checkbox" value={projectType} />
                    {projectType}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </section>

        <aside className="grid gap-5 self-start">
          <div className="rounded-lg bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-ink">Budget</h2>
            <div className="mt-5 grid gap-4">
              <label className="block">
                <span className="text-sm font-medium text-steel">Duration</span>
                <select className="mt-2 w-full rounded-md border px-3 py-2" defaultValue={30} name="duration_days" required>
                  {durationOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-[1fr_96px] gap-3">
                <label className="block">
                  <span className="text-sm font-medium text-steel">Budget</span>
                  <input className="mt-2 w-full rounded-md border px-3 py-2" min="0" name="budget_amount" required step="0.01" type="number" />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-steel">Currency</span>
                  <select className="mt-2 w-full rounded-md border px-3 py-2" defaultValue="CAD" name="currency" required>
                    <option>CAD</option>
                    <option>USD</option>
                  </select>
                </label>
              </div>
            </div>
          </div>

          <div className="rounded-lg bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-ink">Invoice</h2>
            <div className="mt-5 grid gap-4">
              <label className="block">
                <span className="text-sm font-medium text-steel">Invoice name</span>
                <input className="mt-2 w-full rounded-md border px-3 py-2" defaultValue={advertiser.company_name} name="invoice_name" required />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-steel">Invoice email</span>
                <input className="mt-2 w-full rounded-md border px-3 py-2" defaultValue={advertiser.email} name="invoice_email" required type="email" />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-steel">Invoice address</span>
                <textarea className="mt-2 min-h-24 w-full rounded-md border px-3 py-2" name="invoice_address" required />
              </label>
            </div>
          </div>

          <SubmitButton className="rounded-md bg-moss px-5 py-3 font-medium text-white transition hover:bg-ink" pendingLabel="Creating order...">
            Continue to payment
          </SubmitButton>
        </aside>
      </form>
    </AppShell>
  );
}
