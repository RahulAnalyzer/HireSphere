import toast from 'react-hot-toast';
import api, { errMsg } from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import Loader from '../../components/common/Loader.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { btnGhost, btnPrimary, card } from '../../utils/ui.js';
import { fmtDate } from '../../utils/format.js';
import { downloadFile } from '../../utils/download.js';

export default function Offers() {
  const { data, loading, error, reload } = useFetch(() => api.get('/offers/my'), []);

  const respond = async (o, decision) => {
    if (!window.confirm(`Are you sure you want to ${decision === 'accepted' ? 'accept' : 'decline'} this offer?`)) return;
    try { await api.patch(`/offers/${o._id}/respond`, { decision }); toast.success(`Offer ${decision}`); reload(); } catch (e) { toast.error(errMsg(e)); }
  };

  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header className="border-b border-stone-200 pb-4">
        <h1 className="text-2xl font-semibold text-stone-900 md:text-3xl">Offers</h1>
        <p className="mt-1 text-sm text-stone-500">Review issued offer terms, download PDFs, and respond before the expiry date.</p>
      </header>
      {!data.length && <EmptyState title="No offers yet" hint="If a company selects you, the offer letter will appear here." />}
      {data.map((o) => {
        const expired = new Date(o.validUntil) < new Date();
        return (
          <div key={o._id} className={`${card} space-y-4`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-stone-900">{o.designation}</h2>
                <p className="mt-0.5 text-sm text-stone-500">{o.companyName}{o.jobId?.title ? ` · ${o.jobId.title}` : ''}</p>
              </div>
              <StatusBadge status={o.status} />
            </div>
            <dl className="grid gap-3 rounded-lg border border-stone-100 bg-[#faf8f5] p-4 text-sm sm:grid-cols-2">
              <div><dt className="text-xs text-stone-500">Annual compensation</dt><dd className="mt-0.5 font-medium text-stone-900 tabular-nums">{o.currency} {o.annualSalary.toLocaleString('en-IN')}</dd></div>
              <div><dt className="text-xs text-stone-500">Joining date</dt><dd className="mt-0.5 font-medium text-stone-900">{fmtDate(o.joiningDate)}</dd></div>
              <div><dt className="text-xs text-stone-500">Location</dt><dd className="mt-0.5 font-medium text-stone-900">{o.workLocation}</dd></div>
              <div><dt className="text-xs text-stone-500">Respond by</dt><dd className="mt-0.5 font-medium text-stone-900">{fmtDate(o.validUntil)}{expired && o.status === 'issued' ? ' (expired)' : ''}</dd></div>
            </dl>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btnGhost} onClick={() => downloadFile(`/offers/${o._id}/pdf`, `offer-letter-${o._id}.pdf`)}>Download offer letter (PDF)</button>
              {o.status === 'issued' && !expired && <><button type="button" className={btnPrimary} onClick={() => respond(o, 'accepted')}>Accept</button><button type="button" className={btnGhost} onClick={() => respond(o, 'declined')}>Decline</button></>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
