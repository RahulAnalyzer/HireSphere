import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../api/axios.js';
import Modal from './Modal.jsx';
import { btnGhost, btnPrimary, input, label } from '../../utils/ui.js';
import { csv } from '../../utils/format.js';

// Upload a PDF -> server suggests details -> user edits/approves -> values are copied into the profile FORM.
// Nothing is saved until the user presses "Save profile", so there are two review points.
export default function ResumeAutofill({ onApply }) {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [f, setF] = useState(null);

  const pick = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const fd = new FormData();
    fd.append('resume', file);
    setBusy(true);
    try {
      const { data } = await api.post('/candidates/me/resume/parse', fd);
      const x = data.data.extracted;
      setResult(data.data);
      setF({ phone: x.phone, experienceYears: x.experienceYears ?? '', skills: x.skills.join(', '), linkedin: x.links.linkedin, github: x.links.github,
        use: { phone: !!x.phone, experienceYears: x.experienceYears !== null, skills: x.skills.length > 0, linkedin: !!x.links.linkedin, github: !!x.links.github } });
    } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const use = (k) => (e) => setF({ ...f, use: { ...f.use, [k]: e.target.checked } });

  const apply = () => {
    const patch = {};
    if (f.use.phone) patch.phone = f.phone;
    if (f.use.experienceYears && f.experienceYears !== '') patch.experienceYears = Number(f.experienceYears);
    if (f.use.skills) patch.skills = csv(f.skills);
    if (f.use.linkedin) patch.linkedin = f.linkedin;
    if (f.use.github) patch.github = f.github;
    onApply(patch);
    setResult(null);
    toast.success('Added to your profile form. Review it and press Save profile.');
  };

  const row = (k, text, props = {}) => (
    <div className="flex items-start gap-2">
      <input type="checkbox" className="mt-9" checked={f.use[k]} onChange={use(k)} aria-label={`Use ${text}`} />
      <div className="flex-1"><label className={label}>{text}</label><input className={input} value={f[k]} onChange={set(k)} {...props} /></div>
    </div>
  );

  return (
    <>
      <input ref={fileRef} type="file" accept="application/pdf" className="hidden" onChange={pick} />
      <button type="button" className={btnGhost} disabled={busy} onClick={() => fileRef.current.click()}>{busy ? 'Reading your resume...' : 'Autofill from a PDF resume'}</button>

      {result && (
        <Modal title="Check the details we found" onClose={() => setResult(null)} wide>
          <p className="mb-3 text-sm text-stone-500">These are suggestions read from your PDF, and they may be wrong. Edit anything, untick what you do not want, then add it to your profile form.</p>
          {result.warnings.map((w) => <p key={w} className="mb-2 rounded bg-amber-50 p-2 text-xs text-amber-800">{w}</p>)}
          <div className="mb-3 rounded bg-stone-50 p-3 text-sm">
            <p><b>Name found:</b> {result.extracted.name || 'not found'}</p>
            <p><b>Email found:</b> {result.extracted.email || 'not found'}</p>
            <p className="text-xs text-stone-500">Name and email belong to your account, so they are shown for reference only.</p>
          </div>
          <div className="space-y-3">
            {row('phone', 'Phone')}
            {row('experienceYears', 'Years of experience', { type: 'number', min: 0 })}
            {row('skills', 'Skills (comma separated)')}
            {row('linkedin', 'LinkedIn')}
            {row('github', 'GitHub')}
          </div>
          {result.extracted.educationHints.length > 0 && (
            <div className="mt-3 text-sm"><p className="font-medium">Education lines spotted (add them yourself below if correct)</p><ul className="list-disc pl-5 text-stone-600">{result.extracted.educationHints.map((h) => <li key={h}>{h}</li>)}</ul></div>
          )}
          <div className="mt-5 flex justify-end gap-2"><button className={btnGhost} onClick={() => setResult(null)}>Discard</button><button className={btnPrimary} onClick={apply}>Add to my profile</button></div>
        </Modal>
      )}
    </>
  );
}
