// Shared by the browser (src/lib/seo.js, App routing) and the build-time pre-renderer
// (scripts/prerender-seo.mjs), so URLs, stock status and FAQ text are identical in both.
// Plain ESM JavaScript on purpose: Node imports it directly without a bundler.

export const SITE_URL = 'https://cippy.vercel.app';

export const COLLECTION_SLUGS = ['all', 'petite', 'seoul', 'basics', 'dresses', 'tops', 'bottoms', 'skirts', 'outerwear', 'sets'];

export function slugify(text) {
  return String(text || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70)
    .replace(/-+$/g, '');
}

// Stable product URL: readable name + first 8 chars of the database id. The id part is what the
// app resolves, so a later rename only changes the readable part and old URLs keep working.
export function productSlug(product) {
  const id = String(product.id || '');
  const base = slugify(product.name) || 'piece';
  return `${base}-${id.replace(/-/g, '').slice(0, 8)}`;
}

export function productPath(product) {
  return `/products/${productSlug(product)}`;
}

export function collectionPath(category) {
  return `/collections/${COLLECTION_SLUGS.includes(category) ? category : 'all'}`;
}

// Reads /products/<slug>-<8 hex> and /collections/<name> from a pathname.
export function parseSeoPath(pathname) {
  const path = String(pathname || '').replace(/\/+$/, '');
  const product = path.match(/^\/products\/(?:[a-z0-9-]*-)?([0-9a-f]{8})$/i);
  if (product) return { productIdPrefix: product[1].toLowerCase() };
  const collection = path.match(/^\/collections\/([a-z]+)$/i);
  if (collection && COLLECTION_SLUGS.includes(collection[1].toLowerCase())) return { collection: collection[1].toLowerCase() };
  return {};
}

export function idMatchesPrefix(id, prefix) {
  return String(id || '').replace(/-/g, '').toLowerCase().startsWith(String(prefix || '').toLowerCase());
}

// A product is public when the admin has not delisted it and its scheduled launch has passed.
export function isPublicProduct(row, nowMs = Date.now()) {
  if (!row || row.in_stock === false || row.inStock === false) return false;
  const match = typeof row.notes === 'string' && row.notes.match(/launch_at:([^\s;]+)/);
  if (match) {
    const launchMs = Date.parse(match[1]);
    if (!Number.isNaN(launchMs) && nowMs < launchMs) return false;
  }
  return true;
}

const hasVariants = (sizes) => Array.isArray(sizes) && sizes.some((s) => s && typeof s === 'object' && s.color && s.size);

export function totalStock(product) {
  if (hasVariants(product.sizes)) return product.sizes.reduce((sum, s) => sum + Math.max(0, Number(s?.stock || 0)), 0);
  return Math.max(0, Number(product.stock || 0));
}

// Mirrors the storefront: stock > 0 is ready stock; stock 0 is sold as preorder (the shop's rule),
// unless every variant is explicitly marked as not preorderable, which is the only "sold out" case.
export function stockStatus(product) {
  if (totalStock(product) > 0) return 'InStock';
  if (hasVariants(product.sizes) && product.sizes.every((s) => s.preorder === false)) return 'OutOfStock';
  return 'PreOrder';
}

export const STOCK_LABEL = {
  InStock: { en: 'In stock — ships in 1–3 working days', zh: '现货 · 1–3 个工作天内发货' },
  PreOrder: { en: 'Preorder — ships about 7–21 working days after payment', zh: '预购 · 付款后约 7–21 个工作天发货' },
  OutOfStock: { en: 'Sold out', zh: '售罄' },
};

export function priceOf(product) {
  return Number(product.price_myr ?? product.price ?? 0);
}

export const absUrl = (img) => (!img ? '' : String(img).startsWith('/') ? `${SITE_URL}${img}` : String(img));

