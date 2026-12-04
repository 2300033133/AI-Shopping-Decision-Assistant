// ============================================================
// ShopWise AI — Hero Search Component
// ============================================================
import { useState } from 'react';
import { Search, Sparkles, ArrowRight } from 'lucide-react';

interface HeroSearchProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
}

const examplePrompts = [
  'I need a laptop for coding and college, budget ₹70,000, good battery life, lightweight, 16GB RAM',
  'Best smartphone under ₹40,000 for photography and gaming',
  'Wireless headphones with great ANC under ₹15,000 for office use',
  'Fitness smartwatch with GPS and long battery life under ₹20,000',
];

export default function HeroSearch({ onSearch, isLoading }: HeroSearchProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim() && !isLoading) {
      onSearch(query.trim());
    }
  };

  const handleExampleClick = (prompt: string) => {
    setQuery(prompt);
    onSearch(prompt);
  };

  return (
    <section className="relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-primary-100/50 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-accent-100/50 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary-50/30 blur-3xl" />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-50 border border-primary-100 text-primary-700 text-sm font-medium mb-6 animate-fade-in-down">
          <Sparkles className="w-4 h-4" />
          AI-Powered Shopping Assistant
        </div>

        {/* Heading */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-surface-900 mb-4 animate-fade-in-up leading-tight">
          Stop Searching.{' '}
          <span className="bg-gradient-to-r from-primary-600 via-accent-600 to-primary-600 bg-clip-text text-transparent bg-[length:200%] animate-shimmer">
            Start Choosing.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-lg sm:text-xl text-surface-500 max-w-2xl mx-auto mb-10 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
          Tell us what you need in plain English. Our AI analyzes your requirements and
          recommends the perfect products — with clear reasoning and honest comparisons.
        </p>

        {/* Search Box */}
        <form
          onSubmit={handleSubmit}
          className="relative max-w-2xl mx-auto animate-fade-in-up"
          style={{ animationDelay: '200ms' }}
        >
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary-500 to-accent-500 rounded-2xl opacity-20 group-hover:opacity-30 blur transition-opacity duration-300" />
            <div className="relative flex items-center bg-white rounded-2xl shadow-soft-lg border border-surface-200/50 overflow-hidden">
              <div className="pl-5 text-surface-400">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="What are you looking to buy?"
                className="flex-1 px-4 py-5 text-base sm:text-lg text-surface-800 placeholder-surface-400 bg-transparent outline-none"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!query.trim() || isLoading}
                className="m-2 px-5 py-3 rounded-xl bg-gradient-to-r from-primary-600 to-accent-600 text-white font-semibold text-sm flex items-center gap-2 hover:shadow-glow disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Ask AI
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Example Prompts */}
        <div className="mt-8 animate-fade-in-up" style={{ animationDelay: '400ms' }}>
          <p className="text-xs text-surface-400 uppercase tracking-wider font-medium mb-3">Try an example</p>
          <div className="flex flex-wrap justify-center gap-2">
            {examplePrompts.map((prompt, i) => (
              <button
                key={i}
                onClick={() => handleExampleClick(prompt)}
                disabled={isLoading}
                className="px-3 py-1.5 rounded-full text-xs sm:text-sm text-surface-600 bg-white border border-surface-200 hover:border-primary-300 hover:text-primary-700 hover:bg-primary-50 transition-all duration-200 disabled:opacity-50 max-w-xs truncate"
              >
                {prompt.length > 55 ? prompt.slice(0, 55) + '...' : prompt}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
