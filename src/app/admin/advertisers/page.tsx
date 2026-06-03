import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { StatusBadge } from "@/components/status-badge";
import { requireAdmin } from "@/lib/auth";
import { listAllAdvertisers } from "@/lib/data/admin";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-CA", { dateStyle: "medium" }).format(new Date(value));
}

export default async function AdminAdvertisersPage() {
  const profile = await requireAdmin();
  const advertisers = await listAllAdvertisers();

  return (
    <AppShell profile={profile}>
      <section className="rounded-lg bg-white p-6 shadow-sm">
        <div>
          <p className="text-sm font-medium text-steel">Admin</p>
          <h1 className="mt-2 text-2xl font-semibold text-ink">Advertisers</h1>
        </div>

        {advertisers.length > 0 ? (
          <div className="mt-6 overflow-hidden rounded-md border border-slate-200">
            <div className="hidden grid-cols-[1fr_180px_180px_140px_130px] gap-4 bg-mist px-4 py-3 text-sm font-medium text-steel lg:grid">
              <span>Company</span>
              <span>Contact</span>
              <span>Location</span>
              <span>Status</span>
              <span>Joined</span>
            </div>
            <div className="divide-y divide-slate-200">
              {advertisers.map((advertiser) => (
                <div className="grid gap-3 px-4 py-4 lg:grid-cols-[1fr_180px_180px_140px_130px] lg:items-center" key={advertiser.id}>
                  <div className="min-w-0">
                    <p className="break-words font-medium text-ink">{advertiser.company_name}</p>
                    <p className="mt-1 break-words text-sm text-steel">{advertiser.email}</p>
                  </div>
                  <div className="text-sm">
                    <p className="font-medium text-ink">{advertiser.contact_name}</p>
                    <p className="mt-1 text-steel">{advertiser.phone}</p>
                  </div>
                  <div className="text-sm text-steel">
                    <p>
                      {advertiser.city}, {advertiser.country}
                    </p>
                    <p className="mt-1">{advertiser.service_type}</p>
                  </div>
                  <StatusBadge value={advertiser.verification_status} />
                  <span className="text-sm text-steel">{formatDate(advertiser.created_at)}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-6">
            <EmptyState
              description="Advertiser company records will appear here after users complete their company profiles."
              title="No advertiser profiles yet"
            />
          </div>
        )}
      </section>
    </AppShell>
  );
}
