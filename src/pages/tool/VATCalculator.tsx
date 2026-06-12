import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalculatorLayout } from '@/components/calculators/CalculatorLayout';
import { ResultCard } from '@/components/calculators/ResultCard';
import { ExportButtons } from '@/components/calculators/ExportButtons';
import { RelatedCalculators } from '@/components/calculators/RelatedCalculators';
import { FAQSection, type FAQ } from '@/components/calculators/FAQSection';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Card } from '@/components/ui/Card';
import { useCalculatorStore } from '@/store/calculatorStore';
import { calcVAT, VAT_RATES } from '@/lib/calculations';
import { formatCurrency, formatPct } from '@/lib/currency';
import { setPageSEO, injectJsonLd, buildBreadcrumbJsonLd, buildFAQJsonLd, buildCalculatorJsonLd } from '@/lib/seo';
import { vatSchema, type VATSchema } from '@/lib/validation/schemas';
import { track } from '@/lib/analytics';

const FAQS: FAQ[] = [
  { q: 'What is VAT?', a: 'VAT (Value Added Tax) is a consumption tax placed on goods and services at each stage of production or distribution. The final consumer bears the cost. VAT rates vary by country and product type.' },
  { q: 'What countries have VAT?', a: 'Over 170 countries use VAT. In Europe, EU countries have VAT ranging from 17% (Luxembourg) to 27% (Hungary). The UK has a standard 20% rate. The US does not have a federal VAT but uses state sales tax instead.' },
  { q: 'How is VAT different from sales tax?', a: 'Sales tax is collected only at the point of final sale to the consumer. VAT is collected at every stage of the supply chain, but businesses reclaim VAT paid on inputs. The end result for the consumer is similar, but VAT is harder to evade.' },
  { q: 'How do I add VAT to a price?', a: 'Price with VAT = Net Price × (1 + VAT Rate/100). For example, £100 + 20% VAT = £120. To remove VAT from a VAT-inclusive price: Net = Gross ÷ (1 + VAT Rate/100).' },
  { q: 'What is VAT registration threshold?', a: 'In the UK, you must register for VAT if your taxable turnover exceeds £90,000 (2024). EU countries have varying thresholds, typically €10,000–€85,000. Once registered, you charge VAT and can reclaim VAT on business purchases.' },
];

const COUNTRY_OPTIONS = Object.entries(VAT_RATES).map(([code, cfg]) => ({
  value: code,
  label: `${cfg.country} — ${cfg.standardRate}%`,
}));

const DEFAULTS: VATSchema = {
  amount: 1000, vatRate: 20, country: 'GB', isInclusive: false,
};

