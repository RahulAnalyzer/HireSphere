import { useState } from 'react';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import Loader from '../../components/common/Loader.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Modal from '../../components/common/Modal.jsx';
import Field from '../../components/common/Field.jsx';
import { btnGhost, btnPrimary, card, input, label } from '../../utils/ui.js';
import { fmtDateTime, toInputDateTime } from '../../utils/format.js';
import { SCORE_FIELDS } from '../../utils/constants.js';
import { downloadFile } from '../../utils/download.js';

export default function RecruiterInterviews() {
  const [scope, setScope] = useState('upcoming');
  const { data, loading, error, reload } = useFetch(() => api.get('/interviews/my', { params: { scope } }), [scope]);
  const [modal, setModal] = useState(null); // { type: 'resched'|'feedback', interview }
  const me = useSelector((s) => s.auth.user._id);
  const cal = useFetch(() => api.get('/calendar/status'), []);
  const [sp, setSp] = useSearchParams();

  // Google sends the browser back here with ?calendar=connected|denied|error
  useEffect(() => {
    const r = sp.get('calendar');
    if (!r) return;
    if (r === 'connected') { toast.success('Google Calendar connected'); cal.reload(); }
    else toast.error(r === 'denied' ? 'Calendar access was not granted' : 'Could not connect Google Calendar');
    setSp({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const connect = async () => {
    try { const { data } = await api.get('/calendar/google/connect'); window.location.href = data.data.url; } catch (e) { toast.error(errMsg(e)); }
  };
  const disconnect = async () => {
    try { await api.delete('/calendar/google'); toast.success('Google Calendar disconnected'); cal.reload(); } catch (e) { toast.error(errMsg(e)); }
  };

  const cancel = async (i) => {
    if (!window.confirm('Cancel this interview?')) return;
    try { await api.patch(`/interviews/${i._id}/cancel`); toast.success('Interview cancelled'); reload(); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Interviews</h1>
        <div className="flex gap-2">{['upcoming', 'past'].map((s) => <button key={s} onClick={() => setScope(s)} className={`${btnGhost} capitalize ${scope === s ? '!border-brand-500 !text-brand-700' : ''}`}>{s}</button>)}</div>
      </div>
      <div className={`${card} flex flex-wrap items-center justify-between gap-3 text-sm`}>
        <div>
          <p className="font-medium">Google Calendar</p>
          <p className="text-stone-500">{!cal.data?.configured ? 'Not set up on this server. Add the Google keys to server/.env to enable it. Downloads (.ics) still work.' : cal.data.connected ? 'Connected. New interviews can be added to your calendar and the candidate gets an invite.' : 'Connect to add interviews to your calendar. You choose per interview, and you can disconnect any time.'}</p>
        </div>
        {cal.data?.configured && (cal.data.connected ? <button className={btnGhost} onClick={disconnect}>Disconnect</button> : <button className={btnPrimary} onClick={connect}>Connect Google Calendar</button>)}
      </div>
      {loading ? <Loader /> : error ? <ErrorState message={error} onRetry={reload} /> : !data.length ? <EmptyState title={`No ${scope} interviews`} /> : (
        <div className="space-y-3">
          {data.map((i) => (
            <div key={i._id} className={`${card} flex flex-wrap items-start justify-between gap-3`}>
              <div className="text-sm">
                <p className="font-semibold">{i.candidateId?.name} · {i.jobId?.title} · Round {i.round}</p>
                <p>{fmtDateTime(i.scheduledAt)} · {i.durationMins} min · <span className="capitalize">{i.interviewType}</span></p>
                {i.meetingLink && <a href={i.meetingLink} className="text-brand-600" target="_blank" rel="noreferrer">Meeting link</a>}
                {i.location && <p className="text-stone-500">{i.location}</p>}
                <p className="text-stone-500">Interviewers: {i.interviewerIds.map((u) => u.name).join(', ')}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <StatusBadge status={i.status} />
                <div className="flex gap-3 text-sm">
                  {i.status !== 'cancelled' && <button className="text-stone-600" onClick={() => downloadFile(`/interviews/${i._id}/ics`, `interview-${i._id}.ics`)}>Add to calendar (.ics)</button>}
                  {i.status !== 'cancelled' && i.interviewerIds.some((u) => u._id === me) && <button className="text-brand-600" onClick={() => setModal({ type: 'feedback', interview: i })}>Feedback</button>}
                  {i.status === 'scheduled' && <><button className="text-stone-600" onClick={() => setModal({ type: 'resched', interview: i })}>Reschedule</button><button className="text-rose-600" onClick={() => cancel(i)}>Cancel</button></>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {modal?.type === 'resched' && <Reschedule interview={modal.interview} onClose={() => setModal(null)} onDone={() => { setModal(null); reload(); }} />}
      {modal?.type === 'feedback' && <Scorecard interview={modal.interview} onClose={() => setModal(null)} onDone={() => { setModal(null); reload(); }} />}
    </div>
  );
}

function Reschedule({ interview, onClose, onDone }) {
  const [at, setAt] = useState(toInputDateTime(interview.scheduledAt));
  const submit = async (e) => {
    e.preventDefault();
    try { await api.patch(`/interviews/${interview._id}`, { scheduledAt: new Date(at).toISOString() }); toast.success('Rescheduled'); onDone(); } catch (err) { toast.error(errMsg(err)); }
  };
  return (
    <Modal title="Reschedule interview" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <Field label="New date & time" type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} required />
        <div className="flex justify-end gap-2"><button type="button" className={btnGhost} onClick={onClose}>Cancel</button><button className={btnPrimary}>Save</button></div>
      </form>
    </Modal>
  );
}

function Scorecard({ interview, onClose, onDone }) {
  const [r, setR] = useState({ technical: 0, problemSolving: 0, communication: 0, practical: 0, confidence: 0 });
  const [comments, setComments] = useState('');
  const [recommendation, setRecommendation] = useState('hire');
  const total = Object.values(r).reduce((s, n) => s + Number(n || 0), 0);

  const submit = async (e) => {
    e.preventDefault();
    try { await api.post('/feedback', { interviewId: interview._id, ratings: r, comments, recommendation }); toast.success('Feedback submitted'); onDone(); } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <Modal title={`Scorecard: ${interview.candidateId?.name} (Round ${interview.round})`} onClose={onClose} wide>
      <form onSubmit={submit} className="space-y-3">
        {SCORE_FIELDS.map((s) => (
          <div key={s.key} className="flex items-center gap-3">
            <label className="w-48 text-sm">{s.label} <span className="text-stone-500">/ {s.max}</span></label>
            <input type="range" min="0" max={s.max} value={r[s.key]} onChange={(e) => setR({ ...r, [s.key]: Number(e.target.value) })} className="flex-1" />
            <span className="w-8 text-right text-sm font-medium">{r[s.key]}</span>
          </div>
        ))}
        <p className="text-right text-lg font-semibold">Total: {total} / 100</p>
        <div><label className={label}>Remarks</label><textarea rows={3} className={input} value={comments} onChange={(e) => setComments(e.target.value)} /></div>
        <Field label="Recommendation" as="select" value={recommendation} onChange={(e) => setRecommendation(e.target.value)}>
          <option value="strong_hire">Strong hire</option><option value="hire">Hire</option><option value="hold">Hold</option><option value="no_hire">No hire</option>
        </Field>
        <div className="flex justify-end gap-2"><button type="button" className={btnGhost} onClick={onClose}>Cancel</button><button className={btnPrimary}>Submit feedback</button></div>
      </form>
    </Modal>
  );
}
