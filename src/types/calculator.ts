// ─── Shared Calculator Types ─────────────────────────────────────────────────

export type Currency =
  | 'USD' | 'EUR' | 'GBP' | 'INR' | 'AUD' | 'CAD' | 'SGD' | 'AED' | 'SAR' | 'PKR'
  | 'BHD' | 'KWD' | 'QAR' | 'OMR' | 'JPY' | 'CNY' | 'CHF' | 'MYR' | 'BRL' | 'MXN';

export interface CurrencyConfig {
  code: Currency;
  symbol: string;
  name: string;
  locale: string;
  decimals: number;
}

export type ScenarioType = 'best' | 'expected' | 'worst';

export interface Scenario {
  type: ScenarioType;
  label: string;
  multiplier: number;
  color: string;
}

export interface ChartDataPoint {
  name: string;
  value: number;
  color?: string;
}

export interface CalculationHistoryEntry {
  id: string;
  tool: string;
  label: string;
  inputs: Record<string, unknown>;
  outputs: Record<string, unknown>;
  timestamp: number;
  currency: Currency;
}

export interface ExportData {
  title: string;
  subtitle?: string;
  inputs: Array<{ label: string; value: string }>;
  outputs: Array<{ label: string; value: string; highlight?: boolean }>;
  formula?: string;
  timestamp: string;
}

// ─── Shopify Profit ───────────────────────────────────────────────────────────

export interface ShopifyProfitInputs {
  sellingPrice: number;
  productCost: number;
  shippingCost: number;
  transactionFee: number;       // %
  shopifyPlanFee: number;       // % of revenue (payment processing)
  marketingCost: number;
  refundRate: number;           // %
  monthlyAppsCost: number;
  packagingCost: number;
  taxRate: number;              // %
  unitsSold: number;
}

export interface ShopifyProfitResult {
  revenue: number;
  grossProfit: number;
  netProfit: number;
  profitMargin: number;
  roi: number;
  totalCosts: number;
  profitPerOrder: number;
  monthlyProfit: number;
  annualProfit: number;
  costBreakdown: ChartDataPoint[];
  scenarios: Record<ScenarioType, { netProfit: number; margin: number }>;
}

// ─── Discount ─────────────────────────────────────────────────────────────────

export interface DiscountInputs {
  originalPrice: number;
  discountPct: number;
  additionalDiscountPct: number;
  taxPct: number;
}

export interface DiscountResult {
  discountAmount: number;
  finalPrice: number;
  savings: number;
  totalReductionPct: number;
  taxAmount: number;
  totalWithTax: number;
  stackedPrice: number;
}

// ─── Profit Margin ────────────────────────────────────────────────────────────

export interface ProfitMarginInputs {
  revenue: number;
  cost: number;
}

export interface ProfitMarginResult {
  grossMarginPct: number;
  netMarginPct: number;
  markupPct: number;
  profitAmount: number;
  costRatio: number;
  priceForTargetMargin: (targetMargin: number) => number;
  revenueForTargetProfit: (targetProfit: number) => number;
}

// ─── Break-Even ───────────────────────────────────────────────────────────────

export interface BreakEvenInputs {
  fixedCosts: number;
  variableCostPerUnit: number;
  sellingPrice: number;
  expectedUnitsSold?: number;
}

export interface BreakEvenResult {
  breakEvenUnits: number;
  breakEvenRevenue: number;
  contributionMargin: number;
  contributionMarginRatio: number;
  profitAtExpected: number;
  marginOfSafety: number;
  chartData: Array<{ units: number; revenue: number; totalCost: number }>;
}

// ─── Amazon FBA ───────────────────────────────────────────────────────────────

export interface AmazonFBAInputs {
  productPrice: number;
  productCost: number;
  referralFeePct: number;
  fbaFee: number;
  storageFee: number;
  shippingCost: number;
  advertisingCost: number;
  returnRate: number;           // %
  unitsSold: number;
}

export interface AmazonFBAResult {
  netProfit: number;
  profitMargin: number;
  revenue: number;
  totalAmazonFees: number;
  roi: number;
  monthlyProfit: number;
  annualProfit: number;
  referralFeeAmount: number;
  totalFeeBreakdown: ChartDataPoint[];
  profitWaterfall: Array<{ name: string; value: number; fill: string }>;
}

// ─── GST ──────────────────────────────────────────────────────────────────────

export type GSTCountry = 'IN' | 'AU' | 'NZ' | 'SG';
export type TaxMode = 'exclusive' | 'inclusive';

export interface GSTInputs {
  amount: number;
  gstPct: number;
  mode: TaxMode;
  country: GSTCountry;
}

export interface GSTResult {
  gstAmount: number;
  originalAmount: number;
  finalAmount: number;
  cgst?: number;
  sgst?: number;
  igst?: number;
}

// ─── VAT ──────────────────────────────────────────────────────────────────────

export type VATCountry = 'GB' | 'DE' | 'FR' | 'ES' | 'IT' | 'NL' | 'BE' | 'SE' | 'NO' | 'CH' | 'CUSTOM';

export interface VATInputs {
  amount: number;
  vatPct: number;
  mode: TaxMode;
  country: VATCountry;
}

export interface VATResult {
  vatAmount: number;
  netAmount: number;
  grossAmount: number;
}

// ─── Pricing ──────────────────────────────────────────────────────────────────

export type PricingStrategy = 'cost-plus' | 'value-based' | 'competitive';

export interface PricingInputs {
  cost: number;
  desiredMargin: number;        // %
  targetProfit: number;
  competitorPrice: number;
  advertisingCost: number;
  overheadPct: number;          // %
}

export interface PricingResult {
  costPlusPrice: number;
  targetMarginPrice: number;
  targetProfitPrice: number;
  recommendedPrice: number;
  competitivePosition: 'below' | 'at' | 'above';
  competitiveDiffPct: number;
  profitAtRecommended: number;
  marginAtRecommended: number;
  priceScenarios: Array<{ price: number; margin: number; profit: number; label: string }>;
}
