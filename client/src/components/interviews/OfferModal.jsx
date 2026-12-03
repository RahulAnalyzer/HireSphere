import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import Modal from '../common/Modal.jsx';
import Loader from '../common/Loader.jsx';
import Field from '../common/Field.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import { btnGhost, btnPrimary, input, label } from '../../utils/ui.js';
import { lines } from '../../utils/format.js';
import { downloadFile } from '../../utils/download.js';

const EMPTY = { designation: '', annualSalary: '', joiningDate: '', workLocation: '', probationMonths: 0, validUntil: '', benefits: '', notes: '' };
const day = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

// Offer details are typed and approved by the recruiter; the PDF only uses what is saved here.
export default function OfferModal({ application, jobTitle, onClose }) {
  const { data: offer, loading, reload } = useFetch(() => api.get(`/offers/application/${application._id}`), [application._id]);
  const [f, setF] = useState({ ...EMPTY, designation: jobTitle || '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const locked = offer && offer.status !== 'draft';

  useEffect(() => {
    if (offer) setF({ designation: offer.designation, annualSalary: offer.annualSalary, joiningDate: day(offer.joiningDate), workLocation: offer.workLocation, probationMonths: offer.probationMonths, validUntil: day(offer.validUntil), benefits: offer.benefits.join('\n'), notes: offer.notes || '' });
  }, [offer]);

  const body = () => ({ designation: f.designation, annualSalary: Number(f.annualSalary), joiningDate: new Date(`${f.joiningDate}T09:00:00`).toISOString(), workLocation: f.workLocation, probationMonths: Number(f.probationMonths) || 0, validUntil: new Date(`${f.validUntil}T23:59:59`).toISOString(), benefits: lines(f.benefits), notes: f.notes || undefined });
  const run = async (fn, msg) => { try { await fn(); toast.success(msg); reload(); } catch (e) { toast.error(errMsg(e)); } };

  const save = (e) => {
    e.preventDefault();
    return run(() => (offer ? api.put(`/offers/${offer._id}`, body()) : api.post('/offers', { applicationId: application._id, ...body() })), 'Offer draft saved');
  };

  return (
    <Modal title={`Offer letter: ${application.candidateId.name}`} onClose={onClose} wide>
      {loading ? <Loader /> : (
        <form onSubmit={save} className="space-y-3">
          {offer && <p className="text-sm">Status: <StatusBadge status={offer.status} /></p>}
          <fieldset disabled={locked} className="grid gap-3 sm:grid-cols-2">
            <Field label="Designation" value={f.designation} onChange={set('designation')} required />
            <Field label="Annual compensation (INR)" type="number" min="1" value={f.annualSalary} onChange={set('annualSalary')} required />
            <Field label="Joining date" type="date" value={f.joiningDate} onChange={set('joiningDate')} required />
            <Field label="Offer valid until" type="date" value={f.validUntil} onChange={set('validUntil')} required />
            <Field label="Work location" value={f.workLocation} onChange={set('workLocation')} required />
            <Field label="Probation (months)" type="number" min="0" max="12" value={f.probationMonths} onChange={set('probationMonths')} />
            <div><label className={label}>Benefits (one per line)</label><textarea rows={4} className={input} value={f.benefits} onChange={set('benefits')} /></div>
            <div><label className={label}>Additional notes</label><textarea rows={4} className={input} value={f.notes} onChange={set('notes')} /></div>
          </fieldset>
          <p className="text-xs text-stone-500">Check every detail before issuing. The letter is generated only from the values above.</p>
          <div className="flex flex-wrap justify-end gap-2">
            {offer && <button type="button" className={btnGhost} onClick={() => downloadFile(`/offers/${offer._id}/pdf`, `offer-letter-${offer._id}.pdf`)}>{offer.status === 'draft' ? 'Preview PDF' : 'Download PDF'}</button>}
            {offer && !['accepted', 'declined', 'withdrawn'].includes(offer.status) && <button type="button" className={btnGhost} onClick={() => window.confirm('Withdraw this offer?') && run(() => api.patch(`/offers/${offer._id}/withdraw`), 'Offer withdrawn')}>Withdraw</button>}
            {!locked && <button className={btnGhost}>Save draft</button>}
            {offer?.status === 'draft' && <button type="button" className={btnPrimary} onClick={() => window.confirm('Send this offer to the candidate now?') && run(() => api.patch(`/offers/${offer._id}/issue`), 'Offer issued to the candidate')}>Issue to candidate</button>}
          </div>
        </form>
      )}
    </Modal>
  );
}
