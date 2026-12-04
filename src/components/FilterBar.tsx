// ============================================================
// ShopWise AI — Filter Bar Component
// ============================================================
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { FilterState, ProductCategory } from '../types/types';
import { getCategories } from '../data/products';

interface FilterBarProps {
  filters: FilterState;
  onFilterChange: (filters: Partial<FilterState>) => void;
  totalResults: number;
}

export default function FilterBar({ filters, onFilterChange, totalResults }: FilterBarProps) {
  const categories = getCategories();

  const sortOptions = [
    { value: 'relevance', label: 'Relevance' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' },
    { value: 'rating', label: 'Highest Rating' },
  ];

  const ratingOptions = [
    { value: 0, label: 'All Ratings' },
    { value: 3, label: '3★ & above' },
    { value: 4, label: '4★ & above' },
    { value: 4.5, label: '4.5★ & above' },
  ];

  const hasActiveFilters =
    filters.category !== 'all' ||
    filters.minRating > 0 ||
    filters.searchQuery.trim() !== '' ||
    filters.priceRange[0] > 0 ||
    filters.priceRange[1] < 200000;

  return (
    <div className="bg-white rounded-2xl shadow-soft border border-surface-100 p-4 sm:p-6 animate-fade-in">
      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
        <input
          type="text"
          value={filters.searchQuery}
          onChange={e => onFilterChange({ searchQuery: e.target.value })}
          placeholder="Search products..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-50 border border-surface-200 text-sm text-surface-800 placeholder-surface-400 outline-none focus:border-primary-300 focus:ring-2 focus:ring-primary-100 transition-all"
        />
        {filters.searchQuery && (
          <button
            onClick={() => onFilterChange({ searchQuery: '' })}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filters Row */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5 text-sm text-surface-500">
          <SlidersHorizontal className="w-4 h-4" />
          <span className="font-medium">Filters:</span>
        </div>

        {/* Category */}
        <select
          value={filters.category}
          onChange={e => onFilterChange({ category: e.target.value as ProductCategory | 'all' })}
          className="px-3 py-1.5 rounded-lg bg-surface-50 border border-surface-200 text-sm text-surface-700 outline-none focus:border-primary-300 cursor-pointer"
        >
          {categories.map(cat => (
            <option key={cat.value} value={cat.value}>
              {cat.label} ({cat.count})
            </option>
          ))}
        </select>

        {/* Rating */}
        <select
          value={filters.minRating}
          onChange={e => onFilterChange({ minRating: parseFloat(e.target.value) })}
          className="px-3 py-1.5 rounded-lg bg-surface-50 border border-surface-200 text-sm text-surface-700 outline-none focus:border-primary-300 cursor-pointer"
        >
          {ratingOptions.map(opt => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Sort */}
        <select
          value={filters.sortBy}
          onChange={e => onFilterChange({ sortBy: e.target.value as FilterState['sortBy'] })}
          className="px-3 py-1.5 rounded-lg bg-surface-50 border border-surface-200 text-sm text-surface-700 outline-none focus:border-primary-300 cursor-pointer"
        >
          {sortOptions.map(opt => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <button
            onClick={() => onFilterChange({
              category: 'all',
              priceRange: [0, 200000] as [number, number],
              minRating: 0,
              sortBy: 'relevance',
              searchQuery: '',
            })}
            className="px-3 py-1.5 rounded-lg text-sm font-medium text-danger-600 bg-danger-50 hover:bg-danger-100 transition-colors"
          >
            Clear All
          </button>
        )}

        {/* Results count */}
        <span className="ml-auto text-sm text-surface-500">
          <span className="font-semibold text-surface-700">{totalResults}</span> products
        </span>
      </div>
    </div>
  );
}
