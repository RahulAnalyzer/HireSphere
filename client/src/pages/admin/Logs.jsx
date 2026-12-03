import { useState } from 'react';
import api from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import useDebounce from '../../hooks/useDebounce.js';
import Loader from '../../components/common/Loader.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import { card, input, td, th } from '../../utils/ui.js';
import { fmtDateTime } from '../../utils/format.js';

export default function AdminLogs() {
  const [action, setAction] = useState('');
  const [page, setPage] = useState(1);
  const dAction = useDebounce(action);
  const { data, meta, loading, error, reload } = useFetch(() => api.get('/admin/activity-logs', { params: { page, action: dAction || undefined } }), [page, dAction]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Activity logs</h1>
      <input className={`${input} max-w-xs`} placeholder="Filter by action (e.g. job.)" value={action} onChange={(e) => { setAction(e.target.value); setPage(1); }} />
      {loading ? <Loader /> : error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className={`${card} overflow-x-auto !p-0`}>
          <table className="w-full">
            <thead className="border-b border-stone-200 bg-stone-50"><tr>{['When', 'User', 'Action', 'Entity'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-stone-100">
              {data.map((l) => <tr key={l._id}><td className={td}>{fmtDateTime(l.timestamp)}</td><td className={td}>{l.userId?.name || '-'} <span className="text-xs text-stone-500">{l.userId?.role}</span></td><td className={`${td} font-mono text-xs`}>{l.action}</td><td className={td}>{l.entityType}</td></tr>)}
            </tbody>
          </table>
        </div>
      )}
      <Pagination meta={meta} onPage={setPage} />
    </div>
  );
}
