import { z } from 'zod';

const pct       = (max = 100) => z.number().min(0).max(max);
const pos       = ()           => z.number().min(0);
const posNonZero = ()          => z.number().min(0.01);

// ─── Shopify Profit ───────────────────────────────────────────────────────────
export const shopifyProfitSchema = z.object({
  sellingPrice:    posNonZero(),
  productCost:     pos(),
  shippingCost:    pos(),
  transactionFee:  pct(),
  shopifyPlanFee:  pct(),
  marketingCost:   pos(),
  refundRate:      pct(),
  monthlyAppsCost: pos(),
  packagingCost:   pos(),
  taxRate:         pct(),
  unitsSold:       z.number().int().min(1),
});

// ─── Discount ─────────────────────────────────────────────────────────────────
export const discountSchema = z.object({
  originalPrice:      posNonZero(),
  discountPct:        pct(),
  quantity:           z.number().int().min(1),
  additionalDiscount: pct(),
});

// ─── Profit Margin ────────────────────────────────────────────────────────────
export const profitMarginSchema = z.object({
  revenue:           posNonZero(),
  cogs:              pos(),
  operatingExpenses: pos(),
  otherExpenses:     pos(),
});

// ─── Break-Even ───────────────────────────────────────────────────────────────
export const breakEvenSchema = z.object({
  fixedCosts:          pos(),
  variableCostPerUnit: pos(),
  sellingPrice:        posNonZero(),
  expectedUnitsSold:   pos().optional(),
});

// ─── Amazon FBA ───────────────────────────────────────────────────────────────
export const amazonFBASchema = z.object({
  productPrice:    posNonZero(),
  productCost:     pos(),
  referralFeePct:  pct(),
  fbaFee:          pos(),
  storageFee:      pos(),
  shippingCost:    pos(),
  advertisingCost: pos(),
  returnRate:      pct(),
  unitsSold:       z.number().int().min(1),
});

// ─── GST ──────────────────────────────────────────────────────────────────────
export const gstSchema = z.object({
  amount:      posNonZero(),
  gstRate:     pct(),
  isInclusive: z.boolean().optional(),
});

// ─── VAT ──────────────────────────────────────────────────────────────────────
export const vatSchema = z.object({
  amount:      posNonZero(),
  vatRate:     pct(),
  country:     z.string(),
  isInclusive: z.boolean().optional(),
});

// ─── Pricing ──────────────────────────────────────────────────────────────────
export const pricingSchema = z.object({
  cost:              posNonZero(),
  targetMargin:      pct(99),
  competitorPrice:   pos(),
  demandElasticity:  z.number().min(0),
  overhead:          pos(),
  minMargin:         pct(99),
});

// ─── Inferred types ───────────────────────────────────────────────────────────
export type ShopifyProfitSchema = z.infer<typeof shopifyProfitSchema>;
export type DiscountSchema      = z.infer<typeof discountSchema>;
export type ProfitMarginSchema  = z.infer<typeof profitMarginSchema>;
export type BreakEvenSchema     = z.infer<typeof breakEvenSchema>;
export type AmazonFBASchema     = z.infer<typeof amazonFBASchema>;
export type GSTSchema           = z.infer<typeof gstSchema>;
export type VATSchema           = z.infer<typeof vatSchema>;
export type PricingSchema       = z.infer<typeof pricingSchema>;
