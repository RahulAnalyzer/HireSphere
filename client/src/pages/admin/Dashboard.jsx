import api from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import Loader from '../../components/common/Loader.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import BarList from '../../components/common/BarList.jsx';
import Trend from '../../components/common/Trend.jsx';
import { card } from '../../utils/ui.js';

export default function AdminDashboard() {
  const { data: d, loading, error, reload } = useFetch(() => api.get('/analytics/admin'), []);
  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Platform analytics</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Users" value={sum(d.users)} />
        <StatCard label="Companies" value={sum(d.companies)} hint={`${d.companies.pending || 0} pending approval`} />
        <StatCard label="Jobs" value={sum(d.jobs)} hint={`${d.jobs.open || 0} open`} />
        <StatCard label="Open reports" value={d.openReports} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={card}><h2 className="mb-3 font-semibold">Users by role</h2><BarList data={d.users} /></div>
        <div className={card}><h2 className="mb-3 font-semibold">Companies by verification</h2><BarList data={d.companies} color="bg-amber-500" /></div>
        <div className={card}><h2 className="mb-3 font-semibold">Jobs by status</h2><BarList data={d.jobs} color="bg-emerald-500" /></div>
        <div className={card}><h2 className="mb-3 font-semibold">Applications by status</h2><BarList data={d.applications} color="bg-teal-500" /></div>
      </div>
      <div className={card}><h2 className="mb-3 font-semibold">Applications (last 30 days)</h2><Trend data={d.trend} /></div>
    </div>
  );
}
