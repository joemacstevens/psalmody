import { useEffect, useMemo, useRef, useState } from 'react';
import { searchPsalms, type SearchResult } from '@/lib/psalms';

type Options = {
  debounceMs?: number;
  limit?: number;
};

export function usePsalmsSearch(query: string, options?: Options) {
  const debounceMs = options?.debounceMs ?? 200;
  const limit = options?.limit ?? 25;

  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const q = useMemo(() => (query || '').trim(), [query]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    if (!q) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    timer.current = setTimeout(() => {
      const res = searchPsalms(q, { limit });
      setResults(res);
      setLoading(false);
    }, debounceMs);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [q, debounceMs, limit]);

  return { results, loading };
}

