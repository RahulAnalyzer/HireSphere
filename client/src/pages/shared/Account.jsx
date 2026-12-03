import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../api/axios.js';
import { setUserName } from '../../features/auth/authSlice.js';
import Field from '../../components/common/Field.jsx';
import { btnPrimary, card } from '../../utils/ui.js';

export default function Account() {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const [name, setName] = useState(user.name);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });

  const saveName = async (e) => {
    e.preventDefault();
    try { await api.patch('/users/me', { name }); dispatch(setUserName(name)); toast.success('Name updated'); } catch (err) { toast.error(errMsg(err)); }
  };
  const savePw = async (e) => {
    e.preventDefault();
    try { await api.patch('/auth/change-password', pw); setPw({ currentPassword: '', newPassword: '' }); toast.success('Password changed'); } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold">Account</h1>
      <form onSubmit={saveName} className={`${card} space-y-4`}>
        <Field label="Email" value={user.email} disabled />
        <Field label="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <button className={btnPrimary}>Save</button>
      </form>
      <form onSubmit={savePw} className={`${card} space-y-4`}>
        <h2 className="font-semibold">Change password</h2>
        <Field label="Current password" type="password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
        <Field label="New password" type="password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
        <button className={btnPrimary}>Update password</button>
      </form>
    </div>
  );
}
