// last-30-days column chart from [{ _id: 'YYYY-MM-DD', count }]
export default function Trend({ data = [] }) {
  if (!data.length) return <p className="text-sm text-stone-500">No activity in the last 30 days</p>;
  const max = Math.max(...data.map((d) => d.count));
  return (
    <div className="flex h-28 items-end gap-1">
      {data.map((d) => (
        <div key={d._id} title={`${d._id}: ${d.count}`} className="flex-1 rounded-t bg-brand-400" style={{ height: `${(d.count / max) * 100}%`, minHeight: 4 }} />
      ))}
    </div>
  );
}
