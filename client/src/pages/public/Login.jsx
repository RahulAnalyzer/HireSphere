import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { login } from '../../features/auth/authSlice.js';
import Field from '../../components/common/Field.jsx';
import PasswordField from '../../components/auth/PasswordField.jsx';
import { AuthShell, FormError, Spinner } from '../../components/auth/AuthShell.jsx';
import { btnPrimary } from '../../utils/ui.js';

export default function Login() {
  const remembered = localStorage.getItem('rememberedEmail') || '';
  const [form, setForm] = useState({ email: remembered, password: '' });
  const [rememberMe, setRememberMe] = useState(Boolean(remembered));
  const [error, setError] = useState('');
  const loading = useSelector((s) => s.auth.loading);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const from = useLocation().state?.from?.pathname;

  const update = (key) => (e) => {
    if (error) setError('');
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const email = form.email.trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid email address.');
    if (!form.password) return setError('Enter your password.');

    const r = await dispatch(login({ email, password: form.password }));
    if (r.error) return setError(r.payload);

    if (rememberMe) localStorage.setItem('rememberedEmail', email);
    else localStorage.removeItem('rememberedEmail');

    toast.success('Welcome back');
    navigate(from || `/${r.payload.user.role}`, { replace: true });
  };

  return (
    <AuthShell
      title="Sign in to HireSphere"
      subtitle="Enter your credentials to access your workspace."
      footer={(
        <>
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-medium text-brand-700 underline-offset-4 hover:underline">
            Create account
          </Link>
        </>
      )}
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field
          label="Email address"
          type="email"
          placeholder="you@company.com"
          value={form.email}
          onChange={update('email')}
          autoComplete="email"
          required
        />

        <PasswordField
          label="Password"
          placeholder="Enter your password"
          value={form.password}
          onChange={update('password')}
          autoComplete="current-password"
          required
        />

        <div className="flex items-center justify-between gap-3 pt-0.5 text-sm">
          <label className="inline-flex cursor-pointer items-center gap-2 text-neutral-600 select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-neutral-300 text-brand-600 focus:ring-2 focus:ring-brand-200"
            />
            <span>Remember me</span>
          </label>

          <Link
            to="/forgot-password"
            className="font-medium text-brand-700 underline-offset-4 hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <FormError message={error} />

        <button type="submit" className={`${btnPrimary} w-full py-2.5`} disabled={loading}>
          {loading && <Spinner />}
          <span>{loading ? 'Signing in...' : 'Sign in'}</span>
        </button>
      </form>
    </AuthShell>
  );
}
