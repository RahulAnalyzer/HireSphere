import { useState } from 'react';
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

export default function AdminUsers() {
  const [f, setF] = useState({ q: '', role: '', status: '' });
  const [page, setPage] = useState(1);
  const q = useDebounce(f.q);
  const params = { page, q: q || undefined, role: f.role || undefined, status: f.status || undefined };
  const { data, meta, loading, error, reload } = useFetch(() => api.get('/admin/users', { params }), [JSON.stringify(params)]);

  const setStatus = async (u, status) => {
    try { await api.patch(`/admin/users/${u._id}/status`, { status }); toast.success(`${u.name} is now ${status}`); reload(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Users</h1>
      <div className={`${card} grid gap-3 sm:grid-cols-3`}>
        <input className={input} placeholder="Search name or email" value={f.q} onChange={(e) => { setF({ ...f, q: e.target.value }); setPage(1); }} />
        <select className={input} value={f.role} onChange={(e) => { setF({ ...f, role: e.target.value }); setPage(1); }}><option value="">All roles</option>{['candidate', 'recruiter', 'admin'].map((r) => <option key={r}>{r}</option>)}</select>
        <select className={input} value={f.status} onChange={(e) => { setF({ ...f, status: e.target.value }); setPage(1); }}><option value="">All statuses</option>{['active', 'suspended', 'inactive'].map((r) => <option key={r}>{r}</option>)}</select>
      </div>
      {loading ? <Loader /> : error ? <ErrorState message={error} onRetry={reload} /> : !data.length ? <EmptyState title="No users found" /> : (
        <div className={`${card} overflow-x-auto !p-0`}>
          <table className="w-full">
            <thead className="border-b border-stone-200 bg-stone-50"><tr>{['Name', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-stone-100">
              {data.map((u) => (
                <tr key={u._id}>
                  <td className={td}>{u.name}</td><td className={td}>{u.email}</td><td className={`${td} capitalize`}>{u.role}</td>
                  <td className={td}><StatusBadge status={u.status} /></td><td className={td}>{fmtDate(u.createdAt)}</td>
                  <td className={`${td} space-x-3`}>
                    {u.role !== 'admin' && (u.status === 'active'
                      ? <><button className="text-rose-600" onClick={() => setStatus(u, 'suspended')}>Suspend</button><button className="text-stone-500" onClick={() => setStatus(u, 'inactive')}>Deactivate</button></>
                      : <button className="text-emerald-600" onClick={() => setStatus(u, 'active')}>Activate</button>)}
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
