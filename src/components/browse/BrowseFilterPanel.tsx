// ============================================================
// ShopWise AI — Browse Filter Panel
// ============================================================
import { useState, useEffect } from 'react';
import { SlidersHorizontal, Star, X } from 'lucide-react';
import { fetchBrands } from '../../services/api';

export interface BrowseFilters {
  category: string;
  minPrice: number;
  maxPrice: number;
  minRating: number;
  sort: string;
  q: string;
  brand: string;
}

interface BrowseFilterPanelProps {
  filters: BrowseFilters;
  onChange: (updates: Partial<BrowseFilters>) => void;
  totalResults: number;
}

export default function BrowseFilterPanel({ filters, onChange, totalResults }: BrowseFilterPanelProps) {
  const [brands, setBrands] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<Set<string>>(new Set(
    filters.brand ? filters.brand.split(',') : []
  ));

  useEffect(() => {
    fetchBrands(filters.category).then(setBrands).catch(() => {});
  }, [filters.category]);

  const sortOptions = [
    { value: 'relevance', label: 'Relevance' },
    { value: 'price-low', label: 'Price: Low → High' },
    { value: 'price-high', label: 'Price: High → Low' },
    { value: 'rating', label: 'Highest Rated' },
    { value: 'newest', label: 'Newest First' },
    { value: 'reviews', label: 'Most Reviewed' },
  ];

  const ratingOptions = [
    { value: 0, label: 'All' },
    { value: 3, label: '3★+' },
    { value: 4, label: '4★+' },
    { value: 4.5, label: '4.5★+' },
  ];

  const toggleBrand = (brand: string) => {
    const next = new Set(selectedBrands);
    if (next.has(brand)) next.delete(brand);
    else next.add(brand);
    setSelectedBrands(next);
    onChange({ brand: Array.from(next).join(',') });
  };

  const hasActiveFilters = filters.minRating > 0 || filters.brand || filters.minPrice > 0 || filters.maxPrice < 200000;

  return (
    <div className="bg-white rounded-2xl shadow-soft border border-surface-100 overflow-hidden">
      <div className="p-4 border-b border-surface-100 bg-gradient-to-r from-primary-50/30 to-accent-50/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-primary-600" />
            <h3 className="text-sm font-bold text-surface-800">Filters</h3>
          </div>
          <span className="text-xs text-surface-500">
            <span className="font-bold text-surface-700">{totalResults}</span> results
          </span>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Sort */}
        <div>
          <label className="text-[10px] font-semibold text-surface-400 uppercase tracking-wider">Sort By</label>
          <select
            value={filters.sort}
            onChange={e => onChange({ sort: e.target.value })}
            className="w-full mt-1 px-3 py-2 rounded-xl bg-surface-50 border border-surface-200 text-sm text-surface-700 outline-none focus:border-primary-300 cursor-pointer"
          >
            {sortOptions.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Rating */}
        <div>
          <label className="text-[10px] font-semibold text-surface-400 uppercase tracking-wider">Min Rating</label>
          <div className="flex gap-1.5 mt-1.5">
            {ratingOptions.map(opt => (
              <button
                key={opt.value}
                onClick={() => onChange({ minRating: opt.value })}
                className={`flex-1 flex items-center justify-center gap-0.5 px-2 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  filters.minRating === opt.value
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'bg-surface-50 text-surface-600 hover:bg-surface-100 border border-surface-200'
                }`}
              >
                {opt.value > 0 && <Star className="w-3 h-3 fill-current" />}
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Brands */}
        {brands.length > 0 && (
          <div>
            <label className="text-[10px] font-semibold text-surface-400 uppercase tracking-wider">Brands</label>
            <div className="mt-1.5 max-h-40 overflow-y-auto space-y-1 pr-1">
              {brands.map(brand => (
                <label
                  key={brand}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-surface-50 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedBrands.has(brand)}
                    onChange={() => toggleBrand(brand)}
                    className="w-3.5 h-3.5 rounded border-surface-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-xs text-surface-700">{brand}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Clear */}
        {hasActiveFilters && (
          <button
            onClick={() => {
              setSelectedBrands(new Set());
              onChange({ minRating: 0, brand: '', sort: 'relevance', minPrice: 0, maxPrice: 200000 });
            }}
            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-danger-600 bg-danger-50 hover:bg-danger-100 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
            Clear Filters
          </button>
        )}
      </div>
    </div>
  );
}
