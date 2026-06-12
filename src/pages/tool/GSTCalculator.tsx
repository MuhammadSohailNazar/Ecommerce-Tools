import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalculatorLayout } from '@/components/calculators/CalculatorLayout';
import { ResultCard } from '@/components/calculators/ResultCard';
import { ExportButtons } from '@/components/calculators/ExportButtons';
import { RelatedCalculators } from '@/components/calculators/RelatedCalculators';
import { FAQSection, type FAQ } from '@/components/calculators/FAQSection';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useCalculatorStore } from '@/store/calculatorStore';
import { calcGST } from '@/lib/calculations';
import { formatCurrency, formatPct } from '@/lib/currency';
import { setPageSEO, injectJsonLd, buildBreadcrumbJsonLd, buildFAQJsonLd, buildCalculatorJsonLd } from '@/lib/seo';
import { gstSchema, type GSTSchema } from '@/lib/validation/schemas';
import { track } from '@/lib/analytics';

const GST_SLABS = [5, 12, 18, 28] as const;

const DEFAULTS: GSTSchema = {
  amount: 1000, gstRate: 18, isInclusive: false,
};

const FAQS: FAQ[] = [
  { q: 'What is GST in India?', a: 'GST (Goods and Services Tax) is a comprehensive indirect tax levied on the supply of goods and services across India. It replaced multiple taxes like excise duty, service tax, and VAT. GST has 5 slabs: 0%, 5%, 12%, 18%, and 28%.' },
  { q: 'What is the difference between CGST and SGST?', a: 'CGST (Central GST) goes to the central government and SGST (State GST) goes to the state government. For intra-state transactions, both are charged equally, each at half the total GST rate. IGST applies to inter-state transactions.' },
  { q: 'How do I calculate GST on a price?', a: 'For exclusive (GST not included): GST Amount = Price × (GST Rate ÷ 100). Total = Price + GST Amount. For inclusive (GST already in price): GST Amount = Price × GST Rate ÷ (100 + GST Rate). Original Price = Price − GST Amount.' },
  { q: 'What GST rate applies to ecommerce?', a: 'Ecommerce operators must collect TCS (Tax Collected at Source) at 1% on net taxable sales. The product GST rate depends on the category — most electronics are 18%, clothing under ₹1,000 is 5%, clothing above ₹1,000 is 12%.' },
  { q: 'What is the HSN code and how does it relate to GST?', a: 'HSN (Harmonized System of Nomenclature) codes classify goods for GST purposes. Each HSN code maps to a GST slab. Businesses with turnover above ₹1.5 crore must mention HSN codes on invoices.' },
];

