// ============================================================
// ShopWise AI — Global Search Bar with Autocomplete
// ============================================================
import { useState, useRef, useEffect, useCallback } from 'react';
import { Search, X, ArrowRight, Tag } from 'lucide-react';
import { searchSuggestions, SearchSuggestion } from '../../services/api';

interface GlobalSearchBarProps {
  initialQuery?: string;
  onSearch: (query: string) => void;
  onCategorySelect?: (slug: string) => void;
}

export default function GlobalSearchBar({ initialQuery = '', onSearch, onCategorySelect }: GlobalSearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<SearchSuggestion | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  // Debounced autocomplete
  const fetchSuggestions = useCallback((q: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (q.length < 2) { setSuggestions(null); setIsOpen(false); return; }

    debounceRef.current = setTimeout(async () => {
      try {
        const result = await searchSuggestions(q);
        setSuggestions(result);
        setIsOpen(true);
        setSelectedIdx(-1);
      } catch { /* ignore */ }
    }, 300);
  }, []);

  useEffect(() => {
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, []);

  // Click outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
      setIsOpen(false);
    }
  };

  const totalSuggestions = (suggestions?.products.length || 0) + (suggestions?.categories.length || 0);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || !suggestions) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIdx(prev => Math.min(prev + 1, totalSuggestions - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIdx(prev => Math.max(prev - 1, -1));
    } else if (e.key === 'Enter' && selectedIdx >= 0) {
      e.preventDefault();
      const catLen = suggestions.categories.length;
      if (selectedIdx < catLen) {
        onCategorySelect?.(suggestions.categories[selectedIdx].slug);
      } else {
        const prod = suggestions.products[selectedIdx - catLen];
        onSearch(prod.name);
      }
      setIsOpen(false);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => { setQuery(e.target.value); fetchSuggestions(e.target.value); }}
          onFocus={() => { if (suggestions && query.length >= 2) setIsOpen(true); }}
          onKeyDown={handleKeyDown}
          placeholder="Search across all products, brands, categories..."
          className="w-full pl-12 pr-24 py-3.5 rounded-2xl bg-white border border-surface-200 text-surface-800 placeholder-surface-400 outline-none focus:border-primary-400 focus:ring-3 focus:ring-primary-100 shadow-soft text-sm transition-all"
        />
        {query && (
          <button
            type="button"
            onClick={() => { setQuery(''); setSuggestions(null); setIsOpen(false); onSearch(''); }}
            className="absolute right-14 top-1/2 -translate-y-1/2 p-1 text-surface-400 hover:text-surface-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 rounded-xl bg-gradient-to-r from-primary-600 to-accent-600 text-white text-sm font-semibold hover:shadow-glow transition-all"
        >
          Search
        </button>
      </form>

      {/* Dropdown */}
      {isOpen && suggestions && totalSuggestions > 0 && (
        <div className="absolute top-full mt-2 w-full bg-white rounded-2xl shadow-soft-xl border border-surface-100 overflow-hidden z-50 animate-fade-in-down">
          {/* Category suggestions */}
          {suggestions.categories.length > 0 && (
            <div className="p-2 border-b border-surface-100">
              <p className="px-3 py-1 text-[10px] font-semibold text-surface-400 uppercase tracking-wider">Categories</p>
              {suggestions.categories.map((cat, i) => (
                <button
                  key={cat.slug}
                  onClick={() => { onCategorySelect?.(cat.slug); setIsOpen(false); }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-all ${
                    selectedIdx === i ? 'bg-primary-50 text-primary-700' : 'text-surface-700 hover:bg-surface-50'
                  }`}
                >
                  <Tag className="w-3.5 h-3.5 text-primary-500" />
                  <span className="font-medium">{cat.name}</span>
                  <ArrowRight className="w-3 h-3 ml-auto text-surface-400" />
                </button>
              ))}
            </div>
          )}

          {/* Product suggestions */}
          {suggestions.products.length > 0 && (
            <div className="p-2">
              <p className="px-3 py-1 text-[10px] font-semibold text-surface-400 uppercase tracking-wider">Products</p>
              {suggestions.products.map((prod, i) => {
                const idx = i + (suggestions.categories?.length || 0);
                return (
                  <button
                    key={prod.id}
                    onClick={() => { onSearch(prod.name); setIsOpen(false); setQuery(prod.name); }}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-all ${
                      selectedIdx === idx ? 'bg-primary-50 text-primary-700' : 'text-surface-700 hover:bg-surface-50'
                    }`}
                  >
                    <img
                      src={prod.image}
                      alt=""
                      className="w-8 h-8 rounded-lg object-cover bg-surface-100"
                      onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                    <div className="flex-1 text-left">
                      <p className="font-medium text-surface-800 line-clamp-1">{prod.name}</p>
                      <p className="text-[10px] text-surface-400">{prod.brand} · {prod.category}</p>
                    </div>
                    {prod.price && (
                      <span className="text-xs font-bold text-surface-700">₹{prod.price.toLocaleString('en-IN')}</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
