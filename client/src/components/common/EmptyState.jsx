export default function EmptyState({ title, hint, children }) {
  return (
    <div className="rounded-xl border border-dashed border-stone-300 bg-white p-10 text-center">
      <p className="font-medium text-stone-700">{title}</p>
      {hint && <p className="mt-1 text-sm text-stone-500">{hint}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
