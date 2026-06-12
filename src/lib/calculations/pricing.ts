export interface PricingInputs {
  cost: number;
  targetMargin: number;
  competitorPrice: number;
  demandElasticity: number;
  overhead: number;
  minMargin: number;
}

export interface PriceScenario {
  label: string;
  price: number;
  profit: number;
  margin: number;
}

export interface PricingResult {
  recommendedPrice: number;
  costPlusPrice: number;
  competitivePrice: number;
  minViablePrice: number;
  profitAtRecommended: number;
  marginAtRecommended: number;
  priceScenarios: PriceScenario[];
}

export function calcPricing(inputs: PricingInputs): PricingResult {
  const { cost, targetMargin, competitorPrice, overhead, minMargin } = inputs;

  const totalCost = cost + overhead;

  const costPlusPrice = targetMargin < 100
    ? totalCost / (1 - targetMargin / 100)
    : totalCost * 2;

  const minViablePrice = minMargin < 100
    ? totalCost / (1 - minMargin / 100)
    : totalCost;

  const competitivePrice = competitorPrice > 0 ? competitorPrice * 0.97 : costPlusPrice;

  const rawRecommended  = Math.max(
    competitorPrice > 0 ? Math.min(costPlusPrice, competitorPrice * 1.05) : costPlusPrice,
    minViablePrice
  );
  const recommendedPrice = Math.ceil(rawRecommended) - 0.01;

  const profitAtRecommended = recommendedPrice - totalCost;
  const marginAtRecommended = recommendedPrice > 0 ? (profitAtRecommended / recommendedPrice) * 100 : 0;

  const priceScenarios: PriceScenario[] = [-0.1, 0, 0.1, 0.2, 0.3].map(delta => {
    const price  = recommendedPrice * (1 + delta);
    const profit = price - totalCost;
    const margin = price > 0 ? (profit / price) * 100 : 0;
    const label  = delta === 0 ? 'Recommended'
      : delta < 0 ? `${Math.abs(delta * 100)}% Below`
      : `${delta * 100}% Above`;
    return { label, price, profit, margin };
  });

  return {
    recommendedPrice, costPlusPrice, competitivePrice, minViablePrice,
    profitAtRecommended, marginAtRecommended, priceScenarios,
  };
}
