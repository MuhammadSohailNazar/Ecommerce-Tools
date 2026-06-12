import type { ShopifyProfitInputs, ShopifyProfitResult, ScenarioType } from '@/types/calculator';

export function calcShopifyProfit(inputs: ShopifyProfitInputs): ShopifyProfitResult {
  const {
    sellingPrice, productCost, shippingCost, transactionFee,
    shopifyPlanFee, marketingCost, refundRate, monthlyAppsCost,
    packagingCost, taxRate, unitsSold,
  } = inputs;

  const revenue       = sellingPrice * unitsSold;
  const refundCost    = revenue * (refundRate / 100);

  // Per-order costs
  const txFeeAmt      = sellingPrice * (transactionFee / 100);
  const shopifyFeeAmt = sellingPrice * (shopifyPlanFee / 100);
  const totalVarCost  = productCost + shippingCost + packagingCost + txFeeAmt + shopifyFeeAmt + marketingCost;

  // Monthly fixed costs allocated per unit
  const fixedPerUnit  = monthlyAppsCost / Math.max(unitsSold, 1);

  const grossProfitPerOrder = sellingPrice - totalVarCost - fixedPerUnit;
  const grossProfit   = grossProfitPerOrder * unitsSold - refundCost;

  // Taxes on profit
  const taxAmt        = Math.max(grossProfit, 0) * (taxRate / 100);
  const netProfit     = grossProfit - taxAmt;
  const totalCosts    = revenue - netProfit;

  const profitMargin  = revenue > 0 ? (netProfit / revenue) * 100 : 0;
  const roi           = totalVarCost > 0 ? (netProfit / (totalVarCost * unitsSold)) * 100 : 0;
  const profitPerOrder = unitsSold > 0 ? netProfit / unitsSold : 0;
  const monthlyProfit = netProfit; // inputs are monthly by default
  const annualProfit  = monthlyProfit * 12;

  const costBreakdown = [
    { name: 'Product Cost',     value: productCost * unitsSold,          color: '#ef4444' },
    { name: 'Shipping',         value: shippingCost * unitsSold,         color: '#f97316' },
    { name: 'Transaction Fees', value: txFeeAmt * unitsSold,             color: '#eab308' },
    { name: 'Shopify Fees',     value: shopifyFeeAmt * unitsSold,        color: '#8b5cf6' },
    { name: 'Marketing',        value: marketingCost * unitsSold,        color: '#3b82f6' },
    { name: 'Packaging',        value: packagingCost * unitsSold,        color: '#06b6d4' },
    { name: 'Apps (Monthly)',   value: monthlyAppsCost,                  color: '#10b981' },
    { name: 'Refunds',          value: refundCost,                       color: '#f43f5e' },
    { name: 'Net Profit',       value: Math.max(netProfit, 0),           color: '#22c55e' },
  ].filter(d => d.value > 0);

  const scenarios: Record<ScenarioType, { netProfit: number; margin: number }> = {
    best: (() => {
      const p = netProfit * 1.25;
      return { netProfit: p, margin: revenue > 0 ? (p / revenue) * 100 : 0 };
    })(),
    expected: { netProfit, margin: profitMargin },
    worst: (() => {
      const p = netProfit * 0.70;
      return { netProfit: p, margin: revenue > 0 ? (p / revenue) * 100 : 0 };
    })(),
  };

  return {
    revenue, grossProfit, netProfit, profitMargin, roi,
    totalCosts, profitPerOrder, monthlyProfit, annualProfit,
    costBreakdown, scenarios,
  };
}
