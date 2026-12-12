import { readFileSync, writeFileSync } from 'node:fs';

const SITE = process.env.SITE_URL ?? 'https://elan-studio-india.netlify.app';
const catalog = readFileSync(new URL('../src/data/catalog.ts', import.meta.url), 'utf8');
const slugs = [...catalog.matchAll(/slug:\s*'([a-z0-9-]+)'/g)].map((m) => m[1]);
const categories = ['dresses', 'tops', 'co-ord-sets', 'western-wear', 'ethnic-wear', 'bottoms', 'accessories'];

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
  ...slugs.map((s) => url(`/product/${s}`, '0.7', 'weekly')),
  '</urlset>',
].join('\n');

writeFileSync(new URL('../public/sitemap.xml', import.meta.url), `${xml}\n`);
console.log(`sitemap.xml written - ${staticRoutes.length + categories.length + slugs.length} URLs`);
