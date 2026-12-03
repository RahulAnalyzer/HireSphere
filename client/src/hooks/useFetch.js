import { useCallback, useEffect, useState } from 'react';
import { errMsg } from '../api/axios.js';

// useFetch(() => api.get('/jobs', { params }), [JSON.stringify(params)])
export default function useFetch(request, deps = []) {
  const [state, setState] = useState({ data: null, meta: null, loading: true, error: null });

  const run = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: null }));
    return request()
      .then((r) => setState({ data: r.data.data, meta: r.data.meta || null, loading: false, error: null }))
      .catch((e) => setState({ data: null, meta: null, loading: false, error: errMsg(e) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => { run(); }, [run]);
  return { ...state, reload: run };
}
