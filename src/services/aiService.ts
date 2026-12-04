// ============================================================
// ShopWise AI — AI Service (Mock + Swappable)
// Core function: analyzeShoppingRequest(userQuery)
// ============================================================
import { products } from '../data/products';
import {
  Product,
  ProductCategory,
  UserRequirements,
  PriorityWeights,
  PriorityLevel,
  Recommendation,
  MatchBreakdown,
  RecommendationResponse,
} from '../types/types';

// ─── Keyword Maps for NLP Parsing ──────────────────────────
const categoryKeywords: Record<ProductCategory, string[]> = {
  laptops: ['laptop', 'notebook', 'macbook', 'chromebook', 'ultrabook', 'computer', 'pc', 'coding laptop', 'gaming laptop'],
  smartphones: ['phone', 'smartphone', 'mobile', 'iphone', 'android', 'handset', 'cellphone'],
  headphones: ['headphone', 'earphone', 'earbuds', 'headset', 'tws', 'earpiece', 'airpods', 'buds', 'over-ear', 'in-ear'],
  smartwatches: ['watch', 'smartwatch', 'fitness band', 'fitness tracker', 'wearable', 'apple watch', 'galaxy watch'],
};

const useCaseKeywords: Record<string, string[]> = {
  coding: ['coding', 'programming', 'developer', 'software', 'development', 'code', 'ide', 'vs code'],
  gaming: ['gaming', 'games', 'play', 'esports', 'fps', 'pubg', 'valorant'],
  college: ['college', 'university', 'student', 'study', 'school', 'education', 'notes', 'class'],
  business: ['business', 'office', 'work', 'professional', 'enterprise', 'corporate', 'meetings'],
  photography: ['photo', 'photography', 'camera', 'pictures', 'instagram', 'vlog'],
  music: ['music', 'audio', 'listening', 'songs', 'spotify', 'podcast'],
  fitness: ['fitness', 'gym', 'workout', 'running', 'exercise', 'health', 'sports', 'tracking'],
  travel: ['travel', 'portable', 'commute', 'on-the-go', 'flight'],
  content: ['content creation', 'video editing', 'editing', 'creative', 'design', 'photoshop'],
};

const featureKeywords: Record<string, string[]> = {
  battery: ['battery', 'battery life', 'long lasting', 'all day', 'endurance'],
  lightweight: ['lightweight', 'light', 'portable', 'slim', 'thin', 'ultralight', 'compact'],
  performance: ['performance', 'fast', 'powerful', 'speed', 'processor', 'cpu', 'snapdragon', 'i7', 'i9'],
  display: ['display', 'screen', 'oled', 'amoled', 'retina', 'resolution', 'bright', '120hz', '144hz'],
  camera: ['camera', 'photo', 'megapixel', 'mp', 'selfie', 'zoom'],
  storage: ['storage', 'ssd', 'memory', '512gb', '1tb', '256gb'],
  ram: ['ram', '8gb', '16gb', '32gb', 'memory'],
  anc: ['noise cancellation', 'anc', 'noise cancel', 'noise blocking'],
  waterproof: ['waterproof', 'water resistant', 'ip68', 'ip67', 'swim'],
  gpu: ['gpu', 'graphics', 'rtx', 'dedicated graphics', 'nvidia', 'amd radeon'],
  charging: ['fast charging', 'quick charge', 'charging speed', 'supercharge'],
};

const brandKeywords = ['apple', 'samsung', 'sony', 'lenovo', 'hp', 'dell', 'asus', 'acer', 'oneplus', 'google', 'poco', 'jbl', 'amazfit', 'noise'];

// ─── Main Entry Point ──────────────────────────────────────
export async function analyzeShoppingRequest(
  userQuery: string,
  existingRequirements?: UserRequirements | null
): Promise<RecommendationResponse> {
  // Simulate AI processing delay
  await new Promise(resolve => setTimeout(resolve, 1500));

  const query = userQuery.toLowerCase();

  // 1. Parse requirements
  const requirements = parseRequirements(query, existingRequirements);

  // 2. Filter products by category
  let candidateProducts = requirements.category
    ? products.filter(p => p.category === requirements.category)
    : products;

  // 3. Score each product
  const scoredProducts = candidateProducts.map(product => ({
    product,
    ...scoreProduct(product, requirements),
  }));

  // 4. Sort by score and take top 5
  scoredProducts.sort((a, b) => b.matchScore - a.matchScore);
  const topProducts = scoredProducts.slice(0, 5);

  // 5. Assign badges
  const recommendations = assignBadges(topProducts, requirements);

  // 6. Generate AI explanation
  const aiExplanation = generateExplanation(recommendations, requirements);

  // 7. Generate follow-up suggestions
  const followUpSuggestions = generateFollowUps(requirements);

  return {
    requirements,
    recommendations,
    aiExplanation,
    followUpSuggestions,
  };
}

