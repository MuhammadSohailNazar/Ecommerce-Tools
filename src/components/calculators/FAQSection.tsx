import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/components/ui/cn';

export interface FAQ {
  q: string;
  a: string;
}

interface FAQSectionProps {
  faqs: FAQ[];
  title?: string;
}

export function FAQSection({ faqs, title = 'Frequently Asked Questions' }: FAQSectionProps) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="mt-16 pt-8 border-t border-slate-700/60">
      <h2 className="text-2xl font-bold text-white mb-8">{title}</h2>
      <div className="space-y-3">
        {faqs.map((faq, i) => (
          <div key={i} className="rounded-2xl border border-slate-700/60 overflow-hidden">
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left
                hover:bg-slate-800/40 transition-colors"
              aria-expanded={open === i}
            >
              <span className="font-semibold text-white text-sm">{faq.q}</span>
              <ChevronDown className={cn('w-4 h-4 text-slate-400 shrink-0 transition-transform', open === i && 'rotate-180')} />
            </button>
            {open === i && (
              <div className="px-5 pb-4 border-t border-slate-700/40 pt-3 animate-fade-in">
                <p className="text-sm text-slate-400 leading-relaxed">{faq.a}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
