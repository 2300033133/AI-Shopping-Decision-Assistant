// ============================================================
// ShopWise AI — AI Explanation Component
// ============================================================
import { Brain } from 'lucide-react';

interface AIExplanationProps {
  explanation: string;
}

export default function AIExplanation({ explanation }: AIExplanationProps) {
  if (!explanation) return null;

  // Simple markdown-like rendering
  const renderText = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, i) => {
      // Headers
      if (line.startsWith('## ')) {
        return <h3 key={i} className="text-lg font-bold text-surface-800 mt-4 mb-2">{line.replace('## ', '')}</h3>;
      }

      // Bold text
      const parts = line.split(/(\*\*[^*]+\*\*)/g);
      const rendered = parts.map((part, j) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={j} className="font-semibold text-surface-800">{part.slice(2, -2)}</strong>;
        }
        return part;
      });

      // Table rows
      if (line.startsWith('|') && line.endsWith('|')) {
        const cells = line.split('|').filter(c => c.trim());
        if (cells.every(c => c.trim().match(/^[-:]+$/))) return null; // separator row
        return (
          <div key={i} className="grid grid-cols-4 gap-2 text-sm py-1.5 border-b border-surface-100 last:border-0">
            {cells.map((cell, ci) => (
              <span key={ci} className={`${ci === 0 ? 'font-medium text-surface-700' : 'text-surface-600 text-center'}`}>
                {cell.trim()}
              </span>
            ))}
          </div>
        );
      }

      // Warning/info
      if (line.startsWith('⚠️') || line.startsWith('✅')) {
        return (
          <p key={i} className={`text-sm leading-relaxed mt-2 p-3 rounded-xl ${
            line.startsWith('⚠️')
              ? 'bg-warning-50 border border-warning-200 text-warning-800'
              : 'bg-success-50 border border-success-200 text-success-800'
          }`}>
            {rendered}
          </p>
        );
      }

      // Empty line
      if (!line.trim()) return <div key={i} className="h-2" />;

      // Normal paragraph
      return <p key={i} className="text-sm text-surface-600 leading-relaxed">{rendered}</p>;
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-soft border border-surface-100 overflow-hidden animate-fade-in-up">
      <div className="p-6 border-b border-surface-100 bg-gradient-to-r from-primary-50/50 to-accent-50/50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
            <Brain className="w-4 h-4 text-white" />
          </div>
          <h3 className="text-lg font-bold text-surface-800">AI Analysis & Reasoning</h3>
        </div>
      </div>
      <div className="p-6">
        {renderText(explanation)}
      </div>
    </div>
  );
}
