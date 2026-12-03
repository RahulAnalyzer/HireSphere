import { useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import Modal from '../common/Modal.jsx';
import Field from '../common/Field.jsx';
import { btnGhost, btnPrimary, label } from '../../utils/ui.js';

export default function ScheduleModal({ application, onClose, onDone }) {
  const recruiters = useFetch(() => api.get('/users/recruiters'), []);
  const cal = useFetch(() => api.get('/calendar/status'), []);
  const [addToCalendar, setAddToCalendar] = useState(false);
  const [f, setF] = useState({ scheduledAt: '', durationMins: 60, interviewType: 'online', meetingLink: '', location: '', interviewerIds: [] });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/interviews', {
        applicationId: application._id, scheduledAt: new Date(f.scheduledAt).toISOString(), durationMins: Number(f.durationMins),
        interviewType: f.interviewType, meetingLink: f.meetingLink, location: f.location, interviewerIds: f.interviewerIds, addToCalendar,
      });
      toast.success('Interview scheduled');
      if (data.data.calendar?.status === 'synced') toast.success('Added to your Google Calendar. The candidate was invited.');
      if (data.data.calendar?.status === 'failed') toast.error(`Interview saved, but the calendar event failed: ${data.data.calendar.message}`);
      onDone();
    } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <Modal title={`Schedule interview: ${application.candidateId.name}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Date & time" type="datetime-local" value={f.scheduledAt} onChange={set('scheduledAt')} required />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Duration (mins)" type="number" min="15" step="15" value={f.durationMins} onChange={set('durationMins')} />
          <Field label="Type" as="select" value={f.interviewType} onChange={set('interviewType')}><option value="online">Online</option><option value="onsite">Onsite</option><option value="phone">Phone</option></Field>
        </div>
        {f.interviewType === 'online' && <Field label="Meeting link" placeholder="https://meet.google.com/..." value={f.meetingLink} onChange={set('meetingLink')} />}
        {f.interviewType === 'onsite' && <Field label="Location" value={f.location} onChange={set('location')} />}
        <div>
          <label className={label}>Interviewers (leave empty to interview yourself)</label>
          <select multiple className="h-24 w-full rounded-lg border border-stone-300 p-2 text-sm" value={f.interviewerIds} onChange={(e) => setF({ ...f, interviewerIds: [...e.target.selectedOptions].map((o) => o.value) })}>
            {recruiters.data?.map((r) => <option key={r._id} value={r._id}>{r.name} ({r.email})</option>)}
          </select>
        </div>
        {cal.data?.connected ? (
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={addToCalendar} onChange={(e) => setAddToCalendar(e.target.checked)} /><span>Add to my Google Calendar and email the candidate an invite</span></label>
        ) : (
          <p className="text-xs text-stone-500">Connect Google Calendar on the Interviews page to add events automatically. You can always download an .ics file instead.</p>
        )}
        <div className="flex justify-end gap-2"><button type="button" className={btnGhost} onClick={onClose}>Cancel</button><button className={btnPrimary}>Schedule</button></div>
      </form>
    </Modal>
  );
}
