import type { BreakEvenInputs, BreakEvenResult } from '@/types/calculator';

export function calcBreakEven(inputs: BreakEvenInputs): BreakEvenResult {
  const { fixedCosts, variableCostPerUnit, sellingPrice, expectedUnitsSold = 0 } = inputs;

  const contributionMargin = sellingPrice - variableCostPerUnit;
  const contributionMarginRatio = sellingPrice > 0 ? contributionMargin / sellingPrice : 0;

  const breakEvenUnits   = contributionMargin > 0 ? Math.ceil(fixedCosts / contributionMargin) : Infinity;
  const breakEvenRevenue = breakEvenUnits * sellingPrice;

  const profitAtExpected = expectedUnitsSold > 0
    ? contributionMargin * expectedUnitsSold - fixedCosts
    : 0;

  const marginOfSafety = expectedUnitsSold > 0 && breakEvenUnits > 0
    ? ((expectedUnitsSold - breakEvenUnits) / expectedUnitsSold) * 100
    : 0;

  // Build chart data: 0 to 2x break-even units (or expected, whichever is larger)
  const maxUnits = Math.ceil(Math.max(breakEvenUnits * 2, expectedUnitsSold * 1.5, 100));
  const steps    = 20;
  const stepSize = Math.ceil(maxUnits / steps);

  const chartData = Array.from({ length: steps + 1 }, (_, i) => {
    const units = i * stepSize;
    return {
      units,
      revenue:   units * sellingPrice,
      totalCost: fixedCosts + units * variableCostPerUnit,
    };
  });

  return {
    breakEvenUnits: isFinite(breakEvenUnits) ? breakEvenUnits : 0,
    breakEvenRevenue: isFinite(breakEvenRevenue) ? breakEvenRevenue : 0,
    contributionMargin,
    contributionMarginRatio,
    profitAtExpected,
    marginOfSafety,
    chartData,
  };
}