// ─── Handle Follow-up Queries ──────────────────────────────
export async function handleFollowUp(
  query: string,
  currentRequirements: UserRequirements,
  currentRecommendations: Recommendation[]
): Promise<RecommendationResponse> {
  const q = query.toLowerCase();

  // Check for comparison request
  if (q.includes('compare') || q.includes('top two') || q.includes('difference')) {
    const top2 = currentRecommendations.slice(0, 2);
    const comparisonExplanation = generateComparisonExplanation(top2);
    return {
      requirements: currentRequirements,
      recommendations: currentRecommendations,
      aiExplanation: comparisonExplanation,
      followUpSuggestions: ['Which one has better battery?', 'Show me something cheaper', 'What about build quality?'],
    };
  }

  // Check for "which one should I buy" type queries
  if (q.includes('which one') || q.includes('should i buy') || q.includes('recommend') || q.includes('best')) {
    const bestPick = currentRecommendations[0];
    const explanation = `Based on your requirements, I strongly recommend the **${bestPick.product.name}** by ${bestPick.product.brand}. ` +
      `With a ${bestPick.matchScore}% match to your needs, ${bestPick.whyRecommended} ` +
      `At ₹${bestPick.product.price.toLocaleString('en-IN')}, it offers the best balance of all your priorities. ` +
      `${bestPick.budgetStatus.withinBudget ? `It's ₹${bestPick.budgetStatus.difference.toLocaleString('en-IN')} under your budget, leaving room for accessories!` : `While it's slightly over budget, the value it provides justifies the extra cost.`}`;

    return {
      requirements: currentRequirements,
      recommendations: currentRecommendations,
      aiExplanation: explanation,
      followUpSuggestions: ['Tell me more about its build quality', 'Any cheaper alternatives?', 'What accessories do I need?'],
    };
  }

  // Check for cheaper alternatives
  if (q.includes('cheaper') || q.includes('budget') || q.includes('affordable') || q.includes('less expensive')) {
    const updatedReq = { ...currentRequirements };
    if (updatedReq.budget) {
      updatedReq.budget = Math.round(updatedReq.budget * 0.7);
    }
    updatedReq.priorities = { ...updatedReq.priorities, budget: 'high' as PriorityLevel };
    return analyzeShoppingRequest(query, updatedReq);
  }

  // Check for priority changes
  if (q.includes('prioritize') || q.includes('don\'t care') || q.includes('more important')) {
    const updatedReq = { ...currentRequirements, priorities: { ...currentRequirements.priorities } };
    if (q.includes('battery')) updatedReq.priorities.battery = 'high';
    if (q.includes('performance')) updatedReq.priorities.performance = q.includes('don\'t care') ? 'low' : 'high';
    if (q.includes('gaming')) updatedReq.priorities.performance = q.includes('don\'t care') ? 'low' : 'high';
    if (q.includes('weight') || q.includes('lightweight')) updatedReq.priorities.weight = 'high';
    if (q.includes('camera')) updatedReq.priorities.camera = 'high';
    return analyzeShoppingRequest(query, updatedReq);
  }

  // Default: re-analyze with updated query
  return analyzeShoppingRequest(query, currentRequirements);
}

