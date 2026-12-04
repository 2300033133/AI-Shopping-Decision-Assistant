// ============================================================
// ShopWise AI — AI Provider Abstraction (Swappable)
// Replace MockAIProvider with GeminiProvider or OpenAIProvider
// ============================================================

export interface AIProviderResponse {
  text: string;
  structured?: Record<string, unknown>;
}

export interface AIProvider {
  name: string;
  processQuery(query: string, context?: string): Promise<AIProviderResponse>;
}

// ─── Mock AI Provider (Default — no API key needed) ────────
export class MockAIProvider implements AIProvider {
  name = 'MockAI (Built-in)';

  async processQuery(query: string, _context?: string): Promise<AIProviderResponse> {
    // The mock provider delegates to aiService.ts which has full logic
    // This is a pass-through for the abstraction layer
    return {
      text: `Analyzed: "${query}"`,
      structured: { query, timestamp: new Date().toISOString() },
    };
  }
}

// ─── Gemini Provider Stub (Add your API key) ───────────────
export class GeminiProvider implements AIProvider {
  name = 'Google Gemini';
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async processQuery(query: string, context?: string): Promise<AIProviderResponse> {
    // TODO: Implement Gemini API call
    // const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({
    //     contents: [{ parts: [{ text: `${context}\n\nUser Query: ${query}` }] }],
    //   }),
    // });
    console.log('Gemini API Key:', this.apiKey, 'Query:', query, 'Context:', context);
    throw new Error('Gemini provider not yet implemented. Add your API key and uncomment the fetch call above.');
  }
}

// ─── OpenAI Provider Stub ──────────────────────────────────
export class OpenAIProvider implements AIProvider {
  name = 'OpenAI GPT';
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async processQuery(query: string, context?: string): Promise<AIProviderResponse> {
    // TODO: Implement OpenAI API call
    console.log('OpenAI API Key:', this.apiKey, 'Query:', query, 'Context:', context);
    throw new Error('OpenAI provider not yet implemented. Add your API key and implement the API call.');
  }
}

// ─── Provider Factory ──────────────────────────────────────
// Change this to switch AI providers:
// export const aiProvider = new GeminiProvider('YOUR_API_KEY');
// export const aiProvider = new OpenAIProvider('YOUR_API_KEY');
export const aiProvider: AIProvider = new MockAIProvider();
