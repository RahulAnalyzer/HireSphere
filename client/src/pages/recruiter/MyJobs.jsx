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
import { btnPrimary, td, th } from '../../utils/ui.js';
import { fmtDate } from '../../utils/format.js';

export default function MyJobs() {
  const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload } = useFetch(() => api.get('/jobs/mine/list', { params: { page, limit: 10 } }), [page]);

  const act = async (fn, msg) => { try { await fn(); toast.success(msg); reload(); } catch (e) { toast.error(errMsg(e)); } };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900 md:text-3xl">My jobs</h1>
          <p className="mt-1 text-sm text-stone-500">Manage open listings, review applicants, or close filled positions.</p>
        </div>
        <Link to="/recruiter/jobs/new" className={btnPrimary}>+ Post job</Link>
      </header>
      {loading ? <Loader /> : error ? <ErrorState message={error} onRetry={reload} /> : !data.length ? <EmptyState title="No jobs posted yet" /> : (
        <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="w-full">
            <thead className="border-b border-stone-200 bg-[#faf8f5]"><tr>{['Title', 'Status', 'Applicants', 'Deadline', 'Actions'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-stone-100">
              {data.map((j) => (
                <tr key={j._id} className="transition hover:bg-[#faf8f5]">
                  <td className={td}><span className="font-semibold text-stone-900">{j.title}</span><br /><span className="text-xs text-stone-500">{j.location}</span></td>
                  <td className={td}><StatusBadge status={j.status} /></td>
                  <td className={td}>{j.applicantCount}</td>
                  <td className={td}>{fmtDate(j.deadline)}</td>
                  <td className={`${td} space-x-3 whitespace-nowrap`}>
                    <Link to={`/recruiter/jobs/${j._id}/applicants`} className="font-medium text-brand-700 hover:underline">Applicants</Link>
                    <Link to={`/recruiter/jobs/${j._id}/edit`} className="font-medium text-stone-600 hover:text-stone-900">Edit</Link>
                    {j.status === 'open' && <button type="button" className="font-medium text-amber-700 hover:underline" onClick={() => act(() => api.patch(`/jobs/${j._id}/close`), 'Job closed')}>Close</button>}
                    <button type="button" className="font-medium text-rose-600 hover:underline" onClick={() => window.confirm('Delete this job?') && act(() => api.delete(`/jobs/${j._id}`), 'Job deleted')}>Delete</button>
                  </td>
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
