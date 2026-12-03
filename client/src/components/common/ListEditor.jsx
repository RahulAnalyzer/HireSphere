import { btnGhost, input } from '../../utils/ui.js';

// editable array of small objects. fields = [{ key, placeholder, type? }]
export default function ListEditor({ title, items = [], fields, onChange }) {
  const set = (i, key, val) => onChange(items.map((it, idx) => (idx === i ? { ...it, [key]: val } : it)));
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-medium text-stone-700">{title}</h3>
        <button type="button" className={btnGhost} onClick={() => onChange([...items, {}])}>+ Add</button>
      </div>
      {items.length === 0 && <p className="text-sm text-stone-500">Nothing added yet</p>}
      <div className="space-y-2">
        {items.map((it, i) => (
          <div key={i} className="grid grid-cols-1 gap-2 rounded-lg border border-stone-200 p-2 sm:grid-cols-[repeat(auto-fit,minmax(130px,1fr))_auto]">
            {fields.map((f) => (
              <input key={f.key} className={input} type={f.type || 'text'} placeholder={f.placeholder} value={it[f.key] ?? ''} onChange={(e) => set(i, f.key, e.target.value)} />
            ))}
            <button type="button" className="text-sm text-rose-600" onClick={() => onChange(items.filter((_, idx) => idx !== i))}>Remove</button>
          </div>
        ))}
      </div>
    </div>
  );
}
