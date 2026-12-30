// Writes permanent (308) redirects for the legacy query-string links into vercel.json:
//   /?collection=<name>  ->  /collections/<name>
//   /?product=<uuid>     ->  /products/<slug>   (one rule per public product)
// Vercel reads vercel.json before the build runs, so run this by hand and commit the result
// whenever products are added (`node scripts/gen-redirects.mjs`). Products added later without a
// rule still reach the clean URL through the app's client-side fallback.
import { readFileSync, writeFileSync } from 'node:fs';
import { COLLECTION_SLUGS, productPath, collectionPath, isPublicProduct } from '../src/lib/seoShared.js';
import { fetchProducts } from './seo-data.mjs';

const products = (await fetchProducts()).filter((p) => isPublicProduct(p));
const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
config.redirects = [
  ...products.map((p) => ({ source: '/', has: [{ type: 'query', key: 'product', value: p.id }], destination: productPath(p), permanent: true })),
  ...COLLECTION_SLUGS.map((c) => ({ source: '/', has: [{ type: 'query', key: 'collection', value: c }], destination: collectionPath(c), permanent: true })),
];
writeFileSync('vercel.json', `${JSON.stringify(config, null, 2)}\n`);
console.log(`vercel.json: ${config.redirects.length} redirects (${products.length} products + ${COLLECTION_SLUGS.length} collections)`);
