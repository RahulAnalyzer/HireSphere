import { useState } from 'react';
import api from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import Loader from '../../components/common/Loader.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import StatCard from '../../components/common/StatCard.jsx';
import BarList from '../../components/common/BarList.jsx';
import Trend from '../../components/common/Trend.jsx';
import { card, input, td, th } from '../../utils/ui.js';

export default function Analytics() {
  const [jobId, setJobId] = useState('');
  const jobs = useFetch(() => api.get('/jobs/mine/list', { params: { limit: 50 } }), []);
  const { data: d, loading, error, reload } = useFetch(() => api.get('/analytics/recruiter', { params: { jobId: jobId || undefined } }), [jobId]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900 md:text-3xl">Hiring analytics</h1>
          <p className="mt-1 text-sm text-stone-500">Conversion funnel, stage distribution, and time-to-hire metrics.</p>
        </div>
        <select aria-label="Filter analytics by job" className={`${input} sm:w-64`} value={jobId} onChange={(e) => setJobId(e.target.value)}>
          <option value="">All my jobs</option>
          {jobs.data?.map((j) => <option key={j._id} value={j._id}>{j.title}</option>)}
        </select>
      </header>

      {loading ? <Loader /> : error ? <ErrorState message={error} onRetry={reload} /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Applications" value={d.totalApplications} />
            <StatCard label="Selection rate" value={`${d.selectionRate}%`} hint={`${d.selected} selected`} />
            <StatCard label="Rejection rate" value={`${d.rejectionRate}%`} />
            <StatCard label="Avg. days to hire" value={d.avgDaysToHire ?? 'n/a'} hint="from applying to selected" />
          </div>

          <div className={card}>
            <h2 className="mb-1 text-lg font-semibold text-stone-900">Hiring funnel</h2>
            <p className="mb-4 text-xs text-stone-500">Counts everyone who ever reached each stage, so candidates rejected later still count.</p>
            <div className="space-y-3.5">
              {d.funnel.map((s) => (
                <div key={s.stage}>
                  <div className="mb-1.5 flex justify-between text-sm"><span className="font-medium text-stone-800">{s.stage}</span><span className="tabular-nums"><b>{s.count}</b> <span className="text-stone-500">· {s.fromPrevious}% of previous · {s.fromApplied}% of applied</span></span></div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-stone-100"><div className="h-2.5 rounded-full bg-brand-600" style={{ width: `${s.fromApplied}%` }} /></div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className={card}><h2 className="mb-4 text-lg font-semibold text-stone-900">Where candidates are now</h2><BarList data={d.byStatus} /></div>
            <div className={card}><h2 className="mb-4 text-lg font-semibold text-stone-900">Applications (last 30 days)</h2><Trend data={d.trend} /></div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
            <h2 className="p-5 pb-3 text-lg font-semibold text-stone-900">Applications per job</h2>
            <table className="w-full">
              <thead className="border-y border-stone-200 bg-[#faf8f5]"><tr>{['Job', 'Applications', 'Shortlisted', 'Interviewed', 'Selected', 'Rejected', 'Selection rate'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-stone-100">
                {!d.perJob.length && <tr><td className={`${td} text-stone-500`} colSpan={7}>No applications yet</td></tr>}
                {d.perJob.map((j) => <tr key={j._id} className="transition hover:bg-[#faf8f5]"><td className={`${td} font-medium text-stone-900`}>{j.title}</td><td className={td}>{j.applications}</td><td className={td}>{j.shortlisted}</td><td className={td}>{j.interviewed}</td><td className={td}>{j.selected}</td><td className={td}>{j.rejected}</td><td className={td}>{j.selectionRate}%</td></tr>)}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
