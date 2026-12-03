import api from '../../api/axios.js';
import useFetch from '../../hooks/useFetch.js';
import { useSelector } from 'react-redux';
import JobCard from '../../components/jobs/JobCard.jsx';
import Loader from '../../components/common/Loader.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function SavedJobs() {
  const savedIds = useSelector((s) => s.jobs.savedIds);
  const { data, loading, error, reload } = useFetch(() => api.get('/saved-jobs'), []);
  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  // hide cards the user just un-saved without refetching
  const jobs = data.filter((j) => savedIds.includes(j._id));
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Saved jobs</h1>
      {!jobs.length ? <EmptyState title="No saved jobs" hint="Tap the heart on a job to save it for later." /> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{jobs.map((j) => <JobCard key={j._id} job={j} />)}</div>}
    </div>
  );
}