export default function GSTCalculator() {
  useCalculatorStore();
  const [isInclusive, setIsInclusive] = useState(false);
  const fmt = (v: number) => formatCurrency(v, 'INR');

  const { register, watch, setValue, formState: { errors } } = useForm<GSTSchema>({
    resolver: zodResolver(gstSchema),
    defaultValues: DEFAULTS,
    mode: 'onChange',
  });

  const values = watch();
  const result = useMemo(() => {
    try { return calcGST({ amount: values.amount, gstRate: values.gstRate, isInclusive }); } catch { return null; }
  }, [values, isInclusive]);

  useEffect(() => {
    setPageSEO({
      title: 'GST Calculator India — Calculate CGST, SGST & IGST Online (Free)',
      description: 'Free GST calculator for India. Calculate GST amount, CGST, SGST, IGST for all tax slabs (5%, 12%, 18%, 28%). Supports inclusive and exclusive GST calculation.',
      canonical: '/tool/gst-calculator',
    });
    injectJsonLd(buildBreadcrumbJsonLd([
      { name: 'Home', url: '/' }, { name: 'Ecommerce Tools', url: '/tools/ecommerce-tools' },
      { name: 'GST Calculator', url: '/tool/gst-calculator' },
    ]), 'breadcrumb-jsonld');
    injectJsonLd(buildFAQJsonLd(FAQS.map(f => ({ q: f.q, a: f.a }))), 'faq-jsonld');
    injectJsonLd(buildCalculatorJsonLd('GST Calculator India', '/tool/gst-calculator',
      'Calculate GST amount, CGST, SGST and IGST for Indian GST slabs.'), 'app-jsonld');
    track('calculator_open', { tool: 'gst' });
  }, []);

  const exportData = result ? {
    title: 'GST Calculator India', timestamp: new Date().toLocaleString(),
    inputs: [
      { label: 'Amount',      value: fmt(values.amount) },
      { label: 'GST Rate',    value: formatPct(values.gstRate) },
      { label: 'Type',        value: isInclusive ? 'GST Inclusive' : 'GST Exclusive' },
    ],
    outputs: [
      { label: 'GST Amount',  value: fmt(result.gstAmount), highlight: true },
      { label: 'Total Price', value: fmt(result.totalPrice), highlight: true },
      { label: 'CGST',        value: fmt(result.cgst) },
      { label: 'SGST',        value: fmt(result.sgst) },
      { label: 'IGST',        value: fmt(result.igst) },
      { label: 'Pre-GST Amount', value: fmt(result.originalAmount) },
    ],
    formula: isInclusive
      ? 'GST = Amount × Rate / (100 + Rate)'
      : 'GST = Amount × Rate / 100',
  } : { title: 'GST Calculator India', inputs: [], outputs: [], timestamp: '' };

  return (
    <CalculatorLayout
      breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Ecommerce Tools', to: '/tools/ecommerce-tools' }, { label: 'GST Calculator' }]}
      icon="🇮🇳" title="GST Calculator India"
      subtitle="Calculate GST for all Indian tax slabs. Get CGST, SGST, and IGST breakdowns for both inclusive and exclusive amounts."
      badge="Free"
    >
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_420px] gap-8 items-start">
        <Card className="p-6">
          <h2 className="font-bold text-white text-lg mb-6">GST Details</h2>

          {/* Inclusive / Exclusive Toggle */}
          <div className="flex gap-2 mb-6">
            {(['GST Exclusive', 'GST Inclusive'] as const).map((label, idx) => (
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
            <Input label={isInclusive ? 'GST Inclusive Amount (₹)' : 'Amount (Before GST) (₹)'} type="number" step="0.01" min="0"
              prefix="₹" error={errors.amount?.message} {...register('amount', { valueAsNumber: true })} />
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-2">GST Rate</label>
              <div className="flex gap-2 flex-wrap">
                {GST_SLABS.map(rate => (
                  <button key={rate} onClick={() => setValue('gstRate', rate)}
                    className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${
                      values.gstRate === rate
                        ? 'bg-brand-600 border-brand-500 text-white'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500'
                    }`}>
                    {rate}%
                  </button>
                ))}
              </div>
              <input type="number" className="mt-2 w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500"
                placeholder="Custom %" {...register('gstRate', { valueAsNumber: true })} />
            </div>
          </div>
          {result && <div className="mt-6 pt-6 border-t border-slate-700"><ExportButtons data={exportData} toolName="gst" /></div>}
        </Card>

        {result ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label="GST Amount"  value={fmt(result.gstAmount)}   highlight />
              <ResultCard label="Total Price" value={fmt(result.totalPrice)}  highlight />
              <ResultCard label="Pre-GST"     value={fmt(result.originalAmount)} />
              <ResultCard label="Rate"        value={formatPct(values.gstRate)} />
            </div>

            <Card className="p-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-4">Tax Split</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Badge variant="info" size="sm">CGST</Badge>
                    <span className="text-slate-400 text-xs">{formatPct(values.gstRate / 2)} — Central</span>
                  </div>
                  <span className="font-bold text-white">{fmt(result.cgst)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Badge variant="success" size="sm">SGST</Badge>
                    <span className="text-slate-400 text-xs">{formatPct(values.gstRate / 2)} — State</span>
                  </div>
                  <span className="font-bold text-white">{fmt(result.sgst)}</span>
                </div>
                <div className="pt-2 border-t border-slate-700">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Badge variant="warning" size="sm">IGST</Badge>
                      <span className="text-slate-400 text-xs">{formatPct(values.gstRate)} — Inter-state</span>
                    </div>
                    <span className="font-bold text-white">{fmt(result.igst)}</span>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Invoice Breakdown</h3>
              <div className="space-y-1 text-sm">
                {[
                  ['Base Price', fmt(result.originalAmount), 'text-white'],
                  ['CGST', `+ ${fmt(result.cgst)}`, 'text-slate-400'],
                  ['SGST', `+ ${fmt(result.sgst)}`, 'text-slate-400'],
                  ['Total', fmt(result.totalPrice), 'text-brand-300 font-bold'],
                ].map(([l, v, cls]) => (
                  <div key={l} className="flex justify-between">
                    <span className="text-slate-500">{l}</span>
                    <span className={cls}>{v}</span>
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
          <h2 className="text-2xl font-bold text-white mb-4">GST Slabs in India</h2>
          <div className="space-y-2">
            {[
              ['0%',  'Essential items — food grains, milk, eggs, fresh vegetables'],
              ['5%',  'Basic necessities — packaged food, footwear under ₹1,000, coal'],
              ['12%', 'Standard goods — clothing above ₹1,000, processed food, mobile phones'],
              ['18%', 'Most services and goods — electronics, restaurants, IT services'],
              ['28%', 'Luxury items — cars, tobacco, AC, large appliances'],
            ].map(([rate, items]) => (
              <div key={rate} className="flex gap-3 bg-slate-800 border border-slate-700 rounded-xl p-3">
                <span className="font-black text-brand-300 w-10 shrink-0">{rate}</span>
                <span className="text-slate-400 text-sm">{items}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">GST Formulas</h2>
          <div className="space-y-4">
            <div className="formula-block">
              <p className="gradient-text font-bold mb-1">Exclusive (add GST to price)</p>
              <p className="text-slate-400">GST = Amount × Rate ÷ 100</p>
              <p className="text-slate-400">Total = Amount + GST</p>
            </div>
            <div className="formula-block">
              <p className="gradient-text font-bold mb-1">Inclusive (extract GST from price)</p>
              <p className="text-slate-400">GST = Price × Rate ÷ (100 + Rate)</p>
              <p className="text-slate-400">Base = Price − GST</p>
            </div>
          </div>
        </div>
      </section>

      <FAQSection faqs={FAQS} />
      <RelatedCalculators exclude="/tool/gst-calculator" />
    </CalculatorLayout>
  );
}
