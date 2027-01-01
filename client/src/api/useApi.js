import { useCallback, useEffect, useState } from 'react';
import { api } from './client.js';

/** Loads a resource and exposes loading, error and reload state. */
export function useApi(path) {
  const [state, setState] = useState({ path, data: null, error: '', loading: true });

  const load = useCallback(
    async (isCurrent = () => true) => {
      try {
        const data = await api.get(path);
        if (isCurrent()) setState({ path, data, error: '', loading: false });
      } catch (error) {
        if (isCurrent()) setState({ path, data: null, error: error.message, loading: false });
      }
    },
    [path],
  );

  useEffect(() => {
    let current = true;
    load(() => current);
    return () => {
      current = false; // ignore responses that arrive after the page has changed
    };
  }, [load]);

  const stale = state.path !== path;
  return {
    data: stale ? null : state.data,
    error: stale ? '' : state.error,
    loading: stale || state.loading,
    reload: () => load(),
  };
}
