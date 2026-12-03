import { Link } from 'react-router-dom';
import api from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import { card } from '../../utils/ui.js';

// Shows how the candidate's profile skills line up with the job. Always explains how it is calculated.
export default function MatchPanel({ jobId }) {
  const { data: m, loading } = useFetch(() => api.get(`/jobs/${jobId}/match`), [jobId]);
  if (loading || !m) return null;

  return (
    <div className={`${card} space-y-3 text-sm`}>
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Skills match</h3>
        {m.percent !== null && <span className="text-lg font-semibold text-brand-700">{m.percent}%</span>}
      </div>
      {m.percent !== null && <div className="h-2 rounded-full bg-stone-100"><div className="h-2 rounded-full bg-brand-500" style={{ width: `${m.percent}%` }} /></div>}

      {!m.profileHasSkills ? (
        <p className="text-stone-500">Add your skills in <Link to="/candidate/profile" className="text-brand-700 underline">your profile</Link> to see how you match.</p>
      ) : (
        <>
          {m.matched.length > 0 && <div><p className="mb-1 text-xs uppercase tracking-wide text-stone-500">You have</p><div className="flex flex-wrap gap-1">{m.matched.map((s) => <span key={s} className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-800">{s}</span>)}</div></div>}
          {m.missing.length > 0 && <div><p className="mb-1 text-xs uppercase tracking-wide text-stone-500">Not on your profile yet</p><div className="flex flex-wrap gap-1">{m.missing.map((s) => <span key={s} className="rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-800">{s}</span>)}</div></div>}
        </>
      )}
      <p className="text-xs text-stone-500">{m.note}</p>
    </div>
  );
}
