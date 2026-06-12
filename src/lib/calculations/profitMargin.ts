export interface ProfitMarginInputs {
  revenue: number;
  cogs: number;
  operatingExpenses: number;
  otherExpenses: number;
}

export interface ProfitMarginResult {
  grossProfit: number;
  grossMargin: number;
  operatingProfit: number;
  operatingMargin: number;
  netProfit: number;
  netMargin: number;
  markupPct: number;
}

export function calcProfitMargin(inputs: ProfitMarginInputs): ProfitMarginResult {
  const { revenue, cogs, operatingExpenses, otherExpenses } = inputs;

  const grossProfit    = revenue - cogs;
  const grossMargin    = revenue > 0 ? (grossProfit / revenue) * 100 : 0;

  const operatingProfit = grossProfit - operatingExpenses;
  const operatingMargin = revenue > 0 ? (operatingProfit / revenue) * 100 : 0;

  const netProfit = operatingProfit - otherExpenses;
  const netMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0;

  const markupPct = cogs > 0 ? (grossProfit / cogs) * 100 : 0;

  return { grossProfit, grossMargin, operatingProfit, operatingMargin, netProfit, netMargin, markupPct };
}
