import { useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import Loader from '../../components/common/Loader.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { card, input } from '../../utils/ui.js';

export default function AdminCompanies() {
  const [status, setStatus] = useState('pending');
  const [page, setPage] = useState(1);
  const { data, meta, loading, error, reload } = useFetch(() => api.get('/admin/companies', { params: { page, verificationStatus: status || undefined } }), [page, status]);

  const verify = async (c, verificationStatus) => {
    const note = verificationStatus === 'rejected' ? window.prompt('Reason for rejection (shown to the recruiter):') : '';
    if (note === null) return;
    try { await api.patch(`/companies/${c._id}/verify`, { verificationStatus, note: note || undefined }); toast.success(`Company ${verificationStatus}`); reload(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-semibold">Company verification</h1>
        <select className={`${input} !w-44`} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All</option>{['pending', 'approved', 'rejected'].map((s) => <option key={s}>{s}</option>)}</select></div>
      {loading ? <Loader /> : error ? <ErrorState message={error} onRetry={reload} /> : !data.length ? <EmptyState title="Nothing to review" /> : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((c) => (
            <div key={c._id} className={card}>
              <div className="flex justify-between"><h3 className="font-semibold">{c.name}</h3><StatusBadge status={c.verificationStatus} /></div>
              <p className="text-sm text-stone-500">{c.industry} · {c.location}</p>
              <p className="mt-1 text-sm">{c.description}</p>
              <p className="mt-2 text-xs text-stone-500">Recruiter: {c.recruiterId?.name} ({c.recruiterId?.email}) {c.website && <>· <a className="text-brand-600" href={c.website} target="_blank" rel="noreferrer">{c.website}</a></>}</p>
              <div className="mt-3 flex gap-3 text-sm">
                {c.verificationStatus !== 'approved' && <button className="text-emerald-600" onClick={() => verify(c, 'approved')}>Approve</button>}
                {c.verificationStatus !== 'rejected' && <button className="text-rose-600" onClick={() => verify(c, 'rejected')}>Reject</button>}
              </div>
            </div>
          ))}
        </div>
      )}
      <Pagination meta={meta} onPage={setPage} />
    </div>
  );
}
