// tiny dependency-free horizontal bar chart: data = { label: number }
export default function BarList({ data = {}, color = 'bg-brand-500' }) {
  const entries = Object.entries(data);
  const max = Math.max(1, ...entries.map(([, v]) => v));
  if (!entries.length) return <p className="text-sm text-stone-500">No data yet</p>;
  return (
    <ul className="space-y-2">
      {entries.map(([k, v]) => (
        <li key={k} className="text-sm">
          <div className="mb-0.5 flex justify-between"><span>{k}</span><span className="font-medium">{v}</span></div>
          <div className="h-2 rounded-full bg-stone-100"><div className={`h-2 rounded-full ${color}`} style={{ width: `${(v / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
