export interface GSTInputs {
  amount: number;
  gstRate: number;
  isInclusive?: boolean;
}

export interface GSTResult {
  gstAmount: number;
  originalAmount: number;
  totalPrice: number;
  cgst: number;
  sgst: number;
  igst: number;
}

export function calcGST(inputs: GSTInputs): GSTResult {
  const { amount, gstRate, isInclusive = false } = inputs;

  let originalAmount: number;
  let gstAmount: number;
  let totalPrice: number;

  if (!isInclusive) {
    originalAmount = amount;
    gstAmount      = amount * (gstRate / 100);
    totalPrice     = amount + gstAmount;
  } else {
    totalPrice     = amount;
    originalAmount = amount / (1 + gstRate / 100);
    gstAmount      = totalPrice - originalAmount;
  }

  const cgst = gstAmount / 2;
  const sgst = gstAmount / 2;
  const igst = gstAmount;

  return { gstAmount, originalAmount, totalPrice, cgst, sgst, igst };
}
