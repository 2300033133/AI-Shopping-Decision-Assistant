// ============================================================
// ShopWise AI — Home Page
// ============================================================
import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { analyzeShoppingRequest, handleFollowUp } from '../services/aiService';
import { ChatMessage } from '../types/types';
import HeroSearch from '../components/HeroSearch';
import RequirementCard from '../components/RequirementCard';
import RecommendationList from '../components/RecommendationList';
import DecisionDashboard from '../components/DecisionDashboard';
import AIExplanation from '../components/AIExplanation';
import ChatInterface from '../components/ChatInterface';
import { AnalyzingLoader } from '../components/LoadingState';

export default function HomePage() {
  const { state, dispatch } = useApp();
  const navigate = useNavigate();

  const handleSearch = useCallback(async (query: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });

    // Add user message to chat
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: new Date(),
    };
    dispatch({ type: 'ADD_CHAT_MESSAGE', payload: userMsg });

    try {
      const response = await analyzeShoppingRequest(query);
      dispatch({ type: 'SET_RECOMMENDATIONS', payload: response });

      // Add AI response to chat
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: `I found ${response.recommendations.length} products matching your requirements! The top pick is the **${response.recommendations[0]?.product.name}** with a ${response.recommendations[0]?.matchScore}% match score. Scroll down to see all recommendations and my detailed analysis.`,
        timestamp: new Date(),
        recommendations: response.recommendations,
      };
      dispatch({ type: 'ADD_CHAT_MESSAGE', payload: aiMsg });
    } catch {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [dispatch]);

  const handleFollowUpMessage = useCallback(async (message: string) => {
    dispatch({ type: 'SET_LOADING', payload: true });

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date(),
    };
    dispatch({ type: 'ADD_CHAT_MESSAGE', payload: userMsg });

    try {
      const response = await handleFollowUp(
        message,
        state.requirements!,
        state.recommendations
      );
      dispatch({ type: 'SET_RECOMMENDATIONS', payload: response });

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: response.aiExplanation.replace(/\*\*/g, '').replace(/##/g, '').slice(0, 300) + '...\n\nSee the updated analysis below.',
        timestamp: new Date(),
      };
      dispatch({ type: 'ADD_CHAT_MESSAGE', payload: aiMsg });
    } catch {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [dispatch, state.requirements, state.recommendations]);

  const hasResults = state.recommendations.length > 0;

  return (
    <div>
      {/* Hero Section */}
      <HeroSearch onSearch={handleSearch} isLoading={state.isLoading} />

      {/* Loading State */}
      {state.isLoading && !hasResults && <AnalyzingLoader />}

      {/* Results Section */}
      {hasResults && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 space-y-8">
          {/* Requirements */}
          {state.requirements && (
            <RequirementCard requirements={state.requirements} />
          )}

          {/* Recommendations */}
          <RecommendationList recommendations={state.recommendations} />

          {/* Comparison prompt */}
          {state.comparisonList.length >= 2 && (
            <div className="bg-gradient-to-r from-primary-50 to-accent-50 rounded-2xl p-6 border border-primary-100 flex items-center justify-between animate-fade-in-up">
              <div>
                <h3 className="font-semibold text-surface-800">
                  {state.comparisonList.length} products selected for comparison
                </h3>
                <p className="text-sm text-surface-500 mt-1">
                  View a detailed side-by-side comparison
                </p>
              </div>
              <button
                onClick={() => navigate('/compare')}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-accent-600 text-white font-semibold text-sm hover:shadow-glow transition-all hover:scale-105 active:scale-95"
              >
                Compare Now →
              </button>
            </div>
          )}

          {/* Decision Dashboard — for top recommendation */}
          {state.requirements && state.recommendations[0] && (
            <DecisionDashboard
              recommendation={state.recommendations[0]}
              requirements={state.requirements}
            />
          )}

          {/* AI Explanation */}
          {state.aiExplanation && (
            <AIExplanation explanation={state.aiExplanation} />
          )}

          {/* Chat Interface */}
          {state.requirements && (
            <ChatInterface
              chatHistory={state.chatHistory}
              followUpSuggestions={state.followUpSuggestions}
              onSendMessage={handleFollowUpMessage}
              isLoading={state.isLoading}
            />
          )}
        </div>
      )}

      {/* Features Section (when no results) */}
      {!hasResults && !state.isLoading && (
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-surface-800 mb-3">How ShopWise AI Works</h2>
            <p className="text-surface-500 max-w-xl mx-auto">
              Three simple steps to find your perfect product
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Tell Us What You Need',
                description: 'Describe your requirements in plain English — budget, features, use case, and preferences.',
                gradient: 'from-blue-500 to-indigo-500',
              },
              {
                step: '02',
                title: 'AI Analyzes & Matches',
                description: 'Our AI engine parses your needs, scores products, and ranks the best matches for you.',
                gradient: 'from-purple-500 to-pink-500',
              },
              {
                step: '03',
                title: 'Compare & Decide',
                description: 'View detailed comparisons, read AI reasoning, and make a confident purchase decision.',
                gradient: 'from-orange-500 to-red-500',
              },
            ].map((item, i) => (
              <div
                key={i}
                className="relative bg-white rounded-2xl p-8 shadow-soft border border-surface-100 hover:shadow-soft-lg hover:border-primary-200 transition-all duration-300 group animate-fade-in-up"
                style={{ animationDelay: `${i * 150}ms`, animationFillMode: 'both' }}
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.gradient} flex items-center justify-center text-white font-bold text-lg mb-5 group-hover:scale-110 transition-transform duration-300`}>
                  {item.step}
                </div>
                <h3 className="text-lg font-bold text-surface-800 mb-2">{item.title}</h3>
                <p className="text-sm text-surface-500 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>

          {/* Categories preview */}
          <div className="mt-20 text-center">
            <h2 className="text-2xl font-bold text-surface-800 mb-3">Browse Categories</h2>
            <p className="text-surface-500 mb-8">Explore products across popular categories</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
              {[
                { name: 'Laptops', emoji: '💻', count: 6 },
                { name: 'Smartphones', emoji: '📱', count: 5 },
                { name: 'Headphones', emoji: '🎧', count: 4 },
                { name: 'Smartwatches', emoji: '⌚', count: 4 },
              ].map((cat, i) => (
                <button
                  key={i}
                  onClick={() => {
                    handleSearch(`Best ${cat.name.toLowerCase()} under ₹50,000`);
                  }}
                  className="p-6 rounded-2xl bg-white border border-surface-200 hover:border-primary-300 hover:shadow-soft transition-all duration-200 group"
                >
                  <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">{cat.emoji}</div>
                  <h3 className="font-semibold text-surface-800">{cat.name}</h3>
                  <p className="text-xs text-surface-400 mt-0.5">{cat.count} products</p>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
