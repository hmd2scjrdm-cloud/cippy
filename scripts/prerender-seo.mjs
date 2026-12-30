// Runs after `vite build`. Writes crawlable static HTML for the home page, every public product
// (/products/<slug>.html) and every collection (/collections/<name>.html), plus
// sitemap.xml and llms.txt. Each file is the normal app shell with page-specific <head> tags,
// JSON-LD and a plain-HTML copy of the page inside #root; React replaces it on load.
//
// Optional: set GSC_VERIFICATION (the content value of Google's "HTML tag" method) in the Vercel
// project env to add <meta name="google-site-verification"> to every page. Nothing is added otherwise.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import {
  SITE_URL, COLLECTION_SLUGS, productPath, collectionPath, isPublicProduct, stockStatus, STOCK_LABEL,
  priceOf, absUrl, buildProductJsonLd, homeFaqs, buildFaqJsonLd, BRAND_INTRO,
} from '../src/lib/seoShared.js';
import { fetchProducts, fetchShippingConfig } from './seo-data.mjs';

const DIST = 'dist';
const template = readFileSync(`${DIST}/index.html`, 'utf8');

const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsonLd = (id, data) => `<script id="${id}" type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
const clean = (t, n = 300) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, n);

const COLLECTION_COPY = {
  all: ['Shop All Women\'s Clothing', 'Shop Cippy petite-friendly Korean-inspired womenswear in Malaysia. Browse dresses, tops, bottoms and matching sets with prices in RM.'],
  petite: ['Petite Edit (S–M, 150–162cm)', 'Korean-inspired pieces picked for 150–162cm frames in sizes S–M. Each product page lists its actual measurements. Prices in RM.'],
  seoul: ['Afternoon Seoul · Korean Edit', 'Korean-inspired knitwear, lace collars and everyday Seoul street silhouettes, shipped from Malaysia.'],
  basics: ['Daily Basics', 'Slim baby tees, A-line skirts, casual shorts and wide-leg pants for everyday wear.'],
  dresses: ['Little Dress · Occasion Dresses', 'Romantic mini dresses and little occasion dresses with clear sizing and RM prices.'],
  tops: ['Women\'s Tops', 'Petite-friendly tops, from everyday tees to dressier styles. Sizes and RM prices on each page.'],
  bottoms: ['Bottoms · Shorts & Pants', 'Shorts, wide-leg pants and bottoms with clear sizing and prices in RM.'],
  skirts: ['Skirts · Mini & A-Line', 'Petite-friendly mini skirts and A-line skirts with measured lengths and RM prices.'],
  outerwear: ['Cardigans & Outerwear', 'Cardigans and outerwear for easy layering, with sizing and prices in RM.'],
  sets: ['Matching Sets', 'Matching outfit sets with clear sizes and prices in RM.'],
};

// Same grouping rules the storefront uses for its edits (kept deliberately simple and text-based).
const text = (p) => `${p.name} ${p.name_zh || ''} ${p.category || ''} ${p.clothing_type || ''} ${p.series || ''}`.toLowerCase();
const inCollection = (p, c) => {
  const t = text(p);
  switch (c) {
    case 'all': return true;
    case 'petite': return true;
    case 'skirts': return /skirt|skort|裙/.test(t) && !/dress|连衣/.test(t);
    case 'dresses': return /dress|连衣/.test(t);
    case 'sets': return /set|套/.test(t);
    case 'tops': return /top|tee|tank|cami|knit|cardigan|上衣|背心|针织|短袖|长袖/.test(t) && !/set|套/.test(t);
    case 'bottoms': return /short|pant|jogger|trouser|裤/.test(t) && !/set|套/.test(t);
    case 'outerwear': return /cardigan|jacket|coat|cape|开衫|外套|斗篷/.test(t);
    case 'basics': return /tee|tank|basic|short|a-line/.test(t);
    case 'seoul': return /seoul|lace|knit|蕾丝|针织/.test(t);
    default: return false;
  }
};

function page({ title, description, path, image, ogType = 'website', ldBlocks = [], body, faqSchema = null }) {
  const url = `${SITE_URL}${path}`;
  let html = template;
  const set = (re, value) => { html = html.replace(re, value); };
  set(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  set(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${esc(description)}" />`);
  set(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${url}" />`);
  set(/<link rel="alternate" hreflang="en" href="[^"]*"\s*\/>/, `<link rel="alternate" hreflang="en" href="${url}" />`);
  set(/<link rel="alternate" hreflang="zh" href="[^"]*"\s*\/>/, `<link rel="alternate" hreflang="zh" href="${url}?lang=zh" />`);
  set(/<link rel="alternate" hreflang="x-default" href="[^"]*"\s*\/>/, `<link rel="alternate" hreflang="x-default" href="${url}" />`);
  set(/<meta property="og:type" content="[^"]*"\s*\/>/, `<meta property="og:type" content="${ogType}" />`);
  set(/<meta property="og:title" content="[^"]*"\s*\/>/, `<meta property="og:title" content="${esc(title)}" />`);
  set(/<meta property="og:description" content="[^"]*"\s*\/>/, `<meta property="og:description" content="${esc(description)}" />`);
  set(/<meta property="og:url" content="[^"]*"\s*\/>/, `<meta property="og:url" content="${url}" />`);
  set(/<meta name="twitter:title" content="[^"]*"\s*\/>/, `<meta name="twitter:title" content="${esc(title)}" />`);
  set(/<meta name="twitter:description" content="[^"]*"\s*\/>/, `<meta name="twitter:description" content="${esc(description)}" />`);
  if (image) {
    set(/<meta property="og:image" content="[^"]*"\s*\/>/, `<meta property="og:image" content="${esc(absUrl(image))}" />`);
    set(/<meta name="twitter:image" content="[^"]*"\s*\/>/, `<meta name="twitter:image" content="${esc(absUrl(image))}" />`);
  }
  // The template's static FAQPage block is replaced (home) or dropped (every other page).
  set(/\s*<!-- FAQPage JSON-LD[\s\S]*?<script id="cippy-faq-schema" type="application\/ld\+json">[\s\S]*?<\/script>/, '');
  const head = [
    faqSchema ? jsonLd('cippy-faq-schema', faqSchema) : '',
    ...ldBlocks,
    process.env.GSC_VERIFICATION ? `<meta name="google-site-verification" content="${esc(process.env.GSC_VERIFICATION)}" />` : '',
  ].filter(Boolean).join('\n    ');
  set('</head>', `    ${head}\n  </head>`);
  set('<div id="root"></div>', `<div id="root"><div class="seo-prerender" style="max-width:960px;margin:0 auto;padding:24px 16px;font-family:system-ui,sans-serif;color:#392A27;background:#F7F3EC">${body}</div></div>`);
  return html;
}

