import { Link } from 'react-router-dom';
import api from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import Loader from '../../components/common/Loader.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import BarList from '../../components/common/BarList.jsx';
import Trend from '../../components/common/Trend.jsx';
import { card, btnPrimary } from '../../utils/ui.js';

export default function RecruiterDashboard() {
  const { data: d, loading, error, reload } = useFetch(() => api.get('/analytics/recruiter'), []);
  const company = useFetch(() => api.get('/companies/me'), []);
  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900 md:text-3xl">Recruitment overview</h1>
          <p className="mt-1 text-sm text-stone-500">Monitor open roles, applicant pipeline, and upcoming interviews.</p>
        </div>
        <Link to="/recruiter/jobs/new" className={btnPrimary}>Post a new job</Link>
      </header>
      {!company.loading && !company.data && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Create your company profile to start posting jobs. <Link to="/recruiter/company" className="font-medium underline underline-offset-2">Set up now</Link></div>
      )}
      {company.data?.verificationStatus === 'pending' && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Your company is awaiting admin approval. You can post jobs once it is approved.</div>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active jobs" value={d.activeJobs} hint={`${d.totalJobs} total`} />
        <StatCard label="Applications" value={d.totalApplications} />
        <StatCard label="Upcoming interviews" value={d.upcomingInterviews} />
        <StatCard label="Hire rate" value={`${d.hireRate}%`} hint={`${d.selected} selected`} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className={card}><h2 className="mb-4 text-lg font-semibold text-stone-900">Pipeline</h2><BarList data={d.byStatus} /></div>
        <div className={card}><h2 className="mb-4 text-lg font-semibold text-stone-900">Top jobs by applicants</h2><BarList data={Object.fromEntries(d.topJobs.map((j) => [j.title, j.count]))} color="bg-teal-600" /></div>
      </div>
      <div className={card}><h2 className="mb-4 text-lg font-semibold text-stone-900">Applications (last 30 days)</h2><Trend data={d.trend} /></div>
    </div>
  );
}
