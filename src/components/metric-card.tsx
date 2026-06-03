export function MetricCard({ label, value }: { label: string; value: string | number }) {
  return (
    <section className="rounded-lg bg-white p-5 shadow-sm" aria-label={label}>
      <p className="text-sm font-medium text-steel">{label}</p>
      <p className="mt-2 break-words text-3xl font-semibold text-ink">{value}</p>
    </section>
  );
}
