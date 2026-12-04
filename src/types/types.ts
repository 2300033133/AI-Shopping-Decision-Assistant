// ============================================================
// ShopWise AI — Type Definitions
// ============================================================

export type ProductCategory = 'laptops' | 'smartphones' | 'headphones' | 'smartwatches' | (string & {});

export type PriorityLevel = 'high' | 'medium' | 'low';

export interface ProductSpec {
  [key: string]: string | number | boolean;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: ProductCategory;
  price: number;            // in INR (₹)
  rating: number;           // 0–5
  reviewCount: number;
  image: string;
  description: string;
  specs: ProductSpec;
  pros: string[];
  cons: string[];
  tags: string[];           // e.g. "gaming", "ultrabook", "budget"
}

export interface UserRequirements {
  rawQuery: string;
  category: ProductCategory | null;
  budget: number | null;
  primaryUseCase: string[];
  importantFeatures: string[];
  preferredBrands: string[];
  avoidFeatures: string[];
  priorities: PriorityWeights;
}

export interface PriorityWeights {
  budget: PriorityLevel;
  performance: PriorityLevel;
  battery: PriorityLevel;
  weight: PriorityLevel;
  display: PriorityLevel;
  camera: PriorityLevel;
  storage: PriorityLevel;
  brand: PriorityLevel;
  buildQuality: PriorityLevel;
  [key: string]: PriorityLevel;
}

export interface MatchBreakdown {
  budget: number;
  performance: number;
  battery: number;
  weight: number;
  display: number;
  features: number;
  overall: number;
  [key: string]: number;
}

export interface Recommendation {
  product: Product;
  matchScore: number;       // 0–100
  matchBreakdown: MatchBreakdown;
  whyRecommended: string;
  badge?: 'Best Overall' | 'Best Budget' | 'Best Performance' | 'Best Value' | 'Best for Your Needs';
  budgetStatus: {
    withinBudget: boolean;
    difference: number;     // positive = under budget, negative = over
  };
}

export interface RecommendationResponse {
  requirements: UserRequirements;
  recommendations: Recommendation[];
  aiExplanation: string;
  followUpSuggestions: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  recommendations?: Recommendation[];
}

export interface FilterState {
  category: ProductCategory | 'all';
  priceRange: [number, number];
  minRating: number;
  sortBy: 'relevance' | 'price-low' | 'price-high' | 'rating' | 'match';
  searchQuery: string;
}

export interface ComparisonHighlight {
  spec: string;
  bestProductId: string;
  bestValue: string | number;
}

export interface AppState {
  recommendations: Recommendation[];
  requirements: UserRequirements | null;
  savedProducts: string[];      // product IDs
  comparisonList: string[];     // product IDs (max 4)
  chatHistory: ChatMessage[];
  filters: FilterState;
  isLoading: boolean;
  aiExplanation: string;
  followUpSuggestions: string[];
  productCache: Record<string, Product>; // cached API products by ID
}

export type AppAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_RECOMMENDATIONS'; payload: RecommendationResponse }
  | { type: 'CLEAR_RECOMMENDATIONS' }
  | { type: 'ADD_TO_COMPARISON'; payload: string }
  | { type: 'REMOVE_FROM_COMPARISON'; payload: string }
  | { type: 'CLEAR_COMPARISON' }
  | { type: 'TOGGLE_SAVE_PRODUCT'; payload: string }
  | { type: 'SET_FILTERS'; payload: Partial<FilterState> }
  | { type: 'ADD_CHAT_MESSAGE'; payload: ChatMessage }
  | { type: 'SET_REQUIREMENTS'; payload: UserRequirements }
  | { type: 'CACHE_PRODUCT'; payload: Product }
  | { type: 'CACHE_PRODUCTS'; payload: Product[] }
  | { type: 'RESET_STATE' };
