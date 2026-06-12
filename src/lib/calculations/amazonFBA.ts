import type { AmazonFBAInputs, AmazonFBAResult } from '@/types/calculator';

export function calcAmazonFBA(inputs: AmazonFBAInputs): AmazonFBAResult {
  const {
    productPrice, productCost, referralFeePct, fbaFee,
    storageFee, shippingCost, advertisingCost, returnRate, unitsSold,
  } = inputs;

  const referralFeeAmount  = productPrice * (referralFeePct / 100);
  const totalAmazonFees    = referralFeeAmount + fbaFee + storageFee;
  const totalCostPerUnit   = productCost + shippingCost + advertisingCost + totalAmazonFees;
  const netProfitPerUnit   = productPrice - totalCostPerUnit;

  const returnCost         = netProfitPerUnit * (returnRate / 100) * -1; // returns reduce profit
  const netProfitAdjusted  = netProfitPerUnit * unitsSold + returnCost * unitsSold;

  const revenue            = productPrice * unitsSold;
  const profitMargin       = revenue > 0 ? (netProfitAdjusted / revenue) * 100 : 0;
  const roi                = (productCost + shippingCost) > 0
    ? (netProfitAdjusted / ((productCost + shippingCost) * unitsSold)) * 100
    : 0;

  const monthlyProfit = netProfitAdjusted;
  const annualProfit  = monthlyProfit * 12;

  const totalFeeBreakdown = [
    { name: 'Referral Fee',    value: referralFeeAmount * unitsSold, color: '#ef4444' },
    { name: 'FBA Fee',         value: fbaFee * unitsSold,            color: '#f97316' },
    { name: 'Storage Fee',     value: storageFee * unitsSold,        color: '#eab308' },
    { name: 'Shipping Cost',   value: shippingCost * unitsSold,      color: '#3b82f6' },
    { name: 'Advertising',     value: advertisingCost * unitsSold,   color: '#8b5cf6' },
    { name: 'Product Cost',    value: productCost * unitsSold,       color: '#06b6d4' },
  ].filter(d => d.value > 0);

  const profitWaterfall = [
    { name: 'Revenue',       value: revenue,                                    fill: '#22c55e' },
    { name: 'Product Cost',  value: -(productCost * unitsSold),                 fill: '#ef4444' },
    { name: 'Referral Fee',  value: -(referralFeeAmount * unitsSold),           fill: '#f97316' },
    { name: 'FBA Fee',       value: -(fbaFee * unitsSold),                      fill: '#eab308' },
    { name: 'Shipping',      value: -(shippingCost * unitsSold),                fill: '#3b82f6' },
    { name: 'Advertising',   value: -(advertisingCost * unitsSold),             fill: '#8b5cf6' },
    { name: 'Net Profit',    value: Math.max(netProfitAdjusted, 0),             fill: '#22c55e' },
  ];

  return {
    netProfit: netProfitAdjusted,
    profitMargin,
    revenue,
    totalAmazonFees: totalAmazonFees * unitsSold,
    roi,
    monthlyProfit,
    annualProfit,
    referralFeeAmount: referralFeeAmount * unitsSold,
    totalFeeBreakdown,
    profitWaterfall,
  };
}
