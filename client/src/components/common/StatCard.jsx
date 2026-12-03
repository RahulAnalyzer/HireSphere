import { card } from '../../utils/ui.js';

export default function StatCard({ label, value, hint }) {
  return (
    <div className={card}>
      <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-stone-900 tabular-nums">{value ?? '-'}</p>
      {hint && <p className="mt-1.5 text-xs text-stone-500">{hint}</p>}
    </div>
  );
}
