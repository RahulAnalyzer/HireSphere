import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../features/auth/authSlice.js';
import { clearSaved } from '../features/jobs/jobsSlice.js';
import { btnGhost, btnPrimary } from '../utils/ui.js';

export default function PublicLayout() {
  const user = useSelector((s) => s.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const out = () => { dispatch(logout()); dispatch(clearSaved()); navigate('/'); };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-neutral-200/80 bg-[#fafafa]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <Link to="/" className="flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight text-neutral-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-sans font-semibold text-white shadow-[0_1px_2px_rgba(10,10,10,0.12)]">H</span>
            <span>HireSphere</span>
          </Link>
          <nav className="flex items-center gap-2 sm:gap-3 text-sm">
            <NavLink to="/jobs" className={({ isActive }) => `rounded-lg px-3 py-1.5 font-medium transition ${isActive ? 'bg-brand-50 text-brand-700' : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'}`}>
              Browse jobs
            </NavLink>
            {user ? (
              <>
                <Link to={`/${user.role}`} className={btnPrimary}>Dashboard</Link>
                <button type="button" onClick={out} className={btnGhost}>Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className={btnGhost}>Sign in</Link>
                <Link to="/register" className={btnPrimary}>Create account</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 md:py-10"><Outlet /></main>
      <footer className="border-t border-neutral-200/80 bg-white py-6 text-xs text-neutral-500">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 sm:flex-row">
          <span className="font-medium text-neutral-700">HireSphere · Made for people who hire and people who want to be hired</span>
          <div className="flex items-center gap-4">
            <Link to="/jobs" className="hover:text-brand-700">Browse jobs</Link>
            {!user && <Link to="/register" className="hover:text-brand-700">Create account</Link>}
            {!user && <Link to="/login" className="hover:text-brand-700">Sign in</Link>}
          </div>
        </div>
      </footer>
    </div>
  );
}
