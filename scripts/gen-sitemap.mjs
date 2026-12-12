import { readFileSync, writeFileSync } from 'node:fs';

const SITE = process.env.SITE_URL ?? 'https://elan-studio-india.netlify.app';
const catalog = readFileSync(new URL('../src/data/catalog.ts', import.meta.url), 'utf8');

/**
 * catalog.ts holds several arrays whose records all carry a `slug` field, so a
 * file-wide search for `slug:` mixes categories in with products. Narrow the
 * search to one exported declaration at a time: from `export const NAME` up to
 * the next `export const` (or the end of the file).
 */
const block = (name) => {
  const start = catalog.indexOf(`export const ${name}`);
  if (start === -1) throw new Error(`gen-sitemap: ${name} not found in catalog.ts`);
  const after = catalog.indexOf('\nexport const ', start + 1);
  return catalog.slice(start, after === -1 ? catalog.length : after);
};

const categories = [...block('CATEGORIES').matchAll(/slug:\s*'([a-z0-9-]+)'/g)].map((m) => m[1]);

// Each product record starts `id: 'pNN', slug: '...'`. Slice the block at those
// boundaries so `active: false` is read from the right record, and skip products
// that are not live — a sitemap should not advertise hidden pages.
const productsBlock = block('SEED_PRODUCTS');
const marks = [...productsBlock.matchAll(/id:\s*'(p\d+)',\s*slug:\s*'([a-z0-9-]+)'/g)];
const products = marks
  .filter((m, i) => {
    const record = productsBlock.slice(m.index, marks[i + 1]?.index ?? productsBlock.length);
    return !/\bactive:\s*false\b/.test(record);
  })
  .map((m) => m[2]);

if (!categories.length) throw new Error('gen-sitemap: no categories parsed from CATEGORIES');
if (!products.length) throw new Error('gen-sitemap: no products parsed from SEED_PRODUCTS');
const overlap = products.filter((s) => categories.includes(s));
if (overlap.length) throw new Error(`gen-sitemap: category slugs leaked into products: ${overlap.join(', ')}`);

const staticRoutes = [
  ['/', '1.0', 'daily'], ['/shop', '0.9', 'daily'], ['/collections', '0.8', 'weekly'],
  ['/about', '0.6', 'monthly'], ['/contact', '0.6', 'monthly'], ['/faq', '0.6', 'monthly'],
  ['/shipping-policy', '0.4', 'yearly'], ['/returns-policy', '0.4', 'yearly'],
  ['/privacy-policy', '0.4', 'yearly'], ['/terms', '0.4', 'yearly'],
];

const today = new Date().toISOString().slice(0, 10);
const url = (loc, priority, freq) =>
  `  <url>\n    <loc>${SITE}${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${freq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...staticRoutes.map(([loc, p, f]) => url(loc, p, f)),
  ...categories.map((c) => url(`/shop/${c}`, '0.8', 'weekly')),
  ...products.map((s) => url(`/product/${s}`, '0.7', 'weekly')),
  '</urlset>',
].join('\n');

writeFileSync(new URL('../public/sitemap.xml', import.meta.url), `${xml}\n`);
const skipped = marks.length - products.length;
console.log(
  `sitemap.xml written - ${staticRoutes.length + categories.length + products.length} URLs ` +
  `(${staticRoutes.length} static, ${categories.length} categories, ${products.length} products` +
  `${skipped ? `, ${skipped} inactive skipped` : ''})`,
);
