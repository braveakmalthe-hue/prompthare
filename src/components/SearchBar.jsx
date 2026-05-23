import { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';

export default function SearchBar({ onSearch, placeholder }) {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (onSearch) onSearch(debouncedQuery);
  }, [debouncedQuery, onSearch]);

  const clear = () => {
    setQuery('');
  };

  return (
    <div className="relative w-full">
      <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder || 'Search prompts...'}
        className="w-full pl-10 pr-9 py-2.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm placeholder-zinc-600 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all"
      />
      {query && (
        <button onClick={clear} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-all">
          <X size={15} />
        </button>
      )}
    </div>
  );
}
