# 🛍️ ShopWise AI — AI Shopping Decision Assistant

An AI-powered shopping assistant that helps users compare products based on their **needs, budget, and preferences**, with clear **advantages, disadvantages, and recommendations**.

> **Hackathon-Ready** · **No API Key Required** · **Works Out-of-the-Box**

---

## ✨ Features

### 🤖 AI Shopping Assistant
- Natural language input — describe what you need in plain English
- AI extracts: category, budget, use case, features, brand preferences
- Intelligent keyword-based parsing with weighted scoring

### 📊 Smart Recommendations
- 3–5 product recommendations with **match percentage** (0–100%)
- Badges: Best Overall, Best Budget, Best Performance, Best Value
- "Why this is recommended" explanation for each product
- Budget status indicator (under/over budget)

### ⚖️ Side-by-Side Comparison
- Compare up to 4 products with highlighted best values
- Full specification comparison (Processor, RAM, Battery, etc.)
- Pros & Cons comparison
- Crown icon on best values per spec

### 🧠 Decision Dashboard
- **Priority Bars** — visualize your priorities (High/Medium/Low)
- **Radar Chart** — see how the top pick scores across dimensions
- **Bar Chart** — match breakdown by category (Budget, Performance, etc.)
- Budget analysis with over/under budget indicator

### 💬 Chat Follow-ups
- Ask follow-up questions: "Which one should I buy?", "Show me something cheaper"
- AI responds with updated recommendations and reasoning
- Quick suggestion chips for common follow-ups

### 🔍 Browse & Filter
- Full product catalog across 4 categories
- Search, category filter, rating filter, sort controls
- Product detail modal with full specifications

### ❤️ Save & Favorites
- Save/bookmark products for later
- Dedicated Saved Products page

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** 18+ and **npm** installed

### Installation

```bash
# Clone or navigate to the project directory
cd "AI Shopping Decision Assistant"

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will open at **http://localhost:5173/**

### Production Build

```bash
npm run build
npm run preview
```

---

## 🎮 Demo Flow

1. **Open the app** → See the hero section with AI search
2. **Type a query** → Example: *"I need a laptop for coding and college, budget ₹70,000, good battery life, lightweight, 16GB RAM"*
3. **View Results** → See the loading animation, then:
   - ✅ Requirements Card (extracted category, budget, use case, features)
   - ✅ Product Recommendations (3–5 cards with match scores and badges)
   - ✅ Decision Dashboard (radar chart, bar chart, priority bars)
   - ✅ AI Analysis & Reasoning (detailed explanation)
   - ✅ Chat Interface (follow-up questions)
4. **Compare Products** → Click "Compare" on 2+ products → Navigate to Compare page
5. **Save Favorites** → Click the ❤️ heart icon → View in Saved page
6. **Browse All** → Navigate to Browse page → Filter, search, and sort

### Example Queries
- *"I need a laptop for coding and college, budget ₹70,000, good battery life, lightweight, 16GB RAM"*
- *"Best smartphone under ₹40,000 for photography and gaming"*
- *"Wireless headphones with great ANC under ₹15,000 for office use"*
- *"Fitness smartwatch with GPS and long battery life under ₹20,000"*

---

## 🏗️ Architecture

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 18 + TypeScript |
| Styling | Tailwind CSS v3 |
| Build Tool | Vite 6 |
| Routing | React Router v6 |
| State | React Context + useReducer |
| Icons | Lucide React |
| Charts | Recharts |
| Fonts | Google Fonts (Inter) |
| AI Layer | Mock service (swappable for Gemini/OpenAI) |

### File Structure

```
src/
├── main.tsx                    # Entry point
├── App.tsx                     # Router + AppProvider
├── index.css                   # Tailwind + custom styles
├── types/
│   └── types.ts                # TypeScript interfaces
├── data/
│   └── products.ts             # 20+ realistic products (4 categories)
├── services/
│   ├── aiService.ts            # Core AI logic (NLP + scoring)
│   ├── aiProvider.ts           # Swappable AI provider abstraction
│   └── productService.ts       # Filter, sort, search, compare
├── context/
│   └── AppContext.tsx           # Global state (useReducer)
├── components/
│   ├── Navbar.tsx              # Fixed navbar with badges
│   ├── Footer.tsx              # Footer with links
│   ├── Layout.tsx              # Page wrapper
│   ├── HeroSearch.tsx          # Hero with search input
│   ├── ChatInterface.tsx       # Chat follow-up interface
│   ├── ProductCard.tsx         # Product recommendation card
│   ├── RecommendationList.tsx  # Grid of ProductCards
│   ├── MatchScore.tsx          # Animated circular gauge
│   ├── RequirementCard.tsx     # Extracted requirements display
│   ├── ProductDetails.tsx      # Full product modal
│   ├── ComparisonTable.tsx     # Side-by-side comparison
│   ├── DecisionDashboard.tsx   # Charts + priority bars
│   ├── AIExplanation.tsx       # AI reasoning display
│   ├── FilterBar.tsx           # Search + filters
│   └── LoadingState.tsx        # Skeleton loaders
└── pages/
    ├── HomePage.tsx            # Main AI assistant page
    ├── ComparePage.tsx         # Product comparison
    ├── SavedPage.tsx           # Saved/favorited products
    └── BrowsePage.tsx          # Full catalog with filters
```

---

## 🔌 Adding a Real AI API Key

The app uses a built-in mock AI engine by default. To connect a real AI:

### Google Gemini
Edit `src/services/aiProvider.ts`:
```typescript
// Change this line at the bottom:
export const aiProvider: AIProvider = new GeminiProvider('YOUR_GEMINI_API_KEY');
```

### OpenAI
```typescript
export const aiProvider: AIProvider = new OpenAIProvider('YOUR_OPENAI_API_KEY');
```

> **Note:** The mock AI provides a complete, functional demo without any API key.

---

## 📦 Product Categories

| Category | Products | Price Range (₹) |
|----------|----------|----------------|
| 💻 Laptops | 6 | ₹45,990 – ₹99,900 |
| 📱 Smartphones | 5 | ₹23,999 – ₹69,900 |
| 🎧 Headphones | 4 | ₹4,999 – ₹26,990 |
| ⌚ Smartwatches | 4 | ₹3,999 – ₹41,900 |

All products feature realistic Indian market pricing, specifications, pros/cons, and ratings.

---

## 🎨 Design System

- **Primary:** Indigo-Purple gradient (#4F46E5 → #7C3AED)
- **Typography:** Inter font family
- **Shadows:** Soft, layered shadows
- **Animations:** Fade-in, slide-up, shimmer, scale-in, pulse
- **Glass effects:** Glassmorphism on navbar and overlays
- **Responsive:** Desktop, tablet, and mobile optimized

---

## 📄 License

Built for Hackathon Demo. © 2026 ShopWise AI.
