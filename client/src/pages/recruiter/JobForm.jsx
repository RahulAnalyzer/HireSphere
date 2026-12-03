import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../api/axios.js';
import Field from '../../components/common/Field.jsx';
import { btnGhost, btnPrimary, card, input, label } from '../../utils/ui.js';
import { csv, lines } from '../../utils/format.js';

const EMPTY = { title: '', description: '', jobType: 'full-time', location: '', experience: 0, salaryMin: '', salaryMax: '', skills: '', responsibilities: '', qualifications: '', deadline: '', vacancyCount: 1 };

export default function JobForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [f, setF] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    if (!id) return;
    api.get(`/jobs/${id}`).then(({ data }) => {
      const j = data.data;
      setF({ title: j.title, description: j.description, jobType: j.jobType, location: j.location, experience: j.experience, salaryMin: j.salaryRange.min, salaryMax: j.salaryRange.max, skills: j.requiredSkills.join(', '), responsibilities: j.responsibilities.join('\n'), qualifications: j.qualifications.join('\n'), deadline: j.deadline.slice(0, 10), vacancyCount: j.vacancyCount });
    }).catch((e) => toast.error(errMsg(e)));
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    const body = {
      title: f.title, description: f.description, jobType: f.jobType, location: f.location,
      experience: Number(f.experience) || 0, vacancyCount: Number(f.vacancyCount) || 1,
      salaryRange: { min: Number(f.salaryMin) || 0, max: Number(f.salaryMax) || 0 },
      requiredSkills: csv(f.skills), responsibilities: lines(f.responsibilities), qualifications: lines(f.qualifications),
      deadline: new Date(`${f.deadline}T23:59:59`).toISOString(),
    };
    setBusy(true);
    try {
      if (id) await api.put(`/jobs/${id}`, body); else await api.post('/jobs', body);
      toast.success(id ? 'Job updated' : 'Job posted');
      navigate('/recruiter/jobs');
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-3xl space-y-5">
      <h1 className="text-2xl font-semibold">{id ? 'Edit job' : 'Post a job'}</h1>
      <div className={`${card} grid gap-4 sm:grid-cols-2`}>
        <Field label="Job title" className="sm:col-span-2" value={f.title} onChange={set('title')} required />
        <Field label="Job type" as="select" value={f.jobType} onChange={set('jobType')}>{['full-time', 'part-time', 'contract', 'internship', 'remote'].map((t) => <option key={t}>{t}</option>)}</Field>
        <Field label="Location" value={f.location} onChange={set('location')} required />
        <Field label="Min experience (years)" type="number" min="0" value={f.experience} onChange={set('experience')} />
        <Field label="Vacancies" type="number" min="1" value={f.vacancyCount} onChange={set('vacancyCount')} />
        <Field label="Salary min (₹/yr)" type="number" min="0" value={f.salaryMin} onChange={set('salaryMin')} />
        <Field label="Salary max (₹/yr)" type="number" min="0" value={f.salaryMax} onChange={set('salaryMax')} />
        <Field label="Application deadline" type="date" value={f.deadline} onChange={set('deadline')} required />
        <Field label="Required skills (comma separated)" value={f.skills} onChange={set('skills')} required />
        <div className="sm:col-span-2"><label className={label}>Description</label><textarea rows={5} className={input} value={f.description} onChange={set('description')} required /></div>
        <div><label className={label}>Responsibilities (one per line)</label><textarea rows={5} className={input} value={f.responsibilities} onChange={set('responsibilities')} /></div>
        <div><label className={label}>Qualifications (one per line)</label><textarea rows={5} className={input} value={f.qualifications} onChange={set('qualifications')} /></div>
      </div>
      <div className="flex gap-2"><button className={btnPrimary} disabled={busy}>{busy ? 'Saving...' : id ? 'Save changes' : 'Publish job'}</button><button type="button" className={btnGhost} onClick={() => navigate(-1)}>Cancel</button></div>
    </form>
  );
}