function write(path, html) {
  // /products/x is written as products/x.html; vercel.json `cleanUrls` serves it at /products/x.
  const file = path === '/' ? `${DIST}/index.html` : `${DIST}${path}.html`;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

const nav = `<nav><a href="/">Cippy Malaysia</a> · ${COLLECTION_SLUGS.map((c) => `<a href="${collectionPath(c)}">${esc(COLLECTION_COPY[c][0])}</a>`).join(' · ')}</nav>`;
const productLink = (p) => `<li><a href="${productPath(p)}">${esc(p.name)}${p.name_zh ? ` (${esc(p.name_zh)})` : ''}</a> — RM ${priceOf(p).toFixed(2)} · ${STOCK_LABEL[stockStatus(p)].en}</li>`;

let rows = [];
try {
  rows = await fetchProducts();
} catch (err) {
  console.warn(`prerender-seo: could not load products (${err.message}); only the home page is pre-rendered.`);
}
const products = rows.filter((p) => isPublicProduct(p));
const shipping = await fetchShippingConfig();
const faqs = homeFaqs(shipping);

// ---- Home ----
const faqHtml = `<section><h2>Frequently Asked Questions</h2>${faqs.map((f) => `<h3>${esc(f.qEn)}</h3><p>${esc(f.aEn)}</p>`).join('')}</section>`;
write('/', page({
  title: 'Cippy Malaysia | Korean Romantic Wardrobe & Petite Edit',
  description: 'Cippy is a Korean-inspired romantic womenswear shop in Kuala Lumpur. Petite Edit for 150–162cm, ready stock and preorders, shipped from Malaysia. Prices in RM.',
  path: '/',
  faqSchema: buildFaqJsonLd(faqs, 'en'),
  body: `${nav}<h1>The Romantic Wardrobe</h1><p>${esc(BRAND_INTRO.en)}</p><p lang="zh">${esc(BRAND_INTRO.zh)}</p><h2>Latest pieces</h2><ul>${products.slice(0, 24).map(productLink).join('')}</ul>${faqHtml}`,
}));

// ---- Collections ----
for (const c of COLLECTION_SLUGS) {
  const [name, description] = COLLECTION_COPY[c];
  const items = products.filter((p) => inCollection(p, c));
  const path = collectionPath(c);
  const ld = [
    jsonLd('cippy-breadcrumb-schema', { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Cippy Malaysia', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name, item: `${SITE_URL}${path}` },
    ] }),
  ];
  if (items.length) ld.push(jsonLd('cippy-collection-schema', { '@context': 'https://schema.org', '@type': 'ItemList', name, numberOfItems: items.length,
    itemListElement: items.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}${productPath(p)}`, name: p.name })) }));
  write(path, page({
    title: `${name} | Cippy Malaysia`, description, path, ldBlocks: ld,
    body: `${nav}<h1>${esc(name)}</h1><p>${esc(description)}</p><ul>${items.map(productLink).join('') || '<li>New pieces coming soon.</li>'}</ul>`,
  }));
}

// ---- Products ----
for (const p of products) {
  const path = productPath(p);
  const url = `${SITE_URL}${path}`;
  const images = [p.image_url, ...(Array.isArray(p.images) ? p.images : [])].filter(Boolean).map(absUrl);
  const description = clean(p.description || p.styling_note || `${p.name} at Cippy Malaysia.`, 300);
  const status = stockStatus(p);
  const price = priceOf(p).toFixed(2);
  const sizes = Array.isArray(p.sizes) ? [...new Set(p.sizes.map((s) => (s && typeof s === 'object' ? s.size : s)).filter(Boolean))] : [];
  const colors = Array.isArray(p.sizes) ? [...new Set(p.sizes.map((s) => s?.color).filter(Boolean))] : [];
  const ld = [
    jsonLd('cippy-product-schema', buildProductJsonLd(p, { url, description, images })),
    jsonLd('cippy-breadcrumb-schema', { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Cippy Malaysia', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'All', item: `${SITE_URL}${collectionPath('all')}` },
      { '@type': 'ListItem', position: 3, name: p.name, item: url },
    ] }),
  ];
  write(path, page({
    title: `${p.name} | Cippy Malaysia`, description, path, image: p.image_url, ogType: 'product', ldBlocks: ld,
    body: `${nav}<article><h1>${esc(p.name)}</h1>${p.name_zh ? `<p lang="zh">${esc(p.name_zh)}</p>` : ''}`
      + `<p><strong>RM ${price}</strong> · ${STOCK_LABEL[status].en} · Season: ${/winter|冬/i.test(p.series || '') ? 'Winter' : 'Summer'}</p>`
      + (images[0] ? `<img src="${esc(images[0])}" alt="${esc(p.name)}" width="480" style="max-width:100%;height:auto" />` : '')
      + (sizes.length ? `<p>Sizes: ${esc(sizes.join(', '))}</p>` : '') + (colors.length ? `<p>Colours: ${esc(colors.join(', '))}</p>` : '')
      + `<p>${esc(description)}</p><p><a href="${collectionPath('all')}">Back to all pieces</a></p></article>`,
  }));
}

// ---- sitemap.xml + llms.txt (public products only) ----
const today = new Date().toISOString().split('T')[0];
const urls = [
  { loc: '/', pr: '1.0', cf: 'daily' },
  ...COLLECTION_SLUGS.map((c) => ({ loc: collectionPath(c), pr: c === 'all' ? '0.9' : '0.8', cf: 'daily' })),
  ...products.map((p) => ({ loc: productPath(p), pr: '0.7', cf: 'weekly', lastmod: String(p.updated_at || p.created_at || today).split('T')[0], image: p.image_url })),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map((u) => `  <url>
    <loc>${esc(`${SITE_URL}${u.loc}`)}</loc>
    <lastmod>${u.lastmod || today}</lastmod>
    <changefreq>${u.cf}</changefreq>
    <priority>${u.pr}</priority>${u.image ? `\n    <image:image><image:loc>${esc(absUrl(u.image))}</image:loc></image:image>` : ''}
  </url>`).join('\n')}
</urlset>
`;
const llms = `# Cippy Malaysia (Cippy KL)

> ${BRAND_INTRO.en}

## Store Facts
- Website: ${SITE_URL}/
- Chinese version: add ?lang=zh to any page
- Location: Kuala Lumpur, Malaysia
- Instagram: https://www.instagram.com/cippy.kl/
- Currency: MYR (RM)
${faqs.map((f) => `- ${f.qEn} ${f.aEn}`).join('\n')}

## Collections
${COLLECTION_SLUGS.map((c) => `- [${COLLECTION_COPY[c][0]}](${SITE_URL}${collectionPath(c)})`).join('\n')}

## Current Catalogue (${products.length} public items, updated ${today})
${products.map((p) => `- [${p.name}${p.name_zh ? ` (${p.name_zh})` : ''}](${SITE_URL}${productPath(p)}): RM ${priceOf(p).toFixed(2)} | ${STOCK_LABEL[stockStatus(p)].en}`).join('\n')}
`;
if (products.length) {
  writeFileSync(`${DIST}/sitemap.xml`, sitemap);
  writeFileSync(`${DIST}/llms.txt`, llms);
}
console.log(`prerender-seo: home + ${COLLECTION_SLUGS.length} collections + ${products.length} products (of ${rows.length} rows; hidden/unlaunched skipped)`);
