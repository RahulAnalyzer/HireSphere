import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import JobCard from '../../components/jobs/JobCard.jsx';
import Loader from '../../components/common/Loader.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { btnGhost, btnPrimary } from '../../utils/ui.js';

const STEPS = [
  ['Tell us about you', 'Add your skills, experience and a PDF resume—autofill extracts details for you to review before saving.'],
  ['Apply with clarity', 'Filter by title, skill, salary, or city, see how your skills overlap, and save roles while you decide.'],
  ['Follow every stage', 'Track status changes, recruiter feedback, scheduled interviews, and offer letters in one place.'],
];

const PIPELINE_PREVIEW = [
  ['Applied', 'Resume & cover letter submitted'],
  ['Shortlisted', 'Recruiter review & skill match'],
  ['Interview Scheduled', 'Calendar invite + multi-round scorecard'],
  ['Selected', 'Draft-to-issued PDF offer letter'],
];

export default function Home() {
  const [q, setQ] = useState('');
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user);
  const { data: jobs, loading } = useFetch(() => api.get('/jobs', { params: { limit: 6 } }), []);

  return (
    <div className="space-y-16">
      <section className="grid gap-10 py-4 md:py-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div>
          <h1 className="max-w-2xl text-4xl font-semibold leading-tight text-stone-900 md:text-5xl">Find work you will enjoy, or the people your team needs.</h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-600 md:text-lg">HireSphere keeps the whole hiring journey in one place, from the first application to the final offer, so nobody is left guessing.</p>
          <form
            className="mt-8 flex max-w-xl items-center gap-2 rounded-xl border border-stone-300 bg-white p-1.5 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-100"
            onSubmit={(e) => { e.preventDefault(); navigate(`/jobs?q=${encodeURIComponent(q)}`); }}
          >
            <svg className="ml-2.5 h-5 w-5 shrink-0 text-stone-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              aria-label="Search jobs by title, skill, or company"
              className="w-full bg-transparent px-2 py-2 text-sm text-stone-800 outline-none placeholder:text-stone-500"
              placeholder="Job title, skill, or company"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <button className={`${btnPrimary} shrink-0 px-5 py-2.5`}>Search</button>
          </form>
          {!user && (
            <p className="mt-4 text-sm text-stone-500">
              Hiring instead? <Link to="/register" className="font-medium text-brand-700 underline underline-offset-2 hover:text-brand-600">Create a recruiter account</Link>
            </p>
          )}
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between border-b border-stone-100 pb-3">
            <span className="font-serif text-base font-semibold text-stone-900">One transparent pipeline</span>
            <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">End-to-end</span>
          </div>
          <ol className="space-y-3.5">
            {PIPELINE_PREVIEW.map(([stage, desc]) => (
              <li key={stage} className="flex items-start justify-between gap-3">
                <span className="text-sm text-stone-600">{desc}</span>
                <StatusBadge status={stage} />
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section>
        <div className="mb-6 flex items-end justify-between border-b border-stone-200 pb-3">
          <div>
            <h2 className="text-2xl font-semibold text-stone-900">Recently posted</h2>
            <p className="mt-1 text-sm text-stone-500">Open roles from verified hiring teams</p>
          </div>
          <Link to="/jobs" className="text-sm font-medium text-brand-700 underline-offset-2 hover:underline">See all jobs →</Link>
        </div>
        {loading ? <Loader /> : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {jobs?.map((j) => <JobCard key={j._id} job={j} />)}
            {!jobs?.length && <p className="text-stone-500">Nothing is open right now. Please check back soon.</p>}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-6 text-2xl font-semibold text-stone-900">How it works for job seekers</h2>
        <ol className="grid gap-6 md:grid-cols-3">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="border-t-2 border-brand-200 pt-4">
              <span className="text-xs font-semibold uppercase tracking-wide text-brand-700">Step {i + 1}</span>
              <h3 className="mt-1.5 text-base font-semibold text-stone-900">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {!user && (
        <section className="rounded-xl border border-brand-200 bg-brand-50 p-8 text-center md:p-10">
          <h2 className="text-2xl font-semibold text-stone-900">Ready when you are</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-stone-600 md:text-base">Create a free account to apply, save jobs, and keep track of every conversation.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/register" className={btnPrimary}>Create account</Link>
            <Link to="/login" className={btnGhost}>Log in</Link>
          </div>
        </section>
      )}
    </div>
  );
}