export function buildProductJsonLd(product, { url, description, images, categoryName } = {}) {
  const status = stockStatus(product);
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: images,
    description,
    url,
    sku: product.sku || String(product.id),
    brand: { '@type': 'Brand', name: 'Cippy' },
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'MYR',
      price: priceOf(product).toFixed(2),
      availability: `https://schema.org/${status}`,
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@type': 'Organization', name: 'Cippy Malaysia' },
    },
  };
  const zhName = product.name_zh || product.cnName;
  if (zhName && zhName !== product.name) data.alternateName = zhName;
  if (categoryName) data.category = categoryName;
  return data;
}

// Home FAQ. Shipping fees come from the live store settings (the same numbers checkout charges).
export function homeFaqs({ shippingWest = 10, shippingEast = 15, freeShippingMin = 120 } = {}) {
  return [
    {
      qEn: 'Will the Petite Edit fit me?',
      aEn: 'The Petite Edit is picked for 150–162cm frames in sizes S–M. Each product page lists its actual flat-lay measurements (allow 1–3cm), so please check those before ordering.',
      qZh: 'Petite Edit 适合我吗？',
      aZh: 'Petite Edit 专为 150–162cm 小个子挑选，尺码为 S–M。每件商品的详情页都有实际平铺尺寸（允许 1–3cm 误差），下单前请以商品实际尺寸为准。',
    },
    {
      qEn: 'How long does shipping take?',
      aEn: 'Ready-stock items ship within 1–3 working days after payment is confirmed. Preorder items ship about 7–21 working days after payment; the product page shows the timing for each piece.',
      qZh: '多久发货？',
      aZh: '现货付款确认后 1–3 个工作天内发货；预购商品付款后约 7–21 个工作天发货，以商品页面注明为准。',
    },
    {
      qEn: 'Where do you deliver, and how much is shipping?',
      aEn: `We ship from Malaysia. West Malaysia RM${shippingWest}, East Malaysia (Sabah, Sarawak, Labuan) RM${shippingEast}, and free shipping on orders of RM${freeShippingMin} and above. We also ship to Singapore — please WhatsApp us before ordering for the Singapore shipping fee.`,
      qZh: '配送到哪里？运费多少？',
      aZh: `从马来西亚寄出。西马运费 RM${shippingWest}，东马（沙巴、砂拉越、纳闽）RM${shippingEast}，订单满 RM${freeShippingMin} 免运费。也可寄往新加坡，新加坡运费请在下单前先 WhatsApp 询问。`,
    },
    {
      qEn: 'Can I return or exchange?',
      aEn: 'Contact us within 24 hours of receiving your parcel, with a complete unboxing video, to request a return or exchange. Size exchanges are not accepted.',
      qZh: '可以退换货吗？',
      aZh: '请在收到包裹后 24 小时内，附上完整开箱影片联系我们申请退换。不接受换尺码。',
    },
    {
      qEn: 'How do I contact customer service?',
      aEn: 'WhatsApp +601120861073, Monday to Friday, 10:00–18:00 Malaysia time (MYT).',
      qZh: '怎么联系客服？',
      aZh: 'WhatsApp +601120861073，星期一至五 10:00–18:00（马来西亚时间）。',
    },
  ];
}

export function buildFaqJsonLd(faqs, lang = 'en') {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: lang === 'zh' ? f.qZh : f.qEn,
      acceptedAnswer: { '@type': 'Answer', text: lang === 'zh' ? f.aZh : f.aEn },
    })),
  };
}

export const BRAND_INTRO = {
  en: 'Cippy is a Korean-inspired romantic womenswear shop in Kuala Lumpur. Our Petite Edit is picked for 150–162cm frames — see each product page for its actual measurements. We ship from Malaysia, with both ready stock and preorders.',
  zh: 'Cippy 是吉隆坡的韩系浪漫女装店。Petite Edit 专为 150–162cm 小个子挑选，实际尺寸请见商品详情；从马来西亚寄出，有现货也有预购。',
};
