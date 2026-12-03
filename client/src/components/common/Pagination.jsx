import { btnGhost } from '../../utils/ui.js';

export default function Pagination({ meta, onPage }) {
  if (!meta || meta.pages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-between text-sm text-stone-600">
      <span>Page {meta.page} of {meta.pages} · {meta.total} results</span>
      <div className="flex gap-2">
        <button type="button" className={btnGhost} disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>Previous</button>
        <button type="button" className={btnGhost} disabled={meta.page >= meta.pages} onClick={() => onPage(meta.page + 1)}>Next</button>
      </div>
    </div>
  );
}
