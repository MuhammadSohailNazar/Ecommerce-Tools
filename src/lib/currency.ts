import type { Currency, CurrencyConfig } from '@/types/calculator';

export const CURRENCIES: Record<Currency, CurrencyConfig> = {
  // Global majors
  USD: { code: 'USD', symbol: '$',   name: 'US Dollar',         locale: 'en-US', decimals: 2 },
  EUR: { code: 'EUR', symbol: '€',   name: 'Euro',              locale: 'de-DE', decimals: 2 },
  GBP: { code: 'GBP', symbol: '£',   name: 'British Pound',     locale: 'en-GB', decimals: 2 },
  JPY: { code: 'JPY', symbol: '¥',   name: 'Japanese Yen',      locale: 'ja-JP', decimals: 0 },
  CHF: { code: 'CHF', symbol: 'Fr',  name: 'Swiss Franc',       locale: 'de-CH', decimals: 2 },
  CNY: { code: 'CNY', symbol: '¥',   name: 'Chinese Yuan',      locale: 'zh-CN', decimals: 2 },
  // Commonwealth / Pacific
  AUD: { code: 'AUD', symbol: 'A$',  name: 'Australian Dollar', locale: 'en-AU', decimals: 2 },
  CAD: { code: 'CAD', symbol: 'C$',  name: 'Canadian Dollar',   locale: 'en-CA', decimals: 2 },
  // Asia
  INR: { code: 'INR', symbol: '₹',   name: 'Indian Rupee',      locale: 'en-IN', decimals: 0 },
  SGD: { code: 'SGD', symbol: 'S$',  name: 'Singapore Dollar',  locale: 'en-SG', decimals: 2 },
  MYR: { code: 'MYR', symbol: 'RM',  name: 'Malaysian Ringgit', locale: 'ms-MY', decimals: 2 },
  // Gulf
  AED: { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham',        locale: 'ar-AE', decimals: 2 },
  SAR: { code: 'SAR', symbol: '﷼',   name: 'Saudi Riyal',       locale: 'ar-SA', decimals: 2 },
  BHD: { code: 'BHD', symbol: 'BD',  name: 'Bahraini Dinar',    locale: 'ar-BH', decimals: 3 },
  KWD: { code: 'KWD', symbol: 'KD',  name: 'Kuwaiti Dinar',     locale: 'ar-KW', decimals: 3 },
  QAR: { code: 'QAR', symbol: 'QR',  name: 'Qatari Riyal',      locale: 'ar-QA', decimals: 2 },
  OMR: { code: 'OMR', symbol: 'OMR', name: 'Omani Rial',        locale: 'ar-OM', decimals: 3 },
  // South Asia
  PKR: { code: 'PKR', symbol: '₨',   name: 'Pakistani Rupee',   locale: 'ur-PK', decimals: 0 },
  // Americas
  BRL: { code: 'BRL', symbol: 'R$',  name: 'Brazilian Real',    locale: 'pt-BR', decimals: 2 },
  MXN: { code: 'MXN', symbol: 'MX$', name: 'Mexican Peso',      locale: 'es-MX', decimals: 2 },
};

// Static exchange rates vs USD (update via API in production)
export const EXCHANGE_RATES: Record<Currency, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 157.5,
  CHF: 0.90,
  CNY: 7.25,
  AUD: 1.53,
  CAD: 1.36,
  INR: 83.5,
  SGD: 1.34,
  MYR: 4.72,
  AED: 3.67,
  SAR: 3.75,
  BHD: 0.376,
  KWD: 0.308,
  QAR: 3.64,
  OMR: 0.385,
  PKR: 278,
  BRL: 5.05,
  MXN: 17.15,
};

export function formatCurrency(value: number, currency: Currency): string {
  const config = CURRENCIES[currency];
  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.code,
    minimumFractionDigits: config.decimals,
    maximumFractionDigits: config.decimals,
  }).format(value);
}

export function convertCurrency(amount: number, from: Currency, to: Currency): number {
  const inUSD = amount / EXCHANGE_RATES[from];
  return inUSD * EXCHANGE_RATES[to];
}

export function formatPct(value: number, decimals = 2): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}