// ─── Parse Requirements from Natural Language ──────────────
function parseRequirements(query: string, existing?: UserRequirements | null): UserRequirements {
  const base: UserRequirements = existing ? { ...existing, rawQuery: query } : {
    rawQuery: query,
    category: null,
    budget: null,
    primaryUseCase: [],
    importantFeatures: [],
    preferredBrands: [],
    avoidFeatures: [],
    priorities: {
      budget: 'medium',
      performance: 'medium',
      battery: 'medium',
      weight: 'medium',
      display: 'medium',
      camera: 'medium',
      storage: 'medium',
      brand: 'low',
      buildQuality: 'medium',
    },
  };

  // Extract category
  if (!existing?.category) {
    for (const [cat, keywords] of Object.entries(categoryKeywords)) {
      if (keywords.some(k => query.includes(k))) {
        base.category = cat as ProductCategory;
        break;
      }
    }
  }

  // Extract budget
  const budgetMatch = query.match(/(?:budget|under|within|below|max|maximum|upto|up to|₹|rs\.?|inr)\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?)\s*(?:k|thousand|lakh)?/i)
    || query.match(/([\d,]+(?:\.\d+)?)\s*(?:k|thousand)?\s*(?:₹|rs|rupees|inr|budget)/i)
    || query.match(/₹\s*([\d,]+)/i);

  if (budgetMatch && !existing?.budget) {
    let amount = parseFloat(budgetMatch[1].replace(/,/g, ''));
    if (query.includes('k') || query.includes('thousand')) {
      // Check if "k" is near the number
      const numStr = budgetMatch[1];
      const afterNum = query.substring(query.indexOf(numStr) + numStr.length, query.indexOf(numStr) + numStr.length + 5);
      if (afterNum.includes('k') || afterNum.includes('thousand')) {
        amount *= 1000;
      }
    }
    if (amount < 500) amount *= 1000; // e.g., "70" → 70000
    base.budget = amount;
  }

  // Extract use cases
  if (!existing) {
    for (const [useCase, keywords] of Object.entries(useCaseKeywords)) {
      if (keywords.some(k => query.includes(k))) {
        if (!base.primaryUseCase.includes(useCase)) {
          base.primaryUseCase.push(useCase);
        }
      }
    }
  }

  // Extract important features
  if (!existing) {
    for (const [feature, keywords] of Object.entries(featureKeywords)) {
      if (keywords.some(k => query.includes(k))) {
        if (!base.importantFeatures.includes(feature)) {
          base.importantFeatures.push(feature);
        }
      }
    }
  }

  // Extract preferred brands
  if (!existing) {
    for (const brand of brandKeywords) {
      if (query.includes(brand)) {
        base.preferredBrands.push(brand);
      }
    }
  }

  // Infer priorities from use cases and features
  if (!existing) {
    if (base.primaryUseCase.includes('coding') || base.primaryUseCase.includes('business')) {
      base.priorities.performance = 'high';
      base.priorities.battery = 'high';
    }
    if (base.primaryUseCase.includes('gaming')) {
      base.priorities.performance = 'high';
      base.priorities.display = 'high';
    }
    if (base.primaryUseCase.includes('college') || base.primaryUseCase.includes('travel')) {
      base.priorities.battery = 'high';
      base.priorities.weight = 'high';
    }
    if (base.primaryUseCase.includes('photography')) {
      base.priorities.camera = 'high';
      base.priorities.display = 'high';
    }
    if (base.primaryUseCase.includes('music')) {
      base.priorities.battery = 'high';
    }
    if (base.primaryUseCase.includes('fitness')) {
      base.priorities.battery = 'high';
    }
    if (base.importantFeatures.includes('battery')) base.priorities.battery = 'high';
    if (base.importantFeatures.includes('lightweight')) base.priorities.weight = 'high';
    if (base.importantFeatures.includes('performance')) base.priorities.performance = 'high';
    if (base.importantFeatures.includes('display')) base.priorities.display = 'high';
    if (base.importantFeatures.includes('camera')) base.priorities.camera = 'high';
    if (base.importantFeatures.includes('ram')) base.priorities.performance = 'high';

    if (base.budget) base.priorities.budget = 'high';
  }

  return base;
}

