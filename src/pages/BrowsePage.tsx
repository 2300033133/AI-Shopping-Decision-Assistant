// ============================================================
// ShopWise AI — Browse Page (Multi-Merchant, API-Driven)
// ============================================================
import { useState, useEffect, useCallback, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { fetchProducts, ApiProduct } from '../services/api';
import CategorySidebar from '../components/browse/CategorySidebar';
import GlobalSearchBar from '../components/browse/GlobalSearchBar';
import BrowseProductCard from '../components/browse/BrowseProductCard';
import BrowseFilterPanel, { BrowseFilters } from '../components/browse/BrowseFilterPanel';
import MerchantPriceTable from '../components/browse/MerchantPriceTable';
import { EmptyState } from '../components/LoadingState';
import { Search, ChevronUp, X, IndianRupee, Star, Store, ShoppingBag, Loader2 } from 'lucide-react';

export default function BrowsePage() {
  const { state, dispatch } = useApp();

  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<BrowseFilters>({
    category: 'all',
    minPrice: 0,
    maxPrice: 200000,
    minRating: 0,
    sort: 'relevance',
    q: '',
    brand: '',
  });

  const [selectedProduct, setSelectedProduct] = useState<ApiProduct | null>(null);
  const loaderRef = useRef<HTMLDivElement>(null);

  // ─── Fetch products ──────────────────────────────────────
  const loadProducts = useCallback(async (pageNum: number, append = false) => {
    try {
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError(null);

      const data = await fetchProducts({
        page: pageNum,
        limit: 24,
        category: filters.category,
        minPrice: filters.minPrice > 0 ? filters.minPrice : undefined,
        maxPrice: filters.maxPrice < 200000 ? filters.maxPrice : undefined,
        minRating: filters.minRating > 0 ? filters.minRating : undefined,
        sort: filters.sort,
        q: filters.q || undefined,
        brand: filters.brand || undefined,
      });

      setProducts(prev => append ? [...prev, ...data.products] : data.products);
      setTotalCount(data.pagination.totalCount);
      setHasMore(data.pagination.hasMore);
      setPage(pageNum);
    } catch (err) {
      setError('Failed to load products. Make sure the server is running (npm run dev).');
      console.error(err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [filters]);

  // Initial load + filter changes
  useEffect(() => {
    loadProducts(1);
  }, [loadProducts]);

  // Infinite scroll
  useEffect(() => {
    if (!loaderRef.current || !hasMore) return;
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore && !loadingMore) {
        loadProducts(page + 1, true);
      }
    }, { rootMargin: '200px' });
    observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [hasMore, page, loadingMore, loadProducts]);

  const handleFilterChange = (updates: Partial<BrowseFilters>) => {
    setFilters(prev => ({ ...prev, ...updates }));
  };

  const handleCategorySelect = (slug: string) => {
    setFilters(prev => ({ ...prev, category: slug, brand: '' }));
  };

  const handleSearch = (query: string) => {
    setFilters(prev => ({ ...prev, q: query }));
  };

  // ─── Skeleton Loader ────────────────────────────────────
  const SkeletonCard = () => (
    <div className="bg-white rounded-2xl overflow-hidden shadow-soft border border-surface-100 animate-pulse">
      <div className="h-40 bg-surface-100" />
      <div className="p-4 space-y-2">
        <div className="h-3 bg-surface-100 rounded w-16" />
        <div className="h-4 bg-surface-200 rounded w-3/4" />
        <div className="h-3 bg-surface-100 rounded w-full" />
        <div className="h-5 bg-surface-200 rounded w-20 mt-2" />
        <div className="flex gap-1 mt-2">
          <div className="h-10 bg-surface-100 rounded-lg flex-1" />
          <div className="h-10 bg-surface-100 rounded-lg flex-1" />
          <div className="h-10 bg-surface-100 rounded-lg flex-1" />
        </div>
        <div className="flex gap-2 mt-2">
          <div className="h-8 bg-surface-100 rounded-xl flex-1" />
          <div className="h-8 bg-surface-100 rounded-xl flex-1" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header + Search */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-surface-800 flex items-center gap-2">
              <ShoppingBag className="w-6 h-6 text-primary-600" />
              Browse Products
            </h1>
            <p className="text-sm text-surface-500 mt-0.5">
              Compare prices across multiple stores · {totalCount.toLocaleString()} products
            </p>
          </div>
        </div>
        <GlobalSearchBar
          initialQuery={filters.q}
          onSearch={handleSearch}
          onCategorySelect={handleCategorySelect}
        />
      </div>

      {/* 3-Column Layout */}
      <div className="flex gap-6">
        {/* Left Sidebar — Categories */}
        <aside className="hidden lg:block w-60 shrink-0 sticky top-20 self-start">
          <CategorySidebar
            activeCategory={filters.category}
            onSelect={handleCategorySelect}
          />
        </aside>

        {/* Main Content — Product Grid */}
        <main className="flex-1 min-w-0">
          {/* Active Filters Summary */}
          {(filters.q || filters.category !== 'all' || filters.brand || filters.minRating > 0) && (
            <div className="flex flex-wrap items-center gap-2 mb-4 animate-fade-in">
              {filters.q && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary-50 text-primary-700 text-xs font-medium">
                  <Search className="w-3 h-3" /> "{filters.q}"
                  <button onClick={() => handleSearch('')} className="ml-1 hover:text-primary-900"><X className="w-3 h-3" /></button>
                </span>
              )}
              {filters.category !== 'all' && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-accent-50 text-accent-700 text-xs font-medium">
                  {filters.category}
                  <button onClick={() => handleCategorySelect('all')} className="ml-1 hover:text-accent-900"><X className="w-3 h-3" /></button>
                </span>
              )}
              {filters.minRating > 0 && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-yellow-50 text-yellow-700 text-xs font-medium">
                  <Star className="w-3 h-3 fill-current" /> {filters.minRating}★+
                  <button onClick={() => handleFilterChange({ minRating: 0 })} className="ml-1"><X className="w-3 h-3" /></button>
                </span>
              )}
              {filters.brand && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-100 text-surface-700 text-xs font-medium">
                  {filters.brand.split(',').length} brand(s)
                  <button onClick={() => handleFilterChange({ brand: '' })} className="ml-1"><X className="w-3 h-3" /></button>
                </span>
              )}
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="bg-danger-50 border border-danger-200 rounded-2xl p-6 mb-6 text-center animate-fade-in">
              <p className="text-danger-700 font-medium text-sm">{error}</p>
              <button
                onClick={() => loadProducts(1)}
                className="mt-3 px-5 py-2 rounded-xl bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 transition-colors"
              >
                Retry
              </button>
            </div>
          )}

          {/* Loading Skeleton */}
          {loading && !error && (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          )}

          {/* Product Grid */}
          {!loading && !error && products.length > 0 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((product, i) => (
                  <BrowseProductCard
                    key={product.id}
                    product={product}
                    index={i}
                    onViewDetails={setSelectedProduct}
                  />
                ))}
              </div>

              {/* Infinite Scroll Loader */}
              {hasMore && (
                <div ref={loaderRef} className="flex items-center justify-center py-8">
                  {loadingMore ? (
                    <div className="flex items-center gap-2 text-surface-500 text-sm">
                      <Loader2 className="w-5 h-5 animate-spin text-primary-500" />
                      Loading more products...
                    </div>
                  ) : (
                    <button
                      onClick={() => loadProducts(page + 1, true)}
                      className="px-6 py-2.5 rounded-xl bg-surface-100 text-surface-700 text-sm font-medium hover:bg-surface-200 transition-colors"
                    >
                      Load More
                    </button>
                  )}
                </div>
              )}

              {!hasMore && products.length > 0 && (
                <p className="text-center text-xs text-surface-400 py-6">
                  Showing all {totalCount} products
                </p>
              )}
            </>
          )}

          {/* Empty State */}
          {!loading && !error && products.length === 0 && (
            <EmptyState
              icon={<Search className="w-10 h-10" />}
              title="No products found"
              description="Try adjusting your filters, search query, or select a different category."
              action={
                <button
                  onClick={() => {
                    setFilters({ category: 'all', minPrice: 0, maxPrice: 200000, minRating: 0, sort: 'relevance', q: '', brand: '' });
                  }}
                  className="px-5 py-2.5 rounded-xl bg-primary-600 text-white font-semibold text-sm hover:bg-primary-700 transition-colors"
                >
                  Clear All Filters
                </button>
              }
            />
          )}
        </main>

        {/* Right Sidebar — Filters */}
        <aside className="hidden xl:block w-56 shrink-0 sticky top-20 self-start">
          <BrowseFilterPanel
            filters={filters}
            onChange={handleFilterChange}
            totalResults={totalCount}
          />
        </aside>
      </div>

      {/* Mobile Filter Bar */}
      <div className="fixed bottom-4 left-4 right-4 xl:hidden z-40">
        <div className="bg-white rounded-2xl shadow-soft-xl border border-surface-200 p-3 flex items-center justify-between">
          <span className="text-sm font-medium text-surface-700">
            {totalCount} products
          </span>
          <div className="flex gap-2">
            <select
              value={filters.sort}
              onChange={e => handleFilterChange({ sort: e.target.value })}
              className="px-3 py-1.5 rounded-xl bg-surface-50 border border-surface-200 text-xs text-surface-700"
            >
              <option value="relevance">Relevance</option>
              <option value="price-low">Price ↑</option>
              <option value="price-high">Price ↓</option>
              <option value="rating">Rating</option>
            </select>
            <select
              value={filters.category}
              onChange={e => handleCategorySelect(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-surface-50 border border-surface-200 text-xs text-surface-700"
            >
              <option value="all">All Categories</option>
              <option value="laptops">Laptops</option>
              <option value="smartphones">Smartphones</option>
              <option value="headphones">Headphones</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in" onClick={() => setSelectedProduct(null)}>
          <div
            className="bg-white rounded-3xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-scale-in"
            onClick={e => e.stopPropagation()}
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-xs text-primary-600 font-semibold uppercase tracking-wider">{selectedProduct.brand}</p>
                  <h2 className="text-xl font-bold text-surface-900">{selectedProduct.name}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span className="text-sm font-semibold">{selectedProduct.avgRating}</span>
                    <span className="text-xs text-surface-400">({selectedProduct.reviewCount.toLocaleString()} reviews)</span>
                  </div>
                </div>
                <button onClick={() => setSelectedProduct(null)} className="p-2 rounded-xl hover:bg-surface-100 transition-colors">
                  <X className="w-5 h-5 text-surface-500" />
                </button>
              </div>

              {/* Image */}
              <div className="relative h-56 bg-gradient-to-br from-surface-50 to-surface-100 rounded-2xl overflow-hidden mb-4">
                <img src={selectedProduct.image} alt={selectedProduct.name} className="w-full h-full object-cover" />
              </div>

              {/* Price */}
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl font-extrabold text-surface-900 flex items-center">
                  <IndianRupee className="w-5 h-5" />
                  {(selectedProduct.priceComparison.lowestPrice || 0).toLocaleString('en-IN')}
                </span>
                {selectedProduct.priceComparison.merchantCount > 0 && (
                  <span className="flex items-center gap-1 text-sm text-surface-500">
                    <Store className="w-4 h-4" />
                    from {selectedProduct.priceComparison.merchantCount} stores
                  </span>
                )}
              </div>

              <p className="text-sm text-surface-600 mb-4">{selectedProduct.description}</p>

              {/* Specs */}
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-surface-700 uppercase tracking-wider mb-2">Specifications</h3>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(selectedProduct.specs).map(([key, val]) => (
                    <div key={key} className="flex flex-col p-2 rounded-lg bg-surface-50">
                      <span className="text-[10px] text-surface-400 uppercase">{key.replace(/([A-Z])/g, ' $1')}</span>
                      <span className="text-xs font-semibold text-surface-700">{String(val)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pros / Cons */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <h4 className="text-xs font-semibold text-success-600 mb-1">✅ Pros</h4>
                  <ul className="space-y-0.5">{selectedProduct.pros.map((p, i) => <li key={i} className="text-xs text-surface-600">• {p}</li>)}</ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-danger-500 mb-1">❌ Cons</h4>
                  <ul className="space-y-0.5">{selectedProduct.cons.map((c, i) => <li key={i} className="text-xs text-surface-600">• {c}</li>)}</ul>
                </div>
              </div>

              {/* Merchant Price Comparison */}
              <MerchantPriceTable priceComparison={selectedProduct.priceComparison} />
            </div>
          </div>
        </div>
      )}

      {/* Scroll to top */}
      {products.length > 12 && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-20 right-6 w-10 h-10 rounded-full bg-primary-600 text-white shadow-lg flex items-center justify-center hover:bg-primary-700 transition-all z-30"
        >
          <ChevronUp className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
