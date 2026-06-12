export interface DiscountInputs {
  originalPrice: number;
  discountPct: number;
  quantity: number;
  additionalDiscount: number;
}

export interface DiscountResult {
  discountAmount: number;
  finalPrice: number;
  effectiveDiscountPct: number;
  totalSavings: number;
  totalPrice: number;
}

export function calcDiscount(inputs: DiscountInputs): DiscountResult {
  const { originalPrice, discountPct, quantity, additionalDiscount } = inputs;

  const afterFirst      = originalPrice * (1 - discountPct / 100);
  const afterSecond     = additionalDiscount > 0 ? afterFirst * (1 - additionalDiscount / 100) : afterFirst;
  const finalPrice      = afterSecond;
  const discountAmount  = originalPrice - finalPrice;

  const effectiveDiscountPct = originalPrice > 0 ? (discountAmount / originalPrice) * 100 : 0;
  const totalSavings = discountAmount * quantity;
  const totalPrice   = finalPrice * quantity;

  return { discountAmount, finalPrice, effectiveDiscountPct, totalSavings, totalPrice };
}
