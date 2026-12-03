import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import useDebounce from '../../hooks/useDebounce.js';
import JobCard from '../../components/jobs/JobCard.jsx';
import Loader from '../../components/common/Loader.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import { btnGhost, card, input, label } from '../../utils/ui.js';

const KEYS = ['q', 'location', 'jobType', 'minSalary', 'experience', 'sort'];

export default function Jobs() {
  const [params, setParams] = useSearchParams();
  const [form, setForm] = useState(() => Object.fromEntries(KEYS.map((k) => [k, params.get(k) || ''])));
  const debounced = useDebounce(form);
  const page = Number(params.get('page')) || 1;

  // push debounced filters into the URL (shareable, back-button friendly)
  useEffect(() => {
    const next = {};
    KEYS.forEach((k) => { if (debounced[k]) next[k] = debounced[k]; });
    setParams(next, { replace: true });
  }, [debounced, setParams]);

  const query = useMemo(() => {
    const p = { limit: 9, page };
    KEYS.forEach((k) => { if (params.get(k)) p[k] = params.get(k); });
    return p;
  }, [params, page]);

  const { data: jobs, meta, loading, error, reload } = useFetch(() => api.get('/jobs', { params: query }), [JSON.stringify(query)]);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const clear = () => setForm(Object.fromEntries(KEYS.map((k) => [k, ''])));
  const goPage = (n) => setParams({ ...Object.fromEntries(params), page: n });

  return (
    <div className="space-y-6">
      <header className="border-b border-stone-200 pb-4">
        <h1 className="text-3xl font-semibold text-stone-900">Open roles</h1>
        <p className="mt-1 text-sm text-stone-500">Filter by title, skill, city, job type, or compensation.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[272px_1fr]">
        <aside className={`${card} h-fit space-y-3.5`}>
          <div className="flex items-center justify-between border-b border-stone-100 pb-2.5">
            <h2 className="text-base font-semibold text-stone-900">Filters</h2>
            {KEYS.some((k) => form[k]) && (
              <button type="button" className="text-xs font-medium text-brand-700 hover:underline" onClick={clear}>Reset</button>
            )}
          </div>
          <div>
            <label htmlFor="filter-q" className={label}>Keyword</label>
            <input id="filter-q" className={input} placeholder="Title, skill or company" value={form.q} onChange={set('q')} />
          </div>
          <div>
            <label htmlFor="filter-location" className={label}>Location</label>
            <input id="filter-location" className={input} placeholder="City or remote" value={form.location} onChange={set('location')} />
          </div>
          <div>
            <label htmlFor="filter-type" className={label}>Job type</label>
            <select id="filter-type" className={input} value={form.jobType} onChange={set('jobType')}>
              <option value="">Any job type</option>
              {['full-time', 'part-time', 'contract', 'internship', 'remote'].map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="filter-salary" className={label}>Minimum salary (₹/yr)</label>
            <input id="filter-salary" className={input} type="number" min="0" placeholder="e.g. 800000" value={form.minSalary} onChange={set('minSalary')} />
          </div>
          <div>
            <label htmlFor="filter-exp" className={label}>Experience (years)</label>
            <input id="filter-exp" className={input} type="number" min="0" placeholder="e.g. 2" value={form.experience} onChange={set('experience')} />
          </div>
          <div>
            <label htmlFor="filter-sort" className={label}>Sort by</label>
            <select id="filter-sort" className={input} value={form.sort} onChange={set('sort')}>
              <option value="">Newest first</option>
              <option value="salary">Highest salary</option>
              <option value="deadline">Deadline soonest</option>
            </select>
          </div>
          <button type="button" className={`${btnGhost} w-full`} onClick={clear}>Clear filters</button>
        </aside>

        <section>
          {loading ? <Loader /> : error ? <ErrorState message={error} onRetry={reload} /> : !jobs.length ? (
            <EmptyState title="No jobs match these filters" hint="Try removing a filter or using a broader keyword." />
          ) : (
            <>
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-medium text-stone-600 tabular-nums">{meta.total} {meta.total === 1 ? 'job' : 'jobs'} found</p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">{jobs.map((j) => <JobCard key={j._id} job={j} />)}</div>
              <Pagination meta={meta} onPage={goPage} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
