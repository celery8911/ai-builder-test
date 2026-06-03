import { signOutAction } from "@/app/actions/auth";
import type { Profile } from "@/lib/types";

const ADMIN_HOME = "/admin";
const ADVERTISER_HOME = "/dashboard";

const adminNav = [
  { href: "/admin/advertisers", label: "Advertisers" },
  { href: "/admin/orders", label: "Orders" }
];

const advertiserNav = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/profile", label: "Profile" },
  { href: "/orders", label: "Orders" },
  { href: "/orders/new", label: "New order" }
];

export function AppShell({ profile, children }: { profile: Profile; children: React.ReactNode }) {
  const isAdmin = profile.role === "admin";
  const navItems = isAdmin ? adminNav : advertiserNav;

  return (
    <div className="min-h-screen bg-mist">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <a
            className="text-base font-semibold text-ink outline-none transition hover:text-moss focus-visible:ring-2 focus-visible:ring-moss focus-visible:ring-offset-4"
            href={isAdmin ? ADMIN_HOME : ADVERTISER_HOME}
          >
            AI Builder Ads
          </a>
          <nav aria-label={`${isAdmin ? "Admin" : "Advertiser"} navigation`} className="flex flex-wrap items-center gap-3 text-sm text-steel">
            {navItems.map((item) => (
              <a className="rounded-md px-2 py-1 font-medium transition hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss" href={item.href} key={item.href}>
                {item.label}
              </a>
            ))}
            <form action={signOutAction}>
              <button
                className="rounded-md border border-slate-300 px-3 py-1.5 font-medium text-ink transition hover:border-moss hover:text-moss focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
                type="submit"
              >
                Sign out
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}
