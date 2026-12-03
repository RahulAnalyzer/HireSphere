import api from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import Loader from '../../components/common/Loader.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { card } from '../../utils/ui.js';
import { fmtDateTime } from '../../utils/format.js';
import { downloadFile } from '../../utils/download.js';

function Section({ title, items }) {
  return (
    <section className="space-y-3">
      <h2 className="font-semibold">{title}</h2>
      {!items.length ? <EmptyState title={`No ${title.toLowerCase()}`} /> : items.map((i) => (
        <div key={i._id} className={`${card} flex flex-wrap justify-between gap-2`}>
          <div className="text-sm">
            <p className="font-semibold">{i.jobId?.title} · Round {i.round}</p>
            <p>{fmtDateTime(i.scheduledAt)} · {i.durationMins} min · <span className="capitalize">{i.interviewType}</span></p>
            {i.meetingLink && <a className="text-brand-600" href={i.meetingLink} target="_blank" rel="noreferrer">Join meeting</a>}
            {i.location && <p className="text-stone-500">{i.location}</p>}
            <p className="text-stone-500">Interviewer: {i.interviewerIds?.map((u) => u.name).join(', ')}</p>
            {i.status !== 'cancelled' && <button className="mt-1 text-brand-700 underline underline-offset-2" onClick={() => downloadFile(`/interviews/${i._id}/ics`, `interview-${i._id}.ics`)}>Add to my calendar (.ics)</button>}
          </div>
          <StatusBadge status={i.status} />
        </div>
      ))}
    </section>
  );
}

export default function CandidateInterviews() {
  const up = useFetch(() => api.get('/interviews/my', { params: { scope: 'upcoming' } }), []);
  const past = useFetch(() => api.get('/interviews/my', { params: { scope: 'past' } }), []);
  if (up.loading || past.loading) return <Loader />;
  if (up.error) return <ErrorState message={up.error} onRetry={up.reload} />;
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <h1 className="text-2xl font-semibold">Interviews</h1>
      <Section title="Upcoming" items={up.data || []} />
      <Section title="Past" items={past.data || []} />
    </div>
  );
}
