export default function ProvenanceBadge({ score }) {
  const s = parseFloat(score) || 0;
  const tier =
    s >= 90 ? { label: 'Fully Verified', color: 'text-stamp-red border-stamp-red' } :
    s >= 60 ? { label: 'Partially Verified', color: 'text-ochre border-ochre' } :
    { label: 'Unverified', color: 'text-neutral-500 border-neutral-500' };

  return (
    <span
      className={`inline-flex items-center gap-1.5 border rounded-full px-2.5 py-0.5 font-mono text-xs ${tier.color}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {tier.label} · {s.toFixed(0)}
    </span>
  );
}
