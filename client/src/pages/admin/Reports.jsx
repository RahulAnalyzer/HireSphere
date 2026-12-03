import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import Loader from '../../components/common/Loader.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { card, input } from '../../utils/ui.js';
import { fmtDateTime } from '../../utils/format.js';

export default function AdminReports() {
  const [status, setStatus] = useState('open');
  const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload } = useFetch(() => api.get('/admin/reports', { params: { page, status: status || undefined } }), [page, status]);

  const resolve = async (r, newStatus) => {
    try { await api.patch(`/admin/reports/${r._id}`, { status: newStatus }); toast.success(`Report ${newStatus}`); reload(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-semibold">Reports</h1>
        <select className={`${input} !w-44`} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All</option>{['open', 'resolved', 'dismissed'].map((s) => <option key={s}>{s}</option>)}</select></div>
      {loading ? <Loader /> : error ? <ErrorState message={error} onRetry={reload} /> : !data.length ? <EmptyState title="No reports" /> : (
        <div className="space-y-3">
          {data.map((r) => (
            <div key={r._id} className={card}>
              <div className="flex justify-between"><p className="font-medium capitalize">{r.targetType} report</p><StatusBadge status={r.status} /></div>
              <p className="mt-1 text-sm">{r.reason}</p>
              <p className="mt-1 text-xs text-stone-500">By {r.reporterId?.name} · {fmtDateTime(r.createdAt)} {r.targetType === 'job' && <Link className="text-brand-600" to={`/jobs/${r.targetId}`}>· view job</Link>}</p>
              {r.status === 'open' && <div className="mt-3 flex gap-3 text-sm"><button className="text-emerald-600" onClick={() => resolve(r, 'resolved')}>Mark resolved</button><button className="text-stone-500" onClick={() => resolve(r, 'dismissed')}>Dismiss</button></div>}
            </div>
          ))}
        </div>
      )}
      <Pagination meta={meta} onPage={setPage} />
    </div>
  );
}
