// ============================================================
// ShopWise AI — Product Service (Filter, Sort, Search, Compare)
// ============================================================
import { products, getProductById } from '../data/products';
import { Product, FilterState, ComparisonHighlight } from '../types/types';

export function filterProducts(filters: FilterState): Product[] {
  let filtered = [...products];

  // Category filter
  if (filters.category !== 'all') {
    filtered = filtered.filter(p => p.category === filters.category);
  }

  // Price range filter
  filtered = filtered.filter(
    p => p.price >= filters.priceRange[0] && p.price <= filters.priceRange[1]
  );

  // Rating filter
  filtered = filtered.filter(p => p.rating >= filters.minRating);

  // Search query
  if (filters.searchQuery.trim()) {
    const q = filters.searchQuery.toLowerCase();
    filtered = filtered.filter(
      p =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some(t => t.includes(q)) ||
        p.category.includes(q)
    );
  }

  // Sort
  switch (filters.sortBy) {
    case 'price-low':
      filtered.sort((a, b) => a.price - b.price);
      break;
    case 'price-high':
      filtered.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      filtered.sort((a, b) => b.rating - a.rating);
      break;
    default:
      // relevance — sort by rating * reviewCount as proxy
      filtered.sort((a, b) => b.rating * b.reviewCount - a.rating * a.reviewCount);
  }

  return filtered;
}

export function searchProducts(query: string): Product[] {
  if (!query.trim()) return products;
  const q = query.toLowerCase();
  return products.filter(
    p =>
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.tags.some(t => t.includes(q))
  );
}

export function getComparisonData(productIds: string[], productCache: Record<string, Product> = {}): {
  products: Product[];
  highlights: ComparisonHighlight[];
  allSpecs: string[];
} {
  const compProducts = productIds
    .map(id => getProductById(id) || productCache[id])
    .filter((p): p is Product => p !== undefined);

  if (compProducts.length === 0) return { products: [], highlights: [], allSpecs: [] };

  // Collect all spec keys
  const specKeysSet = new Set<string>();
  compProducts.forEach(p => {
    Object.keys(p.specs).forEach(key => specKeysSet.add(key));
  });
  const allSpecs = Array.from(specKeysSet);

  // Find best for each numeric spec
  const highlights: ComparisonHighlight[] = [];

  // Best price (lowest)
  const cheapest = compProducts.reduce((min, p) => (p.price < min.price ? p : min));
  highlights.push({ spec: 'Price', bestProductId: cheapest.id, bestValue: cheapest.price });

  // Best rating
  const highestRated = compProducts.reduce((max, p) => (p.rating > max.rating ? p : max));
  highlights.push({ spec: 'Rating', bestProductId: highestRated.id, bestValue: highestRated.rating });

  // For weight, find lightest
  const withWeights = compProducts.map(p => {
    const w = String(p.specs.weight || '').toLowerCase();
    const kgM = w.match(/([\d.]+)\s*kg/);
    const gM = w.match(/(\d+)\s*g(?!b)/);
    let grams = 9999;
    if (kgM) grams = parseFloat(kgM[1]) * 1000;
    else if (gM) grams = parseInt(gM[1]);
    return { product: p, grams };
  });
  const lightest = withWeights.reduce((min, p) => (p.grams < min.grams ? p : min));
  if (lightest.grams < 9999) {
    highlights.push({ spec: 'Weight', bestProductId: lightest.product.id, bestValue: lightest.product.specs.weight as string });
  }

  return { products: compProducts, highlights, allSpecs };
}