export default function VATCalculator() {
  const { currency } = useCalculatorStore();
  const [isInclusive, setIsInclusive] = useState(false);
  const fmt = (v: number) => formatCurrency(v, currency);

  const { register, watch, setValue, formState: { errors } } = useForm<VATSchema>({
    resolver: zodResolver(vatSchema),
    defaultValues: DEFAULTS,
    mode: 'onChange',
  });

  const values = watch();

  const selectedCountry = VAT_RATES[values.country as keyof typeof VAT_RATES];

  const result = useMemo(() => {
    try { return calcVAT({ amount: values.amount, vatRate: values.vatRate, country: values.country, isInclusive }); } catch { return null; }
  }, [values, isInclusive]);

  useEffect(() => {
    setPageSEO({
      title: 'VAT Calculator — Calculate VAT for UK, EU & More (Free)',
      description: 'Free VAT calculator for UK, Germany, France, Spain, Italy and 10+ countries. Calculate VAT inclusive and exclusive amounts, VAT rates by country.',
      canonical: '/tool/vat-calculator',
    });
    injectJsonLd(buildBreadcrumbJsonLd([
      { name: 'Home', url: '/' }, { name: 'Ecommerce Tools', url: '/tools/ecommerce-tools' },
      { name: 'VAT Calculator', url: '/tool/vat-calculator' },
    ]), 'breadcrumb-jsonld');
    injectJsonLd(buildFAQJsonLd(FAQS.map(f => ({ q: f.q, a: f.a }))), 'faq-jsonld');
    injectJsonLd(buildCalculatorJsonLd('VAT Calculator', '/tool/vat-calculator',
      'Calculate VAT amounts for UK, EU and global countries with inclusive and exclusive modes.'), 'app-jsonld');
    track('calculator_open', { tool: 'vat' });
  }, []);

  const exportData = result ? {
    title: 'VAT Calculator', timestamp: new Date().toLocaleString(),
    inputs: [
      { label: 'Country',    value: selectedCountry?.country ?? values.country },
      { label: 'Amount',     value: fmt(values.amount) },
      { label: 'VAT Rate',   value: formatPct(values.vatRate) },
      { label: 'Type',       value: isInclusive ? 'VAT Inclusive' : 'VAT Exclusive' },
    ],
    outputs: [
      { label: 'VAT Amount',   value: fmt(result.vatAmount), highlight: true },
      { label: 'Total (Gross)', value: fmt(result.grossAmount), highlight: true },
      { label: 'Net Amount',   value: fmt(result.netAmount) },
    ],
    formula: isInclusive
      ? 'VAT = Gross × Rate / (100 + Rate)'
      : 'VAT = Net × Rate / 100',
  } : { title: 'VAT Calculator', inputs: [], outputs: [], timestamp: '' };

  return (
    <CalculatorLayout
      breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Ecommerce Tools', to: '/tools/ecommerce-tools' }, { label: 'VAT Calculator' }]}
      icon="🇪🇺" title="VAT Calculator"
      subtitle="Calculate VAT amounts for UK, EU and international countries. Supports inclusive and exclusive VAT with pre-loaded country rates."
      badge="Free"
    >
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_420px] gap-8 items-start">
        <Card className="p-6">
          <h2 className="font-bold text-white text-lg mb-6">VAT Details</h2>

          <div className="flex gap-2 mb-6">
            {(['VAT Exclusive', 'VAT Inclusive'] as const).map((label, idx) => (
              <button key={label} onClick={() => setIsInclusive(idx === 1)}
                className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all border ${
                  isInclusive === (idx === 1)
                    ? 'bg-brand-600 border-brand-500 text-white'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500'
                }`}>
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Country"
              options={COUNTRY_OPTIONS}
              value={values.country}
              onChange={(e) => {
                const val = e.target.value;
                setValue('country', val);
                const rate = VAT_RATES[val];
                if (rate) setValue('vatRate', rate.standardRate);
              }}
            />
            <Input label="VAT Rate" type="number" step="0.1" min="0" max="100" suffix="%"
              hint="Auto-set from country, or enter custom"
              error={errors.vatRate?.message} {...register('vatRate', { valueAsNumber: true })} />
            <div className="sm:col-span-2">
              <Input label={isInclusive ? 'VAT Inclusive Amount' : 'Net Amount (excl. VAT)'}
                type="number" step="0.01" min="0" prefix="$"
                error={errors.amount?.message} {...register('amount', { valueAsNumber: true })} />
            </div>
          </div>

          {selectedCountry && (
            <div className="mt-4 p-3 bg-slate-800 border border-slate-700 rounded-xl text-sm">
              <p className="text-slate-400">
                <span className="font-semibold text-white">{selectedCountry.country}</span> — Standard: <span className="text-brand-300">{selectedCountry.standardRate}%</span>
                {selectedCountry.reducedRate && <> · Reduced: <span className="text-brand-300">{selectedCountry.reducedRate}%</span></>}
                {selectedCountry.superReducedRate && <> · Super-reduced: <span className="text-brand-300">{selectedCountry.superReducedRate}%</span></>}
              </p>
            </div>
          )}

          {result && <div className="mt-6 pt-6 border-t border-slate-700"><ExportButtons data={exportData} toolName="vat" /></div>}
        </Card>

        {result ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label="VAT Amount"  value={fmt(result.vatAmount)}   highlight />
              <ResultCard label="Gross Total" value={fmt(result.grossAmount)} highlight />
              <ResultCard label="Net Amount"  value={fmt(result.netAmount)} />
              <ResultCard label="VAT Rate"    value={formatPct(values.vatRate)} />
            </div>
            <Card className="p-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Invoice Lines</h3>
              <div className="space-y-2 text-sm">
                {[
                  ['Net Price',   fmt(result.netAmount),   'text-white'],
                  ['VAT Amount',  `+ ${fmt(result.vatAmount)}`,  'text-accent-400'],
                  ['Gross Total', fmt(result.grossAmount), 'text-brand-300 font-black'],
                ].map(([l, v, cls]) => (
                  <div key={l} className="flex justify-between border-b border-slate-700/40 pb-1">
                    <span className="text-slate-500">{l}</span>
                    <span className={cls}>{v}</span>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">EU VAT Rates Reference</h3>
              <div className="space-y-1">
                {Object.entries(VAT_RATES).slice(0, 6).map(([code, cfg]) => (
                  <div key={code} className="flex justify-between text-sm">
                    <span className="text-slate-400">{cfg.country}</span>
                    <span className={`font-bold ${values.country === code ? 'text-brand-300' : 'text-white'}`}>{cfg.standardRate}%</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        ) : (
          <Card className="p-6 flex items-center justify-center min-h-[200px]">
            <p className="text-slate-500 text-sm">Fill in the form to see results</p>
          </Card>
        )}
      </div>

      <section className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">VAT Formulas</h2>
          <div className="space-y-4">
            <div className="formula-block">
              <p className="gradient-text font-bold mb-1">Add VAT to price (exclusive)</p>
              <p className="text-slate-400">VAT = Net × Rate ÷ 100</p>
              <p className="text-slate-400">Gross = Net + VAT</p>
            </div>
            <div className="formula-block">
              <p className="gradient-text font-bold mb-1">Remove VAT from price (inclusive)</p>
              <p className="text-slate-400">VAT = Gross × Rate ÷ (100 + Rate)</p>
              <p className="text-slate-400">Net = Gross ÷ (1 + Rate/100)</p>
            </div>
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">EU VAT for Ecommerce</h2>
          <p className="text-slate-400 text-sm leading-relaxed">Since July 2021, EU ecommerce businesses must charge VAT based on the buyer's country once they exceed €10,000 in EU cross-border sales. The OSS (One Stop Shop) scheme simplifies VAT filing across all EU countries through a single registration.</p>
          <p className="text-slate-400 text-sm leading-relaxed mt-3">UK businesses post-Brexit must register for UK VAT separately from EU VAT. UK VAT threshold is £90,000 annual turnover.</p>
        </div>
      </section>

      <FAQSection faqs={FAQS} />
      <RelatedCalculators exclude="/tool/vat-calculator" />
    </CalculatorLayout>
  );
}
