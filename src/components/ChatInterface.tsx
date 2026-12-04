// ============================================================
// ShopWise AI — Chat Interface Component
// ============================================================
import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import { ChatMessage } from '../types/types';

interface ChatInterfaceProps {
  chatHistory: ChatMessage[];
  followUpSuggestions: string[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

export default function ChatInterface({
  chatHistory,
  followUpSuggestions,
  onSendMessage,
  isLoading,
}: ChatInterfaceProps) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  if (chatHistory.length === 0 && !isOpen) return null;

  return (
    <div className="bg-white rounded-2xl shadow-soft border border-surface-100 overflow-hidden animate-fade-in-up">
      {/* Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 flex items-center justify-between bg-gradient-to-r from-primary-50/50 to-accent-50/50 hover:from-primary-50 hover:to-accent-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
            <Bot className="w-4 h-4 text-white" />
          </div>
          <h3 className="text-lg font-bold text-surface-800">Ask Follow-up Questions</h3>
          {chatHistory.length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-primary-100 text-primary-700 text-xs font-semibold">
              {chatHistory.length} messages
            </span>
          )}
        </div>
        <div className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
          <svg className="w-5 h-5 text-surface-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {isOpen && (
        <div className="animate-fade-in">
          {/* Messages */}
          <div className="max-h-96 overflow-y-auto p-4 space-y-4">
            {chatHistory.length === 0 && (
              <div className="text-center py-8 text-surface-400">
                <Sparkles className="w-8 h-8 mx-auto mb-2 text-surface-300" />
                <p className="text-sm">Ask follow-up questions to refine your recommendations</p>
              </div>
            )}

            {chatHistory.map(message => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''} animate-fade-in`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  message.role === 'user'
                    ? 'bg-primary-100 text-primary-600'
                    : 'bg-gradient-to-br from-primary-500 to-accent-500 text-white'
                }`}>
                  {message.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                  message.role === 'user'
                    ? 'bg-primary-600 text-white rounded-tr-md'
                    : 'bg-surface-50 text-surface-700 border border-surface-100 rounded-tl-md'
                }`}>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                  <p className={`text-[10px] mt-1 ${
                    message.role === 'user' ? 'text-primary-200' : 'text-surface-400'
                  }`}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-3 animate-fade-in">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-surface-50 rounded-2xl rounded-tl-md px-4 py-3 border border-surface-100">
                  <div className="flex gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-surface-300 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 rounded-full bg-surface-300 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 rounded-full bg-surface-300 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Follow-up Suggestions */}
          {followUpSuggestions.length > 0 && (
            <div className="px-4 pb-3 flex flex-wrap gap-2">
              {followUpSuggestions.map((suggestion, i) => (
                <button
                  key={i}
                  onClick={() => onSendMessage(suggestion)}
                  disabled={isLoading}
                  className="px-3 py-1.5 rounded-full text-xs font-medium text-primary-700 bg-primary-50 border border-primary-100 hover:bg-primary-100 hover:border-primary-200 transition-all disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form onSubmit={handleSubmit} className="p-4 border-t border-surface-100">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Ask a follow-up question..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-surface-50 border border-surface-200 text-sm text-surface-800 placeholder-surface-400 outline-none focus:border-primary-300 focus:ring-2 focus:ring-primary-100 transition-all"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="p-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-accent-600 text-white disabled:opacity-50 hover:shadow-glow transition-all hover:scale-105 active:scale-95"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
