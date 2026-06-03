import type { OrderStatus, PaymentStatus } from "@/lib/types";

type StatusValue = OrderStatus | PaymentStatus | string;

const styles: Record<string, string> = {
  draft: "bg-slate-100 text-slate-700",
  unpaid: "bg-amber-100 text-amber-800",
  payment_processing: "bg-blue-100 text-blue-800",
  pending_review: "bg-gold/20 text-amber-900",
  pending: "bg-gold/20 text-amber-900",
  active: "bg-green-100 text-green-800",
  approved: "bg-green-100 text-green-800",
  paused: "bg-slate-200 text-slate-800",
  rejected: "bg-red-100 text-red-800",
  ended: "bg-slate-100 text-slate-600",
  cancelled: "bg-slate-100 text-slate-600",
  payment_failed: "bg-red-100 text-red-800",
  refunded: "bg-purple-100 text-purple-800",
  paid: "bg-green-100 text-green-800",
  processing: "bg-blue-100 text-blue-800",
  failed: "bg-red-100 text-red-800"
};

export function StatusBadge({ value }: { value: StatusValue }) {
  const label = value.replaceAll("_", " ");

  return (
    <span
      aria-label={`Status: ${label}`}
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${styles[value] ?? "bg-slate-100 text-slate-700"}`}
    >
      {label}
    </span>
  );
}
