import { useEffect } from 'react';

const SITE = 'DealDost';

function setMeta(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

// Sets page title, meta description, Open Graph tags and optional JSON-LD structured data
export default function useSEO({ title, description, image, jsonLd } = {}) {
  useEffect(() => {
    const full = title ? `${title} | ${SITE}` : `${SITE} — Best Daraz Deals in Pakistan`;
    document.title = full;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', full);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:image', image);

    let script;
    if (jsonLd) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.text = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }
    return () => { if (script) script.remove(); };
  }, [title, description, image, JSON.stringify(jsonLd || null)]);
}
