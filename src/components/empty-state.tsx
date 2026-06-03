import type { Route } from "next";
import Link from "next/link";

type EmptyStateProps = {
  title: string;
  description: string;
  action?: {
    href: Route;
    label: string;
  };
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-md border border-dashed border-slate-300 bg-mist/40 p-6 text-sm">
      <p className="font-medium text-ink">{title}</p>
      <p className="mt-1 max-w-2xl leading-6 text-steel">{description}</p>
      {action ? (
        <Link
          className="mt-4 inline-flex min-h-11 items-center justify-center rounded-md bg-moss px-4 py-2 font-medium text-white transition hover:bg-ink"
          href={action.href}
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
