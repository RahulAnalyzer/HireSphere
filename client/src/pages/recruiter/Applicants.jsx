import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg, fileLink } from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import useDebounce from '../../hooks/useDebounce.js';
import Loader from '../../components/common/Loader.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Modal from '../../components/common/Modal.jsx';
import ScheduleModal from '../../components/interviews/ScheduleModal.jsx';
import OfferModal from '../../components/interviews/OfferModal.jsx';
import { btnGhost, btnPrimary, card, input, td, th } from '../../utils/ui.js';
import { fmtDate, fmtDateTime } from '../../utils/format.js';
import { APPLICATION_STATUS, NEXT_STATUS } from '../../utils/constants.js';

export default function Applicants() {
  const { id: jobId } = useParams();
  const [filters, setFilters] = useState({ status: '', skills: '', minExp: '' });
  const [page, setPage] = useState(1);
  const dSkills = useDebounce(filters.skills);
  const dExp = useDebounce(filters.minExp);
  const params = { page, limit: 10, status: filters.status || undefined, skills: dSkills || undefined, minExp: dExp || undefined };
  const { data, meta, loading, error, reload } = useFetch(() => api.get(`/applications/job/${jobId}`, { params }), [jobId, JSON.stringify(params)]);
  const [modal, setModal] = useState(null); // { type: 'status'|'notes'|'profile'|'schedule', app, next? }

  useEffect(() => { setPage(1); }, [filters.status, dSkills, dExp]);
  const close = () => setModal(null);

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900 md:text-3xl">Applicants</h1>
          <p className="mt-1 text-xs text-stone-500">Skills match compares each candidate's profile skills with this job's required skills. It is a quick guide, not a judgement of the person.</p>
        </div>
        <Link to="/recruiter/jobs" className="text-sm font-medium text-brand-700 hover:underline">← Back to jobs</Link>
      </header>
      <div className={`${card} grid gap-3 sm:grid-cols-3`}>
        <select aria-label="Filter applicants by status" className={input} value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All statuses</option>{APPLICATION_STATUS.map((s) => <option key={s}>{s}</option>)}
        </select>
        <input aria-label="Filter by skills" className={input} placeholder="Skills (comma separated)" value={filters.skills} onChange={(e) => setFilters({ ...filters, skills: e.target.value })} />
        <input aria-label="Minimum years of experience" className={input} type="number" min="0" placeholder="Min experience (yrs)" value={filters.minExp} onChange={(e) => setFilters({ ...filters, minExp: e.target.value })} />
      </div>

      {loading ? <Loader /> : error ? <ErrorState message={error} onRetry={reload} /> : !data.length ? <EmptyState title="No applicants match" /> : (
        <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="w-full">
            <thead className="border-b border-stone-200 bg-[#faf8f5]"><tr>{['Candidate', 'Experience & skills', 'Skills match', 'Applied', 'Status', 'Actions'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-stone-100">
              {data.map((a) => {
                const next = NEXT_STATUS[a.status] || [];
                return (
                  <tr key={a._id} className="align-top transition hover:bg-[#faf8f5]">
                    <td className={td}><span className="font-semibold text-stone-900">{a.candidateId.name}</span><br /><span className="text-xs text-stone-500">{a.candidateId.email}</span></td>
                    <td className={td}>{a.profile?.experienceYears ?? 0} yrs<div className="mt-1.5 flex max-w-xs flex-wrap gap-1">{a.profile?.skills?.slice(0, 5).map((s) => <span key={s} className="rounded-full bg-stone-100 px-2 py-0.5 text-xs text-stone-700">{s}</span>)}</div></td>
                    <td className={td} title={a.match?.note}>
                      {a.match?.percent == null ? <span className="text-stone-500">n/a</span> : (
                        <div className="w-36"><b className="text-stone-900">{a.match.percent}%</b>
                          {a.match.matched.length > 0 && <p className="text-xs text-emerald-700">Has: {a.match.matched.join(', ')}</p>}
                          {a.match.missing.length > 0 && <p className="text-xs text-amber-700">Missing: {a.match.missing.join(', ')}</p>}
                        </div>
                      )}
                    </td>
                    <td className={td}>{fmtDate(a.appliedAt)}</td>
                    <td className={td}><StatusBadge status={a.status} /></td>
                    <td className={`${td} space-y-2`}>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
                        <button type="button" className="font-medium text-brand-700 hover:underline" onClick={() => setModal({ type: 'profile', app: a })}>Profile</button>
                        <a className="font-medium text-brand-700 hover:underline" href={fileLink(a.resume.url)} target="_blank" rel="noreferrer">Resume</a>
                        <button type="button" className="font-medium text-stone-600 hover:text-stone-900" onClick={() => setModal({ type: 'notes', app: a })}>Notes</button>
                        {a.status === 'Selected' && <button type="button" className="font-medium text-emerald-700 hover:underline" onClick={() => setModal({ type: 'offer', app: a })}>Offer letter</button>}
                        {['Shortlisted', 'Interview Scheduled'].includes(a.status) && <button type="button" className="font-medium text-teal-700 hover:underline" onClick={() => setModal({ type: 'schedule', app: a })}>Schedule interview</button>}
                      </div>
                      {next.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">{next.map((s) => <button type="button" key={s} className="rounded-lg border border-stone-300 bg-white px-2.5 py-0.5 text-xs font-medium text-stone-700 hover:bg-stone-100" onClick={() => setModal({ type: 'status', app: a, next: s })}>→ {s}</button>)}</div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Pagination meta={meta} onPage={setPage} />

      {modal?.type === 'status' && <StatusModal {...modal} onClose={close} onDone={() => { close(); reload(); }} />}
      {modal?.type === 'notes' && <NotesModal app={modal.app} onClose={close} />}
      {modal?.type === 'profile' && <ProfileModal app={modal.app} onClose={close} />}
      {modal?.type === 'offer' && <OfferModal application={modal.app} onClose={close} />}
      {modal?.type === 'schedule' && <ScheduleModal application={modal.app} onClose={close} onDone={() => { close(); reload(); }} />}
    </div>
  );
}

function StatusModal({ app, next, onClose, onDone }) {
  const [note, setNote] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    try { await api.patch(`/applications/${app._id}/status`, { status: next, note: note || undefined }); toast.success(`Moved to ${next}`); onDone(); } catch (err) { toast.error(errMsg(err)); }
  };
  return (
    <Modal title={`Move ${app.candidateId.name} to "${next}"`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <textarea rows={3} className={input} placeholder="Optional message the candidate can see (feedback)" value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="flex justify-end gap-2"><button type="button" className={btnGhost} onClick={onClose}>Cancel</button><button className={btnPrimary}>Confirm</button></div>
      </form>
    </Modal>
  );
}

function NotesModal({ app, onClose }) {
  const { data, loading, reload } = useFetch(() => api.get(`/applications/${app._id}/notes`), [app._id]);
  const fb = useFetch(() => api.get(`/feedback/application/${app._id}`), [app._id]);
  const [text, setText] = useState('');
  const add = async (e) => {
    e.preventDefault();
    try { await api.post(`/applications/${app._id}/notes`, { text }); setText(''); reload(); } catch (err) { toast.error(errMsg(err)); }
  };
  return (
    <Modal title={`Notes & feedback: ${app.candidateId.name}`} onClose={onClose} wide>
      <p className="mb-2 text-xs text-stone-500">Internal notes are never shown to candidates.</p>
      {loading ? <Loader /> : (
        <ul className="mb-3 max-h-48 space-y-2 overflow-y-auto text-sm">
          {!data.length && <li className="text-stone-500">No notes yet</li>}
          {data.map((n) => <li key={n._id} className="rounded bg-stone-50 p-2">{n.text}<div className="text-xs text-stone-500">{n.by?.name} · {fmtDateTime(n.at)}</div></li>)}
        </ul>
      )}
      <form onSubmit={add} className="flex gap-2"><input className={input} placeholder="Add a note" value={text} onChange={(e) => setText(e.target.value)} required /><button className={btnPrimary}>Add</button></form>

      <h3 className="mb-2 mt-5 font-semibold">Interview feedback history</h3>
      {fb.loading ? <Loader /> : !fb.data?.feedback.length ? <p className="text-sm text-stone-500">No feedback submitted yet</p> : (
        <div className="space-y-2 text-sm">
          <p>Overall average: <b>{fb.data.summary.overallAverage}/100</b> · {fb.data.summary.rounds.map((r) => `R${r.round}: ${r.average}`).join(' · ')}</p>
          {fb.data.feedback.map((f) => (
            <div key={f._id} className="rounded border border-stone-200 p-2">
              <b>Round {f.interviewId?.round}</b> by {f.interviewerId?.name}: <b>{f.totalScore}/100</b> · <span className="capitalize">{f.recommendation.replace('_', ' ')}</span>
              {f.comments && <p className="text-stone-600">{f.comments}</p>}
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}

function ProfileModal({ app, onClose }) {
  const { data: p, loading, error } = useFetch(() => api.get(`/candidates/${app.candidateId._id}`), [app._id]);
  return (
    <Modal title={app.candidateId.name} onClose={onClose} wide>
      {loading ? <Loader /> : error ? <p className="text-rose-600">{error}</p> : (
        <div className="space-y-3 text-sm">
          <p className="text-stone-600">{p.headline} · {p.location} · {p.experienceYears} yrs experience</p>
          {p.bio && <p>{p.bio}</p>}
          {p.skills?.length > 0 && <div className="flex flex-wrap gap-1">{p.skills.map((s) => <span key={s} className="rounded bg-brand-50 px-2 text-xs text-brand-700">{s}</span>)}</div>}
          {p.education?.length > 0 && <div><b>Education</b>{p.education.map((e, i) => <p key={i}>{e.degree} {e.field}, {e.institution} ({e.startYear}-{e.endYear})</p>)}</div>}
          {p.experience?.length > 0 && <div><b>Experience</b>{p.experience.map((e, i) => <p key={i}>{e.title} at {e.company} ({e.from}-{e.to || 'present'})</p>)}</div>}
          {p.projects?.length > 0 && <div><b>Projects</b>{p.projects.map((e, i) => <p key={i}>{e.title}: {e.description}</p>)}</div>}
          {app.coverLetter && <div><b>Cover letter</b><p className="whitespace-pre-line">{app.coverLetter}</p></div>}
          <div className="flex gap-4">{p.links?.linkedin && <a className="text-brand-600" href={p.links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}{p.links?.github && <a className="text-brand-600" href={p.links.github} target="_blank" rel="noreferrer">GitHub</a>}</div>
        </div>
      )}
    </Modal>
  );
}
