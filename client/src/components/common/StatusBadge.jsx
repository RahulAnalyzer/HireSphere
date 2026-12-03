import { memo } from 'react';

const colors = {
  Applied: 'bg-stone-100 text-stone-700',
  'Under Review': 'bg-amber-100 text-amber-800',
  Shortlisted: 'bg-sky-100 text-sky-800',
  'Interview Scheduled': 'bg-teal-100 text-teal-800',
  Selected: 'bg-emerald-100 text-emerald-800',
  Rejected: 'bg-rose-100 text-rose-800',
  open: 'bg-emerald-100 text-emerald-800', closed: 'bg-stone-200 text-stone-700', removed: 'bg-rose-100 text-rose-800',
  active: 'bg-emerald-100 text-emerald-800', suspended: 'bg-rose-100 text-rose-800', inactive: 'bg-stone-200 text-stone-700',
  pending: 'bg-amber-100 text-amber-800', approved: 'bg-emerald-100 text-emerald-800', rejected: 'bg-rose-100 text-rose-800',
  scheduled: 'bg-teal-100 text-teal-800', completed: 'bg-emerald-100 text-emerald-800', cancelled: 'bg-stone-200 text-stone-700',
  resolved: 'bg-emerald-100 text-emerald-800', dismissed: 'bg-stone-200 text-stone-700',
};

function StatusBadge({ status }) {
  return <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[status] || 'bg-stone-100 text-stone-700'}`}>{status}</span>;
}
export default memo(StatusBadge);
