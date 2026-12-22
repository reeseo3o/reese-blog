import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

export function useBlogFilters() {
  const params = useSearchParams();
  const selected = params.get('tag') || '';
  const [query, setQuery] = useState(params.get('q') ?? '');
  useEffect(() => {
    function restoreSearch() {
      setQuery(new URLSearchParams(window.location.search).get('q') ?? '');
    }
    window.addEventListener('popstate', restoreSearch);
    return () => window.removeEventListener('popstate', restoreSearch);
  }, []);

  function search(value: string) {
    setQuery(value);
    const url = new URL(window.location.href);
    if (value.trim()) url.searchParams.set('q', value);
    else url.searchParams.delete('q');
    window.history.replaceState(null, '', url);
  }

  function choose(tag: string) {
    const url = new URL(window.location.href);
    if (tag) url.searchParams.set('tag', tag);
    else url.searchParams.delete('tag');
    window.history.pushState(null, '', url);
  }
  function resetFilters() {
    const url = new URL(window.location.href);
    url.searchParams.delete('q');
    url.searchParams.delete('tag');
    setQuery('');
    window.history.pushState(null, '', url);
  }

  return { query, selected, search, choose, resetFilters };
}
