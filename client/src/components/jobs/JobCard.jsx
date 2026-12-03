import { memo } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { toggleSave } from '../../features/jobs/jobsSlice.js';
import { fmtDate, fmtSalary } from '../../utils/format.js';
import { fileLink } from '../../api/axios.js';
import { card } from '../../utils/ui.js';

function JobCard({ job }) {
  const dispatch = useDispatch();
  const role = useSelector((s) => s.auth.user?.role);
  const saved = useSelector((s) => s.jobs.savedIds.includes(job._id));
  const company = job.companyId || {};

  const onSave = async (e) => {
    e.preventDefault();
    const r = await dispatch(toggleSave({ jobId: job._id, saved }));
    if (r.error) toast.error(r.payload || 'Could not update saved jobs');
    else toast.success(saved ? 'Removed from saved jobs' : 'Job saved');
  };

  return (
    <Link to={`/jobs/${job._id}`} className={`${card} group flex flex-col justify-between transition hover:border-brand-300 hover:bg-brand-50/20`}>
      <div>
        <div className="flex items-start gap-3">
          {company.logo ? (
            <img src={fileLink(company.logo)} alt={`${company.name || 'Company'} logo`} className="h-11 w-11 shrink-0 rounded-lg border border-stone-200 object-cover" />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-base font-semibold text-brand-700">{(company.name || '?')[0]}</div>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-semibold text-stone-900 group-hover:text-brand-700">{job.title}</h3>
            <p className="mt-0.5 truncate text-sm text-stone-500">{company.name} · {job.location}</p>
          </div>
          {role === 'candidate' && (
            <button type="button" onClick={onSave} className={`rounded-lg p-1.5 ${saved ? 'text-rose-500 bg-rose-50' : 'text-stone-500 hover:bg-stone-100 hover:text-rose-500'}`} aria-label={saved ? 'Remove from saved jobs' : 'Save job'} aria-pressed={saved}>
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
              </svg>
            </button>
          )}
        </div>
        <div className="mt-3.5 flex flex-wrap gap-1.5 text-xs">
          <span className="rounded-full bg-stone-100 px-2.5 py-0.5 font-medium capitalize text-stone-700">{job.jobType}</span>
          <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-stone-700">{job.experience}+ yrs</span>
          {job.requiredSkills?.slice(0, 3).map((s) => <span key={s} className="rounded-full bg-brand-50 px-2.5 py-0.5 font-medium text-brand-700">{s}</span>)}
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-stone-500">
        <span className="font-medium text-stone-800">{fmtSalary(job.salaryRange)}</span>
        <span>Apply by {fmtDate(job.deadline)}</span>
      </div>
    </Link>
  );
}
export default memo(JobCard);