// ─── Score a Product Against Requirements ──────────────────
function scoreProduct(
  product: Product,
  requirements: UserRequirements
): { matchScore: number; matchBreakdown: MatchBreakdown; whyRecommended: string; budgetStatus: { withinBudget: boolean; difference: number } } {
  const weights: Record<string, number> = {};
  const priorityMultiplier: Record<PriorityLevel, number> = { high: 3, medium: 2, low: 1 };

  for (const [key, level] of Object.entries(requirements.priorities)) {
    weights[key] = priorityMultiplier[level];
  }

  const breakdown: MatchBreakdown = {
    budget: 0,
    performance: 0,
    battery: 0,
    weight: 0,
    display: 0,
    features: 0,
    overall: 0,
  };

  // Budget score
  if (requirements.budget) {
    const ratio = requirements.budget / product.price;
    if (ratio >= 1) {
      breakdown.budget = Math.min(100, 70 + (ratio - 1) * 100);
    } else {
      breakdown.budget = Math.max(20, ratio * 70);
    }
  } else {
    breakdown.budget = 75;
  }

  // Performance score (based on specs)
  const specs = product.specs;
  let perfScore = 60;
  const ramStr = String(specs.ram || '').toLowerCase();
  const ramMatch = ramStr.match(/(\d+)\s*gb/);
  const ramGB = ramMatch ? parseInt(ramMatch[1]) : 0;
  if (ramGB >= 16) perfScore += 20;
  else if (ramGB >= 12) perfScore += 15;
  else if (ramGB >= 8) perfScore += 10;

  const procStr = String(specs.processor || '').toLowerCase();
  if (procStr.includes('i7') || procStr.includes('i9') || procStr.includes('m2') || procStr.includes('m3') || procStr.includes('gen 2') || procStr.includes('gen 3')) perfScore += 15;
  else if (procStr.includes('i5') || procStr.includes('ryzen 5') || procStr.includes('m1')) perfScore += 10;

  if (specs.gpu && String(specs.gpu).toLowerCase().includes('rtx')) perfScore += 10;

  breakdown.performance = Math.min(100, perfScore);

  // Battery score
  let batteryScore = 60;
  const batteryStr = String(specs.battery || '').toLowerCase();
  const hoursMatch = batteryStr.match(/(\d+)\s*(?:hours?|h)/);
  const mahMatch = batteryStr.match(/(\d+)\s*mah/);
  if (hoursMatch) {
    const hours = parseInt(hoursMatch[1]);
    if (hours >= 14) batteryScore = 98;
    else if (hours >= 10) batteryScore = 90;
    else if (hours >= 8) batteryScore = 80;
    else if (hours >= 6) batteryScore = 65;
    else batteryScore = 45;
  } else if (mahMatch) {
    const mah = parseInt(mahMatch[1]);
    if (mah >= 5000) batteryScore = 90;
    else if (mah >= 4500) batteryScore = 80;
    else if (mah >= 4000) batteryScore = 70;
    else batteryScore = 55;
  }
  breakdown.battery = batteryScore;

  // Weight score (lighter = better)
  let weightScore = 70;
  const weightStr = String(specs.weight || '').toLowerCase();
  const kgMatch = weightStr.match(/([\d.]+)\s*kg/);
  const gMatch = weightStr.match(/(\d+)\s*g(?!b)/);
  if (kgMatch) {
    const kg = parseFloat(kgMatch[1]);
    if (kg <= 1.3) weightScore = 98;
    else if (kg <= 1.5) weightScore = 92;
    else if (kg <= 1.7) weightScore = 85;
    else if (kg <= 2.0) weightScore = 70;
    else weightScore = 50;
  } else if (gMatch) {
    const g = parseInt(gMatch[1]);
    if (g <= 50) weightScore = 95;
    else if (g <= 180) weightScore = 85;
    else if (g <= 210) weightScore = 75;
    else weightScore = 65;
  }
  breakdown.weight = weightScore;

  // Display score
  let displayScore = 65;
  const displayStr = String(specs.display || '').toLowerCase();
  if (displayStr.includes('oled') || displayStr.includes('amoled')) displayScore += 20;
  if (displayStr.includes('retina')) displayScore += 18;
  if (displayStr.includes('120hz') || displayStr.includes('144hz')) displayScore += 10;
  if (displayStr.includes('2k') || displayStr.includes('2.2k') || displayStr.includes('qhd')) displayScore += 8;
  breakdown.display = Math.min(100, displayScore);

  // Features match score
  let featureScore = 60;
  const allText = JSON.stringify(product).toLowerCase();

  for (const feature of requirements.importantFeatures) {
    const keywords = featureKeywords[feature] || [feature];
    if (keywords.some(k => allText.includes(k))) {
      featureScore += 10;
    }
  }

  for (const useCase of requirements.primaryUseCase) {
    if (product.tags.some(t => t.includes(useCase))) {
      featureScore += 8;
    }
  }

  // Brand preference bonus
  if (requirements.preferredBrands.length > 0) {
    if (requirements.preferredBrands.some(b => product.brand.toLowerCase().includes(b))) {
      featureScore += 10;
    }
  }

  // Rating bonus
  featureScore += product.rating * 4;

  breakdown.features = Math.min(100, featureScore);

  // Calculate weighted overall score
  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);
  const weightedSum =
    breakdown.budget * (weights.budget || 2) +
    breakdown.performance * (weights.performance || 2) +
    breakdown.battery * (weights.battery || 2) +
    breakdown.weight * (weights.weight || 2) +
    breakdown.display * (weights.display || 2) +
    breakdown.features * 2; // features always weighted

  breakdown.overall = Math.round(weightedSum / (totalWeight + 2));

  // Budget status
  const budgetStatus = {
    withinBudget: requirements.budget ? product.price <= requirements.budget : true,
    difference: requirements.budget ? requirements.budget - product.price : 0,
  };

  // Generate why recommended
  const whyRecommended = generateWhyRecommended(product, requirements, breakdown);

  return {
    matchScore: breakdown.overall,
    matchBreakdown: breakdown,
    whyRecommended,
    budgetStatus,
  };
}

