import { useEffect } from 'react';

interface SeoOptions { title: string; description?: string; image?: string; noIndex?: boolean; }

const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
  let tag = document.head.querySelector<HTMLMetaElement>(selector);
  if (!tag) { tag = document.createElement('meta'); tag.setAttribute(attr, key); document.head.appendChild(tag); }
  tag.setAttribute('content', content);
};

export const useSeo = ({ title, description, image, noIndex }: SeoOptions): void => {
  useEffect(() => {
    const full = title.includes('ÉLAN') ? title : `${title} | ÉLAN STUDIO`;
    document.title = full;
    setMeta('meta[property="og:title"]', 'property', 'og:title', full);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', full);
    if (description) {
      setMeta('meta[name="description"]', 'name', 'description', description);
      setMeta('meta[property="og:description"]', 'property', 'og:description', description);
      setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    }
    if (image) {
      setMeta('meta[property="og:image"]', 'property', 'og:image', image);
      setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', image);
    }
    setMeta('meta[name="robots"]', 'name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = `${window.location.origin}${window.location.pathname}`;
  }, [title, description, image, noIndex]);
};
