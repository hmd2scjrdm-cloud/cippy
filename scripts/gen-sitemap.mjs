// Generates public/sitemap.xml and public/llms.txt from live Supabase products + store collections.
// Runs before `vite build`; output is committed so crawlers & AI search engines always have fresh files.
import { writeFileSync, existsSync } from 'node:fs';
import { productPath, collectionPath, isPublicProduct } from '../src/lib/seoShared.js';

const SITE_URL = 'https://cippy.vercel.app';
const SUPABASE_URL = 'https://ilzeziznxzaxxudzhdmu.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlsemV6aXpueHpheHh1ZHpoZG11Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE2Njk1ODMsImV4cCI6MjA5NzI0NTU4M30.NrfZ9tuDOHRkkeuotdF838ATIBsEkKa21LCpJ_AdQuI';

const today = new Date().toISOString().split('T')[0];

const escapeXml = (str) =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

// Static collection pages with priorities
const staticPages = [
  { loc: '/', changefreq: 'daily', priority: '1.0', title: 'Cippy Malaysia | Korean Romantic Wardrobe & Petite Edit' },
  { loc: collectionPath('all'), changefreq: 'daily', priority: '0.9', title: 'Shop All Women\'s Clothing' },
  { loc: collectionPath('petite'), changefreq: 'weekly', priority: '0.8', title: 'Petite Edit (S-M, 150-162cm)' },
  { loc: collectionPath('seoul'), changefreq: 'weekly', priority: '0.8', title: 'Afternoon Seoul Korean Edit' },
  { loc: collectionPath('basics'), changefreq: 'weekly', priority: '0.8', title: 'Daily Basics' },
  { loc: collectionPath('dresses'), changefreq: 'weekly', priority: '0.8', title: 'Little Dress & Occasion Dresses' },
  { loc: collectionPath('tops'), changefreq: 'weekly', priority: '0.8', title: 'Women\'s Tops' },
  { loc: collectionPath('bottoms'), changefreq: 'weekly', priority: '0.8', title: 'Bottoms (Shorts & Wide Pants)' },
  { loc: collectionPath('skirts'), changefreq: 'weekly', priority: '0.8', title: 'Mini & A-Line Skirts' },
  { loc: collectionPath('outerwear'), changefreq: 'weekly', priority: '0.8', title: 'Cardigans & Outerwear' },
  { loc: collectionPath('sets'), changefreq: 'weekly', priority: '0.8', title: 'Matching Outfit Sets' },
];

// Fetch all products from Supabase
let products = [];
try {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/products?select=*&order=created_at.desc`,
    {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
    }
  );
  if (res.ok) {
    products = await res.json();
    console.log(`sitemap: fetched ${products.length} products from Supabase`);
  } else {
    console.warn(`sitemap: Supabase returned ${res.status}, using static pages only`);
  }
} catch (err) {
  console.warn(`sitemap: failed to fetch products (${err.message}), using static pages only`);
}

if (products.length === 0 && existsSync('public/sitemap.xml') && existsSync('public/llms.txt')) {
  console.log('sitemap.xml & llms.txt: skipped overwrite because product fetch failed and committed files already exist.');
  process.exit(0);
}

const urlEntries = [];

for (const page of staticPages) {
  urlEntries.push(`  <url>
    <loc>${escapeXml(`${SITE_URL}${page.loc}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`);
}

const nowMs = Date.now();
for (const product of products) {
  if (product.in_stock === false) continue;
  const match = typeof product.notes === 'string' && product.notes.match(/launch_at:([^\s;]+)/);
  if (match) {
    const launchMs = Date.parse(match[1]);
    if (!Number.isNaN(launchMs) && nowMs < launchMs) continue;
  }
  const rawDate = product.updated_at || product.created_at;
  const lastmod = rawDate ? String(rawDate).split('T')[0] : today;
  const imageTag = product.image_url
    ? `\n    <image:image>\n      <image:loc>${escapeXml(product.image_url)}</image:loc>\n    </image:image>`
    : '';
  urlEntries.push(`  <url>
    <loc>${escapeXml(`${SITE_URL}${productPath(product)}`)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>${imageTag}
  </url>`);
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlEntries.join('\n')}
</urlset>
`;

writeFileSync('public/sitemap.xml', xml);
console.log(`sitemap.xml: ${urlEntries.length} URLs (${staticPages.length} static + ${products.length} products)`);

// Generate public/llms.txt for AI Search Engines (ChatGPT Search, Perplexity, Claude, Google AI Overviews)
const productLines = products.filter((p) => isPublicProduct(p)).map((p) => {
  const name = String(p.name || '').trim();
  const zh = p.name_zh ? ` (${String(p.name_zh).trim()})` : '';
  const price = p.price != null ? `RM ${p.price}` : 'MYR';
  const stockLabel = Number(p.stock || 0) > 0 ? 'In Stock' : 'Preorder';
  const desc = p.description ? ` — ${String(p.description).replace(/\s+/g, ' ').trim().slice(0, 140)}` : '';
  return `- [${name}${zh}](${SITE_URL}${productPath(p)}): ${price} | ${p.category || 'womenswear'} | ${stockLabel}${desc}`;
});

const llmsTxt = `# Cippy Malaysia (Cippy KL)

> Korean-inspired romantic womenswear & petite edit curated in Kuala Lumpur, Malaysia. Designed for petite frames (150–162cm, S–M / Freesize), priced in Malaysian Ringgit (RM / MYR), with nationwide delivery across Malaysia and shipping to Singapore.

## Store Facts
- Website: ${SITE_URL}/
- Chinese Version: ${SITE_URL}/?lang=zh
- Location: Kuala Lumpur, Malaysia (MY-14)
- Instagram: https://www.instagram.com/cippy.kl/
- Customer Support (WhatsApp): +601120861073 (Mon–Fri, 10am–6pm MYT)
- Currency: MYR (RM)
- Target Fit: Petite-friendly Korean silhouettes (S–M, typically 150–162cm / under 60kg), with flat-lay garment measurements (cm) on product pages.
- Ready Stock Dispatch: 1–3 working days via Malaysian courier.
- Preorder Dispatch: Ships within 7–21 working days.
- Return Policy: 24-hour return/exchange window after delivery with a complete unboxing video (size exchanges are not accepted).

## Collections
${staticPages.map((p) => `- [${p.title}](${SITE_URL}${p.loc})`).join('\n')}

## Current Catalog (${products.length} items, updated ${today})
${productLines.length > 0 ? productLines.join('\n') : '- Browse all pieces at ' + SITE_URL + '/collections/all'}
`;

writeFileSync('public/llms.txt', llmsTxt);
console.log(`llms.txt: updated with ${products.length} products`);
