import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg, fileLink } from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import Loader from '../../components/common/Loader.jsx';
import Field from '../../components/common/Field.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { btnPrimary, card, input, label } from '../../utils/ui.js';

const EMPTY = { name: '', description: '', website: '', industry: '', location: '' };

export default function Company() {
  const { data, loading, reload } = useFetch(() => api.get('/companies/me'), []);
  const [f, setF] = useState(EMPTY);

  useEffect(() => { if (data) setF({ ...EMPTY, ...data }); }, [data]);
  if (loading) return <Loader />;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    const body = { name: f.name, description: f.description, website: f.website, industry: f.industry, location: f.location };
    try {
      if (data) await api.put(`/companies/${data._id}`, body);
      else await api.post('/companies', body);
      toast.success('Company saved');
      reload();
    } catch (err) { toast.error(errMsg(err)); }
  };

  const logo = async (e) => {
    const fd = new FormData();
    fd.append('logo', e.target.files[0]);
    try { await api.post(`/companies/${data._id}/logo`, fd); toast.success('Logo updated'); reload(); } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <form onSubmit={save} className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-semibold">Company profile</h1>{data && <StatusBadge status={data.verificationStatus} />}</div>
      {data?.verificationStatus === 'rejected' && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">Rejected{data.verificationNote ? `: ${data.verificationNote}` : ''}</p>}
      <div className={`${card} grid gap-4 sm:grid-cols-2`}>
        <Field label="Company name" className="sm:col-span-2" value={f.name} onChange={set('name')} required />
        <Field label="Industry" value={f.industry} onChange={set('industry')} />
        <Field label="Location" value={f.location} onChange={set('location')} />
        <Field label="Website" className="sm:col-span-2" placeholder="https://" value={f.website} onChange={set('website')} />
        <div className="sm:col-span-2"><label className={label}>Description</label><textarea rows={5} className={input} value={f.description} onChange={set('description')} /></div>
        {data && (
          <div className="sm:col-span-2 flex items-center gap-4">
            {data.logo && <img src={fileLink(data.logo)} alt="" className="h-14 w-14 rounded-lg object-cover" />}
            <div><label className={label}>Logo (PNG/JPG, max 2 MB)</label><input type="file" accept="image/*" onChange={logo} className="text-xs" /></div>
          </div>
        )}
      </div>
      <button className={btnPrimary}>{data ? 'Save changes' : 'Create company'}</button>
    </form>
  );
}
