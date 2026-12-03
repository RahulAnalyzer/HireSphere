import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../api/axios.js';
import Field from '../../components/common/Field.jsx';
import PasswordField from '../../components/auth/PasswordField.jsx';
import { AuthShell, FormError, Spinner } from '../../components/auth/AuthShell.jsx';
import { btnPrimary } from '../../utils/ui.js';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [devUrl, setDevUrl] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email address.');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email: email.trim() });
      setDevUrl(data.data?.devResetUrl || '');
      setSent(true);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your email address and we will send you a link to set a new password."
      footer={(
        <Link to="/login" className="font-medium text-brand-700 underline-offset-4 hover:underline">
          Back to sign in
        </Link>
      )}
    >
      {sent ? (
        <div className="space-y-3 text-sm text-neutral-600">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-3 text-emerald-800">
            If an account exists for <span className="font-medium">{email.trim()}</span>, a reset link has been sent.
          </div>
          {devUrl && (
            <p className="break-all rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              Dev mode link:{' '}
              <a className="font-medium underline" href={devUrl}>
                {devUrl}
              </a>
            </p>
          )}
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field
            label="Email address"
            type="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => {
              if (error) setError('');
              setEmail(e.target.value);
            }}
            autoComplete="email"
            required
          />
          <FormError message={error} />
          <button type="submit" className={`${btnPrimary} w-full py-2.5`} disabled={loading}>
            {loading && <Spinner />}
            <span>{loading ? 'Sending link...' : 'Send reset link'}</span>
          </button>
        </form>
      )}
    </AuthShell>
  );
}

export function ResetPassword() {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      return setError('Password must be at least 8 characters and include a letter and a number.');
    }
    setLoading(true);
    try {
      await api.post(`/auth/reset-password/${token}`, { password });
      toast.success('Password updated. Please sign in.');
      navigate('/login');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Set a new password"
      subtitle="Choose a strong password for your HireSphere account."
      footer={(
        <Link to="/login" className="font-medium text-brand-700 underline-offset-4 hover:underline">
          Back to sign in
        </Link>
      )}
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <PasswordField
          label="New password"
          placeholder="Enter a new password"
          value={password}
          onChange={(e) => {
            if (error) setError('');
            setPassword(e.target.value);
          }}
          autoComplete="new-password"
          hint="Use 8+ characters with at least one letter and one number."
          required
        />
        <FormError message={error} />
        <button type="submit" className={`${btnPrimary} w-full py-2.5`} disabled={loading}>
          {loading && <Spinner />}
          <span>{loading ? 'Updating password...' : 'Update password'}</span>
        </button>
      </form>
    </AuthShell>
  );
}
