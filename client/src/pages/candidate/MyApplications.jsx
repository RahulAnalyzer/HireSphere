import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import Loader from '../../components/common/Loader.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { card, input } from '../../utils/ui.js';
import { fmtDate, fmtDateTime } from '../../utils/format.js';
import { APPLICATION_STATUS } from '../../utils/constants.js';

export default function MyApplications() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [openId, setOpenId] = useState(null);
  const { data, meta, loading, error, reload } = useFetch(() => api.get('/applications/my', { params: { page, limit: 8, status: status || undefined } }), [page, status]);

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900 md:text-3xl">My applications</h1>
          <p className="mt-1 text-sm text-stone-500">Follow status updates and recruiter feedback on every role.</p>
        </div>
        <select aria-label="Filter applications by status" className={`${input} sm:w-52`} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          {APPLICATION_STATUS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </header>
      {loading ? <Loader /> : error ? <ErrorState message={error} onRetry={reload} /> : !data.length ? (
        <EmptyState title="No applications yet" hint="When you apply to a job, you will be able to follow it here."><Link to="/jobs" className="font-medium text-brand-700 underline underline-offset-2">Browse jobs</Link></EmptyState>
      ) : (
        <>
          <ul className="space-y-3">
            {data.map((a) => (
              <li key={a._id} className={card}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <Link to={`/jobs/${a.jobId?._id}`} className="font-semibold text-stone-900 hover:text-brand-700">{a.jobId?.title || 'Job removed'}</Link>
                    <p className="mt-0.5 text-sm text-stone-500">{a.jobId?.companyId?.name} · applied {fmtDate(a.appliedAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={a.status} />
                    <button type="button" className="rounded-lg px-2.5 py-1 text-sm font-medium text-brand-700 hover:bg-brand-50" onClick={() => setOpenId(openId === a._id ? null : a._id)}>
                      {openId === a._id ? 'Hide history' : 'History'}
                    </button>
                  </div>
                </div>
                {openId === a._id && (
                  <ol className="mt-4 space-y-3 border-l-2 border-brand-200 pl-4">
                    {a.statusHistory.map((h, i) => (
                      <li key={i} className="relative text-sm">
                        <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-brand-600" aria-hidden="true" />
                        <div className="flex flex-wrap items-center gap-2">
                          <StatusBadge status={h.status} />
                          <span className="text-xs text-stone-500">{fmtDateTime(h.at)}</span>
                        </div>
                        {h.note && <p className="mt-1.5 rounded-lg bg-[#faf8f5] px-3 py-2 text-stone-700">Recruiter note: {h.note}</p>}
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            ))}
          </ul>
          <Pagination meta={meta} onPage={setPage} />
        </>
      )}
    </div>
  );
}
