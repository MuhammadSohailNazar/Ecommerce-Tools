export interface VATCountryConfig {
  country: string;
  standardRate: number;
  reducedRate?: number;
  superReducedRate?: number;
}

export const VAT_RATES: Record<string, VATCountryConfig> = {
  GB:     { country: 'United Kingdom', standardRate: 20,  reducedRate: 5 },
  DE:     { country: 'Germany',        standardRate: 19,  reducedRate: 7 },
  FR:     { country: 'France',         standardRate: 20,  reducedRate: 5.5, superReducedRate: 2.1 },
  ES:     { country: 'Spain',          standardRate: 21,  reducedRate: 10, superReducedRate: 4 },
  IT:     { country: 'Italy',          standardRate: 22,  reducedRate: 10, superReducedRate: 4 },
  NL:     { country: 'Netherlands',    standardRate: 21,  reducedRate: 9 },
  BE:     { country: 'Belgium',        standardRate: 21,  reducedRate: 6, superReducedRate: 0 },
  SE:     { country: 'Sweden',         standardRate: 25,  reducedRate: 12 },
  NO:     { country: 'Norway',         standardRate: 25,  reducedRate: 15 },
  CH:     { country: 'Switzerland',    standardRate: 8.1, reducedRate: 2.6 },
  CUSTOM: { country: 'Custom',         standardRate: 20 },
};

export interface VATInputs {
  amount: number;
  vatRate: number;
  country?: string;
  isInclusive?: boolean;
}

export interface VATResult {
  vatAmount: number;
  netAmount: number;
  grossAmount: number;
}

export function calcVAT(inputs: VATInputs): VATResult {
  const { amount, vatRate, isInclusive = false } = inputs;

  if (!isInclusive) {
    const vatAmount = amount * (vatRate / 100);
    return { vatAmount, netAmount: amount, grossAmount: amount + vatAmount };
  } else {
    const netAmount = amount / (1 + vatRate / 100);
    const vatAmount = amount - netAmount;
    return { vatAmount, netAmount, grossAmount: amount };
  }
}