// ─── Generate "Why Recommended" Text ───────────────────────
function generateWhyRecommended(product: Product, requirements: UserRequirements, breakdown: MatchBreakdown): string {
  const reasons: string[] = [];

  if (breakdown.budget >= 80 && requirements.budget) {
    reasons.push(`fits within your ₹${requirements.budget.toLocaleString('en-IN')} budget at ₹${product.price.toLocaleString('en-IN')}`);
  }

  if (breakdown.performance >= 85) {
    const ramStr = String(product.specs.ram || '');
    reasons.push(`offers strong performance with ${product.specs.processor} and ${ramStr}`);
  }

  if (breakdown.battery >= 85) {
    reasons.push(`provides excellent battery life (${product.specs.battery})`);
  }

  if (breakdown.weight >= 85) {
    reasons.push(`is lightweight at ${product.specs.weight}`);
  }

  if (breakdown.display >= 80) {
    reasons.push(`has a great ${product.specs.display || product.specs.type} display`);
  }

  for (const useCase of requirements.primaryUseCase) {
    if (product.tags.includes(useCase)) {
      reasons.push(`is specifically suited for ${useCase}`);
    }
  }

  if (reasons.length === 0) {
    reasons.push(`offers a well-rounded feature set with a ${product.rating}★ rating from ${product.reviewCount.toLocaleString()} users`);
  }

  return `This ${product.category.slice(0, -1)} ${reasons.join(', ')}.`;
}

// ─── Assign Badges to Recommendations ──────────────────────
function assignBadges(
  scored: Array<{ product: Product; matchScore: number; matchBreakdown: MatchBreakdown; whyRecommended: string; budgetStatus: { withinBudget: boolean; difference: number } }>,
  requirements: UserRequirements
): Recommendation[] {
  const recommendations: Recommendation[] = scored.map(s => ({ ...s }));

  if (recommendations.length === 0) return recommendations;

  // Best Overall = highest score
  recommendations[0].badge = 'Best Overall';

  // Best Budget = cheapest that's within budget
  const withinBudget = recommendations.filter(r => r.budgetStatus.withinBudget);
  const bestBudget = withinBudget.sort((a, b) => a.product.price - b.product.price)[0];
  if (bestBudget && bestBudget !== recommendations[0]) {
    bestBudget.badge = 'Best Budget';
  }

  // Best Performance = highest performance score
  const bestPerf = [...recommendations].sort((a, b) => b.matchBreakdown.performance - a.matchBreakdown.performance)[0];
  if (bestPerf && !bestPerf.badge) {
    bestPerf.badge = 'Best Performance';
  }

  // Best Value = best score-to-price ratio
  const bestValue = [...recommendations].sort((a, b) => (b.matchScore / b.product.price) - (a.matchScore / a.product.price))[0];
  if (bestValue && !bestValue.badge) {
    bestValue.badge = 'Best Value';
  }

  // Best for Your Needs
  const needsMatch = [...recommendations].sort((a, b) => b.matchBreakdown.features - a.matchBreakdown.features)[0];
  if (needsMatch && !needsMatch.badge) {
    needsMatch.badge = 'Best for Your Needs';
  }

  return recommendations;
}

