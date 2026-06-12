const SITE = import.meta.env.VITE_SITE_URL ?? 'https://ecommerce-tools.com';

export interface PageSEO {
  title: string;
  description: string;
  canonical: string;
  ogImage?: string;
}

export function setPageSEO({ title, description, canonical, ogImage }: PageSEO) {
  document.title = title;

  const setMeta = (name: string, content: string, attr = 'name') => {
    let el = document.querySelector(`meta[${attr}="${name}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, name);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  setMeta('description', description);
  setMeta('og:title',       title,       'property');
  setMeta('og:description', description, 'property');
  setMeta('og:url',         `${SITE}${canonical}`, 'property');
  setMeta('og:type',        'website',   'property');
  setMeta('twitter:card',   'summary_large_image');
  setMeta('twitter:title',  title);
  setMeta('twitter:description', description);

  if (ogImage) {
    setMeta('og:image', ogImage, 'property');
    setMeta('twitter:image', ogImage);
  }

  // Canonical
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = `${SITE}${canonical}`;
}

export function injectJsonLd(data: Record<string, unknown>, id: string) {
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id   = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; url: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${SITE}${item.url}`,
    })),
  };
}

export function buildFAQJsonLd(faqs: Array<{ q: string; a: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}

export function buildCalculatorJsonLd(name: string, url: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name,
    description,
    url: `${SITE}${url}`,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Any',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    creator: { '@type': 'Organization', name: 'Ecommerce Tools', url: SITE },
  };
}
