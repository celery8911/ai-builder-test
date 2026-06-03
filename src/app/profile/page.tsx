import { saveAdvertiserProfileAction } from "@/app/actions/advertisers";
import { AppShell } from "@/components/app-shell";
import { SubmitButton } from "@/components/submit-button";
import { requireProfile } from "@/lib/auth";
import { cities, countries, serviceTypes } from "@/lib/constants";
import { getMyAdvertiser } from "@/lib/data/advertisers";
import type { Advertiser } from "@/lib/types";

type TextFieldName = Extract<
  keyof Advertiser,
  | "company_name"
  | "contact_name"
  | "email"
  | "phone"
  | "website_url"
  | "linkedin_url"
  | "social_url"
  | "logo_url"
  | "license_file_url"
>;

type ProfilePageProps = {
  searchParams?: Promise<{ message?: string | string[] }>;
};

const textFields: Array<{ name: TextFieldName; label: string; required?: boolean; type?: string }> = [
  { name: "company_name", label: "Company name", required: true },
  { name: "contact_name", label: "Contact name", required: true },
  { name: "email", label: "Email", required: true, type: "email" },
  { name: "phone", label: "Phone", required: true, type: "tel" },
  { name: "website_url", label: "Website", type: "url" },
  { name: "linkedin_url", label: "LinkedIn", type: "url" },
  { name: "social_url", label: "Social link", type: "url" },
  { name: "logo_url", label: "Logo URL", type: "url" },
  { name: "license_file_url", label: "License or qualification URL", type: "url" }
];

function getMessage(searchParams?: { message?: string | string[] }): string | null {
  const message = searchParams?.message;
  if (Array.isArray(message)) return message[0] ?? null;
  return message ?? null;
}

export default async function ProfilePage({ searchParams }: ProfilePageProps) {
  const profile = await requireProfile();
  const advertiser = await getMyAdvertiser(profile.id);
  const message = getMessage(await searchParams);

  return (
    <AppShell profile={profile}>
      <form action={saveAdvertiserProfileAction} className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg bg-white p-6 shadow-sm lg:col-span-2">
          <h1 className="text-2xl font-semibold text-ink">Company profile</h1>
          <p className="mt-2 text-sm text-steel">
            This profile is used by admins during ad review and by the matching system during ad serving.
          </p>
          {message ? (
            <p className="mt-4 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
              {message}
            </p>
          ) : null}
        </section>

        {textFields.map((field) => (
          <label className="block rounded-lg bg-white p-5 shadow-sm" key={field.name}>
            <span className="text-sm font-medium text-steel">{field.label}</span>
            <input
              className="mt-2 w-full rounded-md border px-3 py-2"
              defaultValue={advertiser?.[field.name] ?? ""}
              name={field.name}
              required={field.required}
              type={field.type ?? "text"}
            />
          </label>
        ))}

        <label className="block rounded-lg bg-white p-5 shadow-sm">
          <span className="text-sm font-medium text-steel">Country</span>
          <select className="mt-2 w-full rounded-md border px-3 py-2" defaultValue={advertiser?.country ?? "Canada"} name="country" required>
            {countries.map((country) => (
              <option key={country}>{country}</option>
            ))}
          </select>
        </label>

        <label className="block rounded-lg bg-white p-5 shadow-sm">
          <span className="text-sm font-medium text-steel">City</span>
          <select className="mt-2 w-full rounded-md border px-3 py-2" defaultValue={advertiser?.city ?? "Vancouver"} name="city" required>
            {cities.map((city) => (
              <option key={city}>{city}</option>
            ))}
          </select>
        </label>

        <label className="block rounded-lg bg-white p-5 shadow-sm">
          <span className="text-sm font-medium text-steel">Service type</span>
          <select
            className="mt-2 w-full rounded-md border px-3 py-2"
            defaultValue={advertiser?.service_type ?? "Construction Build"}
            name="service_type"
            required
          >
            {serviceTypes.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </label>

        <label className="block rounded-lg bg-white p-5 shadow-sm lg:col-span-2">
          <span className="text-sm font-medium text-steel">Company introduction</span>
          <textarea
            className="mt-2 min-h-32 w-full rounded-md border px-3 py-2"
            defaultValue={advertiser?.company_intro ?? ""}
            name="company_intro"
            required
          />
        </label>

        <SubmitButton className="rounded-md bg-moss px-5 py-3 font-medium text-white transition hover:bg-ink lg:col-span-2" pendingLabel="Saving profile...">
          Save profile
        </SubmitButton>
      </form>
    </AppShell>
  );
}
