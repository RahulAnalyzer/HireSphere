import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg, fileLink } from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import Loader from '../../components/common/Loader.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import Field from '../../components/common/Field.jsx';
import ListEditor from '../../components/common/ListEditor.jsx';
import ResumeAutofill from '../../components/common/ResumeAutofill.jsx';
import { btnPrimary, card, input, label } from '../../utils/ui.js';
import { csv } from '../../utils/format.js';

export default function Profile() {
  const { data, loading, error, reload } = useFetch(() => api.get('/candidates/me'), []);
  const [f, setF] = useState(null);
  const [skills, setSkills] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (data) { setF(data); setSkills((data.skills || []).join(', ')); }
  }, [data]);

  if (loading || !f) return error ? <ErrorState message={error} onRetry={reload} /> : <Loader />;

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  // values approved in the autofill review modal go into the form only; the user still presses Save
  const applyParsed = (p) => {
    setF((cur) => ({ ...cur, ...(p.phone !== undefined && { phone: p.phone }), ...(p.experienceYears !== undefined && { experienceYears: p.experienceYears }),
      links: { ...cur.links, ...(p.linkedin !== undefined && { linkedin: p.linkedin }), ...(p.github !== undefined && { github: p.github }) } }));
    if (p.skills) setSkills((cur) => [...new Set([...csv(cur), ...p.skills])].join(', '));
  };
  // drop blank rows and empty fields so server validation (e.g. numeric years) never sees ''
  const clean = (arr, required) => (arr || []).filter((x) => x[required]).map((x) => Object.fromEntries(Object.entries(x).filter(([k, v]) => k !== '_id' && v !== '' && v != null)));

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.put('/candidates/me', {
        headline: f.headline || '', bio: f.bio || '', phone: f.phone || '', location: f.location || '',
        experienceYears: Number(f.experienceYears) || 0, skills: csv(skills),
        education: clean(f.education, 'institution'), experience: clean(f.experience, 'company'),
        certifications: clean(f.certifications, 'name'), projects: clean(f.projects, 'title'),
        links: { linkedin: f.links?.linkedin || '', github: f.links?.github || '' },
      });
      toast.success('Profile saved');
      reload();
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  const upload = (field, path) => async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append(field, file);
    try { await api.post(path, fd); toast.success('Uploaded'); reload(); } catch (err) { toast.error(errMsg(err)); }
    e.target.value = '';
  };

  return (
    <form onSubmit={save} className="mx-auto max-w-3xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900 md:text-3xl">My profile</h1>
          <p className="mt-1 text-sm text-stone-500">Keep your skills, experience, and resume current for faster applications.</p>
        </div>
        <span className="rounded-full bg-brand-100 px-3 py-1 text-sm font-medium text-brand-700 tabular-nums">{data.completion}% complete</span>
      </header>

      <div className={`${card} grid gap-6 sm:grid-cols-2`}>
        <div className="flex items-center gap-4">
          {data.avatar ? (
            <img src={fileLink(data.avatar)} alt="Candidate profile" className="h-16 w-16 shrink-0 rounded-full border border-stone-200 object-cover" />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700" aria-hidden="true">
              <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="4" />
                <path d="M20 21a8 8 0 1 0-16 0" />
              </svg>
            </div>
          )}
          <div className="min-w-0">
            <label className={label}>Profile photo</label>
            <input type="file" accept="image/*" onChange={upload('avatar', '/candidates/me/avatar')} className="text-xs text-stone-600" />
          </div>
        </div>
        <div className="border-t border-stone-100 pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
          <div className="mb-3"><ResumeAutofill onApply={applyParsed} /></div>
          <label className={label}>Resume (PDF, max 5 MB)</label>
          <input type="file" accept="application/pdf" onChange={upload('resume', '/candidates/me/resume')} className="text-xs text-stone-600" />
          {data.resume?.url && <a href={fileLink(data.resume.url)} target="_blank" rel="noreferrer" className="mt-1.5 block text-sm font-medium text-brand-700 underline underline-offset-2">View: {data.resume.originalName}</a>}
        </div>
      </div>

      <div className={`${card} grid gap-4 sm:grid-cols-2`}>
        <Field label="Headline" className="sm:col-span-2" placeholder="e.g. Full-stack developer" value={f.headline || ''} onChange={set('headline')} />
        <Field label="Phone" value={f.phone || ''} onChange={set('phone')} />
        <Field label="Location" value={f.location || ''} onChange={set('location')} />
        <Field label="Years of experience" type="number" min="0" value={f.experienceYears ?? 0} onChange={set('experienceYears')} />
        <Field label="Skills (comma separated)" value={skills} onChange={(e) => setSkills(e.target.value)} />
        <div className="sm:col-span-2"><label className={label}>About you</label><textarea rows={4} className={input} value={f.bio || ''} onChange={set('bio')} /></div>
        <Field label="LinkedIn URL" value={f.links?.linkedin || ''} onChange={(e) => setF({ ...f, links: { ...f.links, linkedin: e.target.value } })} />
        <Field label="GitHub URL" value={f.links?.github || ''} onChange={(e) => setF({ ...f, links: { ...f.links, github: e.target.value } })} />
      </div>

      <div className={`${card} space-y-6`}>
        <ListEditor title="Education" items={f.education} onChange={(v) => setF({ ...f, education: v })} fields={[{ key: 'institution', placeholder: 'Institution' }, { key: 'degree', placeholder: 'Degree' }, { key: 'field', placeholder: 'Field' }, { key: 'startYear', placeholder: 'Start', type: 'number' }, { key: 'endYear', placeholder: 'End', type: 'number' }]} />
        <ListEditor title="Work experience" items={f.experience} onChange={(v) => setF({ ...f, experience: v })} fields={[{ key: 'company', placeholder: 'Company' }, { key: 'title', placeholder: 'Role' }, { key: 'from', placeholder: 'From' }, { key: 'to', placeholder: 'To' }, { key: 'description', placeholder: 'What you did' }]} />
        <ListEditor title="Certifications" items={f.certifications} onChange={(v) => setF({ ...f, certifications: v })} fields={[{ key: 'name', placeholder: 'Name' }, { key: 'issuer', placeholder: 'Issuer' }, { key: 'year', placeholder: 'Year', type: 'number' }]} />
        <ListEditor title="Projects" items={f.projects} onChange={(v) => setF({ ...f, projects: v })} fields={[{ key: 'title', placeholder: 'Title' }, { key: 'description', placeholder: 'Description' }, { key: 'link', placeholder: 'Link (https://...)' }]} />
      </div>

      <button className={btnPrimary} disabled={busy}>{busy ? 'Saving...' : 'Save profile'}</button>
    </form>
  );
}
