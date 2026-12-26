import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api.js';

export function useResource(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(Boolean(path));
  const sequence = useRef(0);
  const reload = useCallback(async () => {
    const request = ++sequence.current;
    if (!path) { setLoading(false); return; }
    setLoading(true); setError('');
    try { const result = await api(path); if (request === sequence.current) setData(result); }
    catch (err) { if (request === sequence.current) setError(err.message); }
    finally { if (request === sequence.current) setLoading(false); }
  }, [path]);
  useEffect(() => { setData(null); reload(); return () => { sequence.current += 1; }; }, [reload]);
  return { data, error, loading, reload, setData };
}
