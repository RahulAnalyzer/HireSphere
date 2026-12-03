import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { register } from '../../features/auth/authSlice.js';
import Field from '../../components/common/Field.jsx';
import PasswordField from '../../components/auth/PasswordField.jsx';
import { AuthShell, FormError, Spinner } from '../../components/auth/AuthShell.jsx';
import { btnPrimary, label as labelClass } from '../../utils/ui.js';

const ROLES = [
  { value: 'candidate', title: 'Candidate', desc: 'Looking for roles' },
  { value: 'recruiter', title: 'Recruiter', desc: 'Hiring for a team' },
];

export default function Register() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'candidate',
  });
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState('');
  const loading = useSelector((s) => s.auth.loading);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const update = (key) => (e) => {
    if (error) setError('');
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    const name = form.name.trim();
    const email = form.email.trim();

    if (name.length < 2) return setError('Enter your full name (at least 2 characters).');
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError('Enter a valid email address.');
    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      return setError('Password must be at least 8 characters and include a letter and a number.');
    }
    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match.');
    }
    if (!acceptedTerms) {
      return setError('Please accept the Terms of Service and Privacy Policy to continue.');
    }

    const r = await dispatch(register({ name, email, password: form.password, role: form.role }));
    if (r.error) return setError(r.payload);

    toast.success('Your account is ready');
    navigate(`/${r.payload.user.role}`, { replace: true });
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Set up your HireSphere workspace in under a minute."
      footer={(
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-brand-700 underline-offset-4 hover:underline">
            Sign in
          </Link>
        </>
      )}
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <span className={labelClass}>Account type</span>
          <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Account type">
            {ROLES.map(({ value, title, desc }) => {
              const active = form.role === value;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setForm((prev) => ({ ...prev, role: value }))}
                  className={`rounded-lg border px-3.5 py-2.5 text-left transition ${
                    active
                      ? 'border-brand-600 bg-brand-50/70 text-brand-700 ring-1 ring-brand-600/20'
                      : 'border-neutral-300 bg-white text-neutral-700 hover:border-neutral-400 hover:bg-neutral-50'
                  }`}
                >
                  <div className="text-sm font-medium">{title}</div>
                  <div className={`text-xs ${active ? 'text-brand-600' : 'text-neutral-500'}`}>{desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        <Field
          label="Full name"
          placeholder="Alex Morgan"
          value={form.name}
          onChange={update('name')}
          autoComplete="name"
          required
        />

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
          placeholder="Create a password"
          value={form.password}
          onChange={update('password')}
          autoComplete="new-password"
          hint="Use 8+ characters with at least one letter and one number."
          required
        />

        <PasswordField
          label="Confirm password"
          placeholder="Re-enter your password"
          value={form.confirmPassword}
          onChange={update('confirmPassword')}
          autoComplete="new-password"
          required
        />

        <label className="flex cursor-pointer items-start gap-2.5 pt-0.5 text-xs leading-relaxed text-neutral-600 select-none">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(e) => {
              if (error) setError('');
              setAcceptedTerms(e.target.checked);
            }}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 text-brand-600 focus:ring-2 focus:ring-brand-200"
          />
          <span>
            I agree to the{' '}
            <span className="font-medium text-neutral-800">Terms of Service</span> and{' '}
            <span className="font-medium text-neutral-800">Privacy Policy</span>.
          </span>
        </label>

        <FormError message={error} />

        <button type="submit" className={`${btnPrimary} w-full py-2.5`} disabled={loading}>
          {loading && <Spinner />}
          <span>{loading ? 'Creating account...' : 'Create account'}</span>
        </button>
      </form>
    </AuthShell>
  );
}
