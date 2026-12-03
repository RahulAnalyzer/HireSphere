import { btnGhost } from '../../utils/ui.js';

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
      <p>{message}</p>
      {onRetry && <button className={`${btnGhost} mt-3`} onClick={onRetry}>Try again</button>}
    </div>
  );
}
