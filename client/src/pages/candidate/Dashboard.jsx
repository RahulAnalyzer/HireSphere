import { Link } from 'react-router-dom';
import api from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import Loader from '../../components/common/Loader.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import BarList from '../../components/common/BarList.jsx';
import { card, btnPrimary } from '../../utils/ui.js';
import { fmtDateTime } from '../../utils/format.js';

export default function CandidateDashboard() {
  const profile = useFetch(() => api.get('/candidates/me'), []);
  const apps = useFetch(() => api.get('/applications/my', { params: { limit: 100 } }), []);
  const interviews = useFetch(() => api.get('/interviews/my', { params: { scope: 'upcoming' } }), []);

  if (profile.loading || apps.loading) return <Loader />;
  const counts = (apps.data || []).reduce((m, a) => ({ ...m, [a.status]: (m[a.status] || 0) + 1 }), {});
  const completion = profile.data?.completion || 0;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900 md:text-3xl">Your overview</h1>
          <p className="mt-1 text-sm text-stone-500">Track your profile readiness, applications, and upcoming interviews.</p>
        </div>
        <Link to="/jobs" className={btnPrimary}>Browse jobs</Link>
      </header>
      <div className={card}>
        <div className="mb-2.5 flex items-center justify-between">
          <p className="font-medium text-stone-900">Profile completion</p>
          <span className="text-sm font-semibold text-brand-700 tabular-nums">{completion}%</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-stone-100">
          <div className="h-2.5 rounded-full bg-brand-600 transition-all" style={{ width: `${completion}%` }} />
        </div>
        {completion < 100 && <Link to="/candidate/profile" className="mt-3 inline-block text-sm font-medium text-brand-700 underline-offset-2 hover:underline">Complete your profile →</Link>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Applications" value={apps.meta?.total ?? 0} />
        <StatCard label="Shortlisted" value={counts.Shortlisted || 0} />
        <StatCard label="Interviews upcoming" value={interviews.data?.length ?? 0} />
        <StatCard label="Selected" value={counts.Selected || 0} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={card}><h2 className="mb-4 text-lg font-semibold text-stone-900">Applications by status</h2><BarList data={counts} /></div>
        <div className={card}>
          <h2 className="mb-4 text-lg font-semibold text-stone-900">Next interviews</h2>
          {!interviews.data?.length ? <p className="text-sm text-stone-500">No upcoming interviews</p> : (
            <ul className="divide-y divide-stone-100 text-sm">
              {interviews.data.slice(0, 4).map((i) => (
                <li key={i._id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div>
                    <p className="font-medium text-stone-900">{i.jobId?.title}</p>
                    <p className="text-xs text-stone-500">Round {i.round}</p>
                  </div>
                  <span className="shrink-0 text-xs font-medium text-stone-600">{fmtDateTime(i.scheduledAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
