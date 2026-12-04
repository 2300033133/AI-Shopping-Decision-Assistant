// ============================================================
// ShopWise AI — API Client (Frontend → Backend)
// ============================================================

const BASE = '/api/v1';

async function apiFetch<T>(url: string): Promise<T> {
  const res = await fetch(`${BASE}${url}`);
  if (!res.ok) throw new Error(`API error: ${res.status} ${res.statusText}`);
  return res.json();
}

// ─── Types ─────────────────────────────────────────────────
export interface ApiProduct {
  id: string;
  name: string;
  brand: string;
  slug: string;
  description: string;
  image: string;
  images: string[];
  specs: Record<string, string | number | boolean>;
  pros: string[];
  cons: string[];
  tags: string[];
  avgRating: number;
  reviewCount: number;
  lowestPrice: number | null;
  highestPrice: number | null;
  category: { name: string; slug: string };
  priceComparison: PriceComparison;
}

export interface PriceComparison {
  lowestPrice: number;
  highestPrice: number;
  averagePrice: number;
  savingsPercent: number;
  merchantCount: number;
  bestDeal: {
    merchantName: string;
    merchantSlug: string;
    merchantLogo: string | null;
    price: number;
    url: string | null;
  } | null;
  listings: MerchantListing[];
}

export interface MerchantListing {
  merchantId: string;
  merchantName: string;
  merchantSlug: string;
  merchantLogo: string | null;
  merchantRating: number | null;
  price: number;
  originalPrice: number | null;
  discount: number | null;
  inStock: boolean;
  url: string | null;
  lastUpdated: string;
  isBestPrice: boolean;
}

export interface CategoryNode {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  productCount: number;
  children: CategoryNode[];
}

export interface Pagination {
  page: number;
  limit: number;
  totalCount: number;
  totalPages: number;
  hasMore: boolean;
}

export interface ProductsResponse {
  products: ApiProduct[];
  pagination: Pagination;
}

export interface SearchSuggestion {
  products: Array<{
    type: 'product';
    id: string;
    name: string;
    brand: string;
    price: number | null;
    image: string;
    category: string;
    categorySlug: string;
  }>;
  categories: Array<{
    type: 'category';
    name: string;
    slug: string;
    icon: string | null;
  }>;
}

// ─── API Functions ─────────────────────────────────────────
export interface BrowseParams {
  page?: number;
  limit?: number;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  brand?: string;
  sort?: string;
  q?: string;
}

export async function fetchProducts(params: BrowseParams = {}): Promise<ProductsResponse> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set('page', String(params.page));
  if (params.limit) searchParams.set('limit', String(params.limit));
  if (params.category && params.category !== 'all') searchParams.set('category', params.category);
  if (params.minPrice) searchParams.set('minPrice', String(params.minPrice));
  if (params.maxPrice) searchParams.set('maxPrice', String(params.maxPrice));
  if (params.minRating) searchParams.set('minRating', String(params.minRating));
  if (params.brand) searchParams.set('brand', params.brand);
  if (params.sort) searchParams.set('sort', params.sort);
  if (params.q) searchParams.set('q', params.q);

  const qs = searchParams.toString();
  return apiFetch<ProductsResponse>(`/products${qs ? `?${qs}` : ''}`);
}

export async function fetchProduct(idOrSlug: string): Promise<ApiProduct> {
  return apiFetch<ApiProduct>(`/products/${idOrSlug}`);
}

export async function fetchCategories(): Promise<CategoryNode[]> {
  return apiFetch<CategoryNode[]>('/categories');
}

export async function fetchBrands(category?: string): Promise<string[]> {
  const qs = category && category !== 'all' ? `?category=${category}` : '';
  return apiFetch<string[]>(`/products/brands${qs}`);
}

export async function searchSuggestions(q: string): Promise<SearchSuggestion> {
  if (!q || q.length < 2) return { products: [], categories: [] };
  return apiFetch<SearchSuggestion>(`/search/suggest?q=${encodeURIComponent(q)}`);
}

export async function searchProducts(q: string, page = 1): Promise<ProductsResponse> {
  return apiFetch<ProductsResponse>(`/search?q=${encodeURIComponent(q)}&page=${page}`);
}
