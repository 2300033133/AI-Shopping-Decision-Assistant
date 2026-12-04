// ============================================================
// ShopWise AI — Global App Context
// ============================================================
import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { AppState, AppAction, FilterState } from '../types/types';

const defaultFilters: FilterState = {
  category: 'all',
  priceRange: [0, 200000],
  minRating: 0,
  sortBy: 'relevance',
  searchQuery: '',
};

const initialState: AppState = {
  recommendations: [],
  requirements: null,
  savedProducts: [],
  comparisonList: [],
  chatHistory: [],
  filters: defaultFilters,
  isLoading: false,
  aiExplanation: '',
  followUpSuggestions: [],
  productCache: {},
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    case 'SET_RECOMMENDATIONS':
      return {
        ...state,
        recommendations: action.payload.recommendations,
        requirements: action.payload.requirements,
        aiExplanation: action.payload.aiExplanation,
        followUpSuggestions: action.payload.followUpSuggestions,
        isLoading: false,
      };

    case 'CLEAR_RECOMMENDATIONS':
      return {
        ...state,
        recommendations: [],
        requirements: null,
        aiExplanation: '',
        followUpSuggestions: [],
      };

    case 'ADD_TO_COMPARISON':
      if (state.comparisonList.includes(action.payload) || state.comparisonList.length >= 4) {
        return state;
      }
      return { ...state, comparisonList: [...state.comparisonList, action.payload] };

    case 'REMOVE_FROM_COMPARISON':
      return {
        ...state,
        comparisonList: state.comparisonList.filter(id => id !== action.payload),
      };

    case 'CLEAR_COMPARISON':
      return { ...state, comparisonList: [] };

    case 'TOGGLE_SAVE_PRODUCT':
      return {
        ...state,
        savedProducts: state.savedProducts.includes(action.payload)
          ? state.savedProducts.filter(id => id !== action.payload)
          : [...state.savedProducts, action.payload],
      };

    case 'SET_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.payload } };

    case 'ADD_CHAT_MESSAGE':
      return { ...state, chatHistory: [...state.chatHistory, action.payload] };

    case 'SET_REQUIREMENTS':
      return { ...state, requirements: action.payload };

    case 'CACHE_PRODUCT':
      return {
        ...state,
        productCache: { ...state.productCache, [action.payload.id]: action.payload },
      };

    case 'CACHE_PRODUCTS':
      const newCache = { ...state.productCache };
      action.payload.forEach(p => { newCache[p.id] = p; });
      return { ...state, productCache: newCache };

    case 'RESET_STATE':
      return initialState;

    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
