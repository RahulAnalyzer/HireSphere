import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../features/auth/authSlice.js';
import { clearSaved, fetchSavedIds } from '../features/jobs/jobsSlice.js';
import { clearNotifications, fetchNotifications } from '../features/notifications/notificationsSlice.js';
import useSocket from '../hooks/useSocket.js';

const NAV = {
  candidate: [['', 'Overview'], ['profile', 'My profile'], ['/jobs', 'Browse jobs'], ['saved', 'Saved jobs'], ['applications', 'My applications'], ['interviews', 'Interviews'], ['offers', 'Offers'], ['notifications', 'Notifications'], ['account', 'Account']],
  recruiter: [['', 'Overview'], ['company', 'Company'], ['jobs', 'My jobs'], ['jobs/new', 'Post a job'], ['analytics', 'Analytics'], ['interviews', 'Interviews'], ['notifications', 'Notifications'], ['account', 'Account']],
  admin: [['', 'Analytics'], ['users', 'Users'], ['companies', 'Companies'], ['jobs', 'Job moderation'], ['reports', 'Reports'], ['logs', 'Activity logs'], ['notifications', 'Notifications'], ['account', 'Account']],
};

export default function DashboardLayout() {
  const user = useSelector((s) => s.auth.user);
  const unread = useSelector((s) => s.notifications.unread);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const base = `/${user.role}`;
  useSocket();

  useEffect(() => {
    dispatch(fetchNotifications());
    if (user.role === 'candidate') dispatch(fetchSavedIds());
    const t = setInterval(() => dispatch(fetchNotifications()), 120000); // fallback; live updates come from Socket.IO
    return () => clearInterval(t);
  }, [dispatch, user.role]);

  const out = () => { dispatch(logout()); dispatch(clearSaved()); dispatch(clearNotifications()); navigate('/'); };

  return (
    <div className="flex min-h-screen">
      {open && <div className="fixed inset-0 z-30 bg-stone-900/40 md:hidden" onClick={() => setOpen(false)} aria-hidden="true" />}
      <aside className={`${open ? 'flex' : 'hidden'} fixed inset-y-0 left-0 z-40 w-64 flex-col border-r border-stone-200 bg-white p-4 md:static md:flex`}>
        <Link to="/" className="mb-6 flex items-center gap-2 font-serif text-xl font-semibold text-brand-700">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-sans font-semibold text-white">H</span>
          <span>Hire<span className="text-stone-900">Sphere</span></span>
        </Link>
        <div className="mb-4 flex items-center justify-between rounded-lg border border-stone-200 bg-[#faf8f5] px-3 py-2">
          <span className="truncate text-xs font-medium text-stone-700">{user.name}</span>
          <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-medium capitalize text-brand-700">{user.role}</span>
        </div>
        <nav className="flex-1 space-y-1">
          {NAV[user.role].map(([path, text]) => (
            <NavLink
              key={text}
              end={path === ''}
              to={path.startsWith('/') ? path : path ? `${base}/${path}` : base}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `flex items-center justify-between rounded-lg px-3 py-2 text-sm transition ${isActive ? 'border border-brand-200/80 bg-brand-50 font-medium text-brand-700' : 'border border-transparent text-stone-600 hover:bg-stone-100 hover:text-stone-900'}`}
            >
              {text}
              {path === 'notifications' && unread > 0 && <span className="rounded-full bg-rose-600 px-1.5 py-0.5 text-[11px] font-medium leading-none text-white tabular-nums">{unread}</span>}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-stone-200 bg-white/95 px-4 py-3 backdrop-blur-sm md:px-8">
          <button type="button" className="rounded-lg p-1.5 text-stone-600 hover:bg-stone-100 md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle navigation menu" aria-expanded={open}>
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 6h16" />
              <path d="M4 12h16" />
              <path d="M4 18h16" />
            </svg>
          </button>
          <span className="hidden text-sm text-stone-500 md:block">Signed in as <b className="font-medium text-stone-800">{user.name}</b></span>
          <button type="button" onClick={out} className="rounded-lg px-2.5 py-1 text-sm font-medium text-stone-600 hover:bg-rose-50 hover:text-rose-700">Log out</button>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 md:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
