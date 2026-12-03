import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import useDebounce from '../../hooks/useDebounce.js';
import Loader from '../../components/common/Loader.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { card, input, td, th } from '../../utils/ui.js';
import { fmtDate } from '../../utils/format.js';

export default function AdminJobs() {
  const [f, setF] = useState({ q: '', status: '' });
  const [page, setPage] = useState(1);
  const q = useDebounce(f.q);
  const params = { page, q: q || undefined, status: f.status || undefined };
  const { data, meta, loading, error, reload } = useFetch(() => api.get('/admin/jobs', { params }), [JSON.stringify(params)]);

  const moderate = async (j, status) => {
    try { await api.patch(`/admin/jobs/${j._id}/moderate`, { status }); toast.success(`Job set to ${status}`); reload(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Job moderation</h1>
      <div className={`${card} grid gap-3 sm:grid-cols-2`}>
        <input className={input} placeholder="Search title" value={f.q} onChange={(e) => { setF({ ...f, q: e.target.value }); setPage(1); }} />
        <select className={input} value={f.status} onChange={(e) => { setF({ ...f, status: e.target.value }); setPage(1); }}><option value="">All statuses</option>{['open', 'closed', 'removed'].map((s) => <option key={s}>{s}</option>)}</select>
      </div>
      {loading ? <Loader /> : error ? <ErrorState message={error} onRetry={reload} /> : !data.length ? <EmptyState title="No jobs found" /> : (
        <div className={`${card} overflow-x-auto !p-0`}>
          <table className="w-full">
            <thead className="border-b border-stone-200 bg-stone-50"><tr>{['Job', 'Company', 'Status', 'Posted', 'Actions'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-stone-100">
              {data.map((j) => (
                <tr key={j._id}>
                  <td className={td}><Link to={`/jobs/${j._id}`} className="text-brand-600">{j.title}</Link></td><td className={td}>{j.companyId?.name}</td>
                  <td className={td}><StatusBadge status={j.status} /></td><td className={td}>{fmtDate(j.createdAt)}</td>
                  <td className={`${td} space-x-3`}>{j.status !== 'removed' ? <button className="text-rose-600" onClick={() => window.confirm('Remove this job?') && moderate(j, 'removed')}>Remove</button> : <button className="text-emerald-600" onClick={() => moderate(j, 'open')}>Restore</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination meta={meta} onPage={setPage} />
    </div>
  );
}