// ─── Generate Overall Explanation ──────────────────────────
function generateExplanation(recommendations: Recommendation[], requirements: UserRequirements): string {
  if (recommendations.length === 0) {
    return 'No products match your requirements. Try adjusting your budget or preferences.';
  }

  const top = recommendations[0];
  const category = top.product.category;
  const catLabel = category.charAt(0).toUpperCase() + category.slice(1);

  let explanation = `After analyzing your requirements, I found **${recommendations.length} ${catLabel.toLowerCase()}** that match your needs.\n\n`;

  explanation += `**Top Pick: ${top.product.name}** (${top.matchScore}% match)\n\n`;
  explanation += `${top.whyRecommended}\n\n`;

  if (requirements.budget) {
    const allOverBudget = recommendations.every(r => !r.budgetStatus.withinBudget);
    if (allOverBudget) {
      explanation += `⚠️ **Budget Note:** All recommended products exceed your ₹${requirements.budget.toLocaleString('en-IN')} budget. `;
      explanation += `The closest option is the **${recommendations[recommendations.length - 1].product.name}** at ₹${recommendations[recommendations.length - 1].product.price.toLocaleString('en-IN')}. `;
      explanation += `Consider increasing your budget slightly or try asking "Show me something cheaper."\n\n`;
    } else {
      const underBudget = recommendations.filter(r => r.budgetStatus.withinBudget);
      explanation += `✅ **${underBudget.length} out of ${recommendations.length}** recommendations are within your ₹${requirements.budget.toLocaleString('en-IN')} budget.\n\n`;
    }
  }

  explanation += `**Key factors considered:** `;
  const highPriority = Object.entries(requirements.priorities)
    .filter(([, level]) => level === 'high')
    .map(([key]) => key.charAt(0).toUpperCase() + key.slice(1));
  if (highPriority.length > 0) {
    explanation += highPriority.join(', ') + ' (your top priorities)';
  } else {
    explanation += 'balanced across all factors';
  }

  return explanation;
}

// ─── Generate Comparison Explanation ───────────────────────
function generateComparisonExplanation(top2: Recommendation[]): string {
  if (top2.length < 2) return 'Select at least two products to compare.';

  const [a, b] = top2;
  let text = `## Head-to-Head: ${a.product.name} vs ${b.product.name}\n\n`;

  text += `| Aspect | ${a.product.name} | ${b.product.name} | Winner |\n`;
  text += `|--------|---|---|---|\n`;

  const aspects: Array<{ name: string; key: keyof MatchBreakdown }> = [
    { name: 'Budget Fit', key: 'budget' },
    { name: 'Performance', key: 'performance' },
    { name: 'Battery', key: 'battery' },
    { name: 'Weight', key: 'weight' },
    { name: 'Display', key: 'display' },
    { name: 'Overall', key: 'overall' },
  ];

  for (const aspect of aspects) {
    const aScore = a.matchBreakdown[aspect.key];
    const bScore = b.matchBreakdown[aspect.key];
    const winner = aScore > bScore ? a.product.name.split(' ')[0] : bScore > aScore ? b.product.name.split(' ')[0] : 'Tie';
    text += `| ${aspect.name} | ${aScore}% | ${bScore}% | ${winner} |\n`;
  }

  text += `\n**My Recommendation:** `;
  if (a.matchScore >= b.matchScore + 5) {
    text += `Go with the **${a.product.name}** — it's a clear winner with a ${a.matchScore}% match vs ${b.matchScore}%.`;
  } else if (b.matchScore >= a.matchScore + 5) {
    text += `Go with the **${b.product.name}** — it edges ahead with a ${b.matchScore}% match vs ${a.matchScore}%.`;
  } else {
    text += `Both are excellent choices! The **${a.product.name}** (₹${a.product.price.toLocaleString('en-IN')}) and **${b.product.name}** (₹${b.product.price.toLocaleString('en-IN')}) are neck-and-neck. Pick based on brand preference or availability.`;
  }

  return text;
}

// ─── Generate Follow-up Suggestions ────────────────────────
function generateFollowUps(requirements: UserRequirements): string[] {
  const suggestions: string[] = [];

  suggestions.push('Which one should I buy?');
  suggestions.push('Compare the top two');

  if (requirements.budget) {
    suggestions.push('Show me something cheaper');
  }

  if (requirements.primaryUseCase.includes('coding')) {
    suggestions.push('Which one is best for coding?');
  }

  suggestions.push("I don't care about gaming, prioritize battery life");

  return suggestions.slice(0, 4);
}
