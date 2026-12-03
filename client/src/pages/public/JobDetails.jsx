import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import Loader from '../../components/common/Loader.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Modal from '../../components/common/Modal.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import MatchPanel from '../../components/jobs/MatchPanel.jsx';
import { btnGhost, btnPrimary, card, input, label } from '../../utils/ui.js';
import { fmtDate, fmtSalary } from '../../utils/format.js';

export default function JobDetails() {
  const { id } = useParams();
  const user = useSelector((s) => s.auth.user);
  const isCandidate = user?.role === 'candidate';
  const { data: job, loading, error, reload } = useFetch(() => api.get(`/jobs/${id}`), [id]);
  const mine = useFetch(() => (isCandidate ? api.get('/applications/my', { params: { jobId: id } }) : Promise.resolve({ data: { data: [] } })), [id, isCandidate]);
  const [open, setOpen] = useState(false);
  const [reporting, setReporting] = useState(false);

  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const applied = mine.data?.[0];
  const expired = new Date(job.deadline) < new Date();
  const closed = job.status !== 'open' || expired;
  const c = job.companyId || {};

  return (
    <div className="space-y-4">
      <Link to="/jobs" className="inline-flex items-center gap-1 text-sm font-medium text-stone-600 hover:text-brand-700">← Back to all jobs</Link>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <article className={`${card} space-y-6 p-6 md:p-7`}>
          <header className="border-b border-stone-100 pb-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-semibold text-stone-900 md:text-3xl">{job.title}</h1>
              <StatusBadge status={closed ? 'closed' : 'open'} />
            </div>
            <p className="mt-1.5 text-sm text-stone-600">{c.name} · {job.location} · <span className="capitalize">{job.jobType}</span></p>
          </header>
          <section>
            <h2 className="mb-2 text-lg font-semibold text-stone-900">About the role</h2>
            <p className="max-w-prose whitespace-pre-line text-sm leading-relaxed text-stone-700">{job.description}</p>
          </section>
          {!!job.responsibilities?.length && (
            <section className="border-t border-stone-100 pt-5">
              <h2 className="mb-2 text-lg font-semibold text-stone-900">Responsibilities</h2>
              <ul className="max-w-prose list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-stone-700">{job.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul>
            </section>
          )}
          {!!job.qualifications?.length && (
            <section className="border-t border-stone-100 pt-5">
              <h2 className="mb-2 text-lg font-semibold text-stone-900">Qualifications</h2>
              <ul className="max-w-prose list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-stone-700">{job.qualifications.map((r) => <li key={r}>{r}</li>)}</ul>
            </section>
          )}
          <section className="border-t border-stone-100 pt-5">
            <h2 className="mb-2.5 text-lg font-semibold text-stone-900">Skills</h2>
            <div className="flex flex-wrap gap-2">{job.requiredSkills.map((s) => <span key={s} className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">{s}</span>)}</div>
          </section>
        </article>

        <aside className="space-y-4">
          <div className={`${card} space-y-4 text-sm`}>
            <dl className="grid grid-cols-2 gap-3">
              <div><dt className="text-xs text-stone-500">Salary</dt><dd className="mt-0.5 font-medium text-stone-900">{fmtSalary(job.salaryRange)}</dd></div>
              <div><dt className="text-xs text-stone-500">Experience</dt><dd className="mt-0.5 font-medium text-stone-900">{job.experience}+ years</dd></div>
              <div><dt className="text-xs text-stone-500">Vacancies</dt><dd className="mt-0.5 font-medium text-stone-900 tabular-nums">{job.vacancyCount}</dd></div>
              <div><dt className="text-xs text-stone-500">Applicants</dt><dd className="mt-0.5 font-medium text-stone-900 tabular-nums">{job.applicantCount}</dd></div>
              <div className="col-span-2 border-t border-stone-100 pt-2.5"><dt className="text-xs text-stone-500">Application deadline</dt><dd className="mt-0.5 font-medium text-stone-900">{fmtDate(job.deadline)}</dd></div>
            </dl>
            <div className="pt-1">
              {!user && <Link to="/login" state={{ from: { pathname: `/jobs/${id}` } }} className={`${btnPrimary} w-full`}>Login to apply</Link>}
              {isCandidate && applied && <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-center text-emerald-800">Applied · <StatusBadge status={applied.status} /></div>}
              {isCandidate && !applied && <button type="button" disabled={closed} className={`${btnPrimary} w-full`} onClick={() => setOpen(true)}>{closed ? 'Applications closed' : 'Apply now'}</button>}
              {user && !isCandidate && <p className="text-xs text-stone-500">Only candidate accounts can apply.</p>}
            </div>
            {user && <button type="button" className="pt-1 text-xs text-stone-500 hover:text-rose-600" onClick={() => setReporting(true)}>Report this job</button>}
          </div>
          {isCandidate && <MatchPanel jobId={id} />}
          <Link to={`/jobs?company=${c._id}`} className={`${card} block text-sm transition hover:border-brand-300`}>
            <p className="font-semibold text-stone-900">{c.name}</p>
            <p className="text-xs text-stone-500">{c.industry}</p>
            <p className="mt-2 line-clamp-4 text-stone-600">{c.description}</p>
          </Link>
        </aside>

        {open && <ApplyModal job={job} onClose={() => setOpen(false)} onDone={() => { setOpen(false); mine.reload(); reload(); }} />}
        {reporting && <ReportModal jobId={id} onClose={() => setReporting(false)} />}
      </div>
    </div>
  );
}

function ApplyModal({ job, onClose, onDone }) {
  const [coverLetter, setCoverLetter] = useState('');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('jobId', job._id);
    if (coverLetter) fd.append('coverLetter', coverLetter);
    if (file) fd.append('resume', file);
    setBusy(true);
    try {
      await api.post('/applications', fd);
      toast.success('Application submitted!');
      onDone();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <Modal title={`Apply: ${job.title}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className={label}>Resume (PDF, max 5 MB)</label>
          <input type="file" accept="application/pdf" className={input} onChange={(e) => setFile(e.target.files[0] || null)} />
          <p className="mt-1 text-xs text-stone-500">Leave empty to use the resume saved in your profile.</p>
        </div>
        <div>
          <label className={label}>Cover letter (optional)</label>
          <textarea rows={5} maxLength={2000} className={input} value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} />
        </div>
        <div className="flex justify-end gap-2"><button type="button" className={btnGhost} onClick={onClose}>Cancel</button><button className={btnPrimary} disabled={busy}>{busy ? 'Submitting...' : 'Submit application'}</button></div>
      </form>
    </Modal>
  );
}

function ReportModal({ jobId, onClose }) {
  const [reason, setReason] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    try { await api.post('/reports', { targetType: 'job', targetId: jobId, reason }); toast.success('Report submitted'); onClose(); }
    catch (err) { toast.error(errMsg(err)); }
  };
  return (
    <Modal title="Report this job" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <textarea rows={4} className={input} placeholder="What is wrong with this listing?" value={reason} onChange={(e) => setReason(e.target.value)} />
        <div className="flex justify-end gap-2"><button type="button" className={btnGhost} onClick={onClose}>Cancel</button><button className={btnPrimary}>Submit</button></div>
      </form>
    </Modal>
  );
}
