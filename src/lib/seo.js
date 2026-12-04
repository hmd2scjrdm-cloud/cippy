export const SITE_URL = 'https://cippy.vercel.app';

const categoryCopy = {
  all: { en: ['Shop All Women\'s Clothing', 'Shop Cippy petite-friendly Korean-inspired womenswear in Malaysia. Browse dresses, tops, bottoms and matching sets with prices in RM.'], zh: ['全部女装', '选购 Cippy 马来西亚小个子韩系女装：连衣裙、上装、下装与套装搭配，价格以 RM 显示。'] },
  petite: { en: ['Petite Edit (S–M)', 'Curated petite-friendly Korean silhouettes for 150–162cm frames in Malaysia, with clear garment lengths and prices in RM.'], zh: ['小个子精选 Petite Edit', '专为 150–162cm 小个子挑选的韩系 S–M 单品，附实测衣长与裙长比例，价格以 RM 显示。'] },
  seoul: { en: ['Afternoon Seoul · Korean Edit', 'Shop Korean-inspired knitwear, lace collars and everyday Seoul street silhouettes in Malaysia.'], zh: ['Afternoon Seoul · 韩风日常', '选购 Cippy 马来西亚韩系日常女装：蕾丝针织、泡泡袖与街拍叠穿单品，价格以 RM 显示。'] },
  basics: { en: ['Daily Basics · Everyday Fit', 'Shop slim baby tees, A-line skirts, casual shorts and wide-leg pants in Malaysia.'], zh: ['Daily Basics · 显瘦基础款', '选购 Cippy 高复购百搭基础款：收腰 Baby Tee、高腰 A 字裙与垂感阔腿裤。'] },
  dresses: { en: ['Little Dress · Occasion Dresses', 'Discover romantic mini dresses and little occasion dresses at Cippy Malaysia, with clear sizing and RM prices.'], zh: ['Little Dress · 连衣裙与约会小礼服', '选购 Cippy 马来西亚韩系连衣裙、约会与生日小礼服，查看尺码、裙长与 RM 价格。'] },
  sets: { en: ['Matching Sets', 'Explore matching outfit sets at Cippy Malaysia. Easy Korean-inspired looks with clear sizes and prices in RM.'], zh: ['韩系套装', '选购 Cippy 马来西亚韩系套装搭配。轻松找到适合小个子的穿搭，查看尺码与 RM 价格。'] },
  tops: { en: ['Women\'s Tops', 'Shop petite-friendly tops at Cippy Malaysia, from everyday tees to dressier styles. See sizes and RM prices.'], zh: ['女装上衣', '选购 Cippy 马来西亚小个子友好上衣，从日常 T 恤到出门穿搭，查看尺码与 RM 价格。'] },
  bottoms: { en: ['Bottoms · Shorts & Pants', 'Browse shorts, wide-leg pants and bottoms at Cippy Malaysia with clear sizing and prices in RM.'], zh: ['下装 · 短裤与长裤', '选购 Cippy 马来西亚短裤与垂感长裤，查看尺码、库存与 RM 价格。'] },
  skirts: { en: ['Skirts · Mini & A-Line', 'Browse petite-friendly mini skirts and A-line skirts at Cippy Malaysia with clear lengths and prices in RM.'], zh: ['半身裙与短裙', '选购 Cippy 马来西亚显高半身裙与高腰 A 字短裙，附实测裙长与 RM 价格。'] },
  outerwear: { en: ['Cardigans & Outerwear', 'Browse cardigans and outerwear at Cippy Malaysia. Easy layering pieces with clear sizing and prices in RM.'], zh: ['开衫与外套', '选购 Cippy 马来西亚开衫与外套，查看尺码、库存与 RM 价格。'] },
};

// Map product categories to en/zh display names for breadcrumbs
const categoryNames = {
  all: { en: 'All', zh: '全部' },
  petite: { en: 'Petite Edit', zh: '小个子精选' },
  seoul: { en: 'Afternoon Seoul', zh: '韩风日常' },
  basics: { en: 'Daily Basics', zh: '基础款' },
  dresses: { en: 'Dresses', zh: '连衣裙' },
  tops: { en: 'Tops', zh: '上衣' },
  bottoms: { en: 'Bottoms', zh: '下装' },
  skirts: { en: 'Skirts', zh: '半身裙' },
  outerwear: { en: 'Outerwear', zh: '外套' },
  sets: { en: 'Sets', zh: '套装' },
};

let currentCollectionProducts = [];

export function getSeoData({ category = null, product = null, lang = 'en' } = {}) {
  if (product) {
    const name = lang === 'zh' ? (product.cnName || product.name) : product.name;
    const description = lang === 'zh'
      ? (product.cnDescription || product.cnStory || `查看 ${name} 的图片、尺码及价格。`)
      : (product.description || product.story || `View photos, sizes and price for ${name} at Cippy Malaysia.`);
    return {
      title: `${name} | Cippy Malaysia`,
      description: String(description).replace(/\s+/g, ' ').trim().slice(0, 260),
      url: `${SITE_URL}/?product=${encodeURIComponent(product.id)}`,
      image: product.imageUrl || `${SITE_URL}/assets/cippy-logo-new.png`,
      type: 'product',
      product,
      category: product.category || null,
    };
  }

  if (category === 'wishlist') {
    return { title: 'Saved Items | Cippy Malaysia', description: 'Your saved Cippy styles.', url: SITE_URL, image: `${SITE_URL}/assets/cippy-logo-new.png`, type: 'website', noindex: true };
  }

  if (category && categoryCopy[category]) {
    const [name, description] = categoryCopy[category][lang === 'zh' ? 'zh' : 'en'];
    return { title: `${name} | Cippy Malaysia`, description, url: `${SITE_URL}/?collection=${category}`, image: `${SITE_URL}/assets/cippy-logo-new.png`, type: 'website', category };
  }

  return {
    title: lang === 'zh' ? 'Cippy Malaysia | 马来西亚韩系女装 & 小个子精选' : 'Cippy Malaysia | Korean Romantic Wardrobe & Petite Edit',
    description: lang === 'zh'
      ? 'Cippy 为马来西亚女生精选好穿的韩系日常女装、约会连衣裙与小个子 S–M 单品，附实测尺寸与 RM 价格，全马现货发货。'
      : 'Cippy Malaysia curates Korean romantic womenswear, little dresses and petite-friendly silhouettes for everyday life in Malaysia. Shop in RM.',
    url: `${SITE_URL}/`,
    image: `${SITE_URL}/assets/brand/cippy-hero-wardrobe.jpg`,
    type: 'website',
  };
}

function setMeta(selector, attribute, value) {
  const node = document.querySelector(selector);
  if (node) node.setAttribute(attribute, value);
}

function upsertLink(rel, href, attrs = {}) {
  const extra = Object.entries(attrs).map(([k, v]) => `[${k}="${v}"]`).join('');
  let node = document.querySelector(`link[rel="${rel}"]${extra}`);
  if (!node) {
    node = document.createElement('link');
    node.setAttribute('rel', rel);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    document.head.appendChild(node);
  }
  node.setAttribute('href', href);
}

function injectJsonLd(id, data) {
  let el = document.getElementById(id);
  if (el) el.remove();
  el = document.createElement('script');
  el.id = id;
  el.type = 'application/ld+json';
  el.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
  document.head.appendChild(el);
}

export function applySeo(data, lang = 'en') {
  document.title = data.title;
  document.documentElement.lang = lang === 'zh' ? 'zh' : 'en';
  setMeta('meta[name="description"]', 'content', data.description);
  setMeta('meta[name="robots"]', 'content', data.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large');
  setMeta('link[rel="canonical"]', 'href', data.url);
  setMeta('meta[property="og:title"]', 'content', data.title);
  setMeta('meta[property="og:description"]', 'content', data.description);
  setMeta('meta[property="og:url"]', 'content', data.url);
  setMeta('meta[property="og:image"]', 'content', data.image.startsWith('/') ? `${SITE_URL}${data.image}` : data.image);
  setMeta('meta[property="og:type"]', 'content', data.type);
  setMeta('meta[property="og:locale"]', 'content', lang === 'zh' ? 'zh_MY' : 'en_MY');
  setMeta('meta[name="twitter:title"]', 'content', data.title);
  setMeta('meta[name="twitter:description"]', 'content', data.description);
  setMeta('meta[name="twitter:image"]', 'content', data.image.startsWith('/') ? `${SITE_URL}${data.image}` : data.image);

  // Hreflang: cleanly strip any existing lang param before appending ?lang=zh or &lang=zh
  const cleanUrl = data.url.replace(/([?&])lang=(?:en|zh)(&|$)/, (_, p1, p2) => (p2 === '&' ? p1 : ''));
  const separator = cleanUrl.includes('?') ? '&' : '?';
  upsertLink('alternate', cleanUrl, { hreflang: 'en' });
  upsertLink('alternate', `${cleanUrl}${separator}lang=zh`, { hreflang: 'zh' });
  upsertLink('alternate', cleanUrl, { hreflang: 'x-default' });

  // --- Product JSON-LD (enhanced) ---
  const productSchema = document.getElementById('cippy-product-schema');
  if (productSchema) productSchema.remove();
  if (data.product) {
    const product = data.product;
    const toAbs = (img) => (img.startsWith('/') ? `${SITE_URL}${img}` : img);
    const images = Array.from(new Set([
      toAbs(data.image),
      ...(product.images || []).map(toAbs),
      ...(product.detailImages || []).map(toAbs),
    ].filter(Boolean)));

    const productData = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: data.description,
      image: images,
      url: data.url,
      sku: product.id,
      brand: { '@type': 'Brand', name: 'Cippy' },
      category: lang === 'zh' ? (categoryNames[product.category]?.zh || product.category) : (categoryNames[product.category]?.en || product.category),
      offers: {
        '@type': 'Offer',
        priceCurrency: 'MYR',
        price: Number(product.price),
        availability: Number(product.stock || 0) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder',
        url: data.url,
        seller: { '@type': 'Organization', name: 'Cippy Malaysia' },
        itemCondition: 'https://schema.org/NewCondition',
        shippingDetails: {
          '@type': 'OfferShippingDetails',
          shippingRate: {
            '@type': 'MonetaryAmount',
            value: '8',
            currency: 'MYR',
          },
          shippingDestination: {
            '@type': 'DefinedRegion',
            addressCountry: 'MY',
          },
          deliveryTime: {
            '@type': 'ShippingDeliveryTime',
            handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 3, unitCode: 'DAY' },
            transitTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 5, unitCode: 'DAY' },
          },
        },
        hasMerchantReturnPolicy: {
          '@type': 'MerchantReturnPolicy',
          applicableCountry: 'MY',
          returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
          merchantReturnDays: 1,
          returnMethod: 'https://schema.org/ReturnByMail',
        },
      },
    };

    if (product.cnName && product.cnName !== product.name) {
      productData.alternateName = product.cnName;
    }

    injectJsonLd('cippy-product-schema', productData);
  }

  // --- BreadcrumbList JSON-LD ---
  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Cippy Malaysia', item: `${SITE_URL}/` },
  ];
  if (data.category && categoryNames[data.category] && !data.product) {
    const catName = lang === 'zh' ? categoryNames[data.category].zh : categoryNames[data.category].en;
    breadcrumbItems.push({
      '@type': 'ListItem', position: 2, name: catName, item: `${SITE_URL}/?collection=${data.category}`,
    });
  }
  if (data.product) {
    const productCat = data.product.category;
    if (productCat && categoryNames[productCat]) {
      const catName = lang === 'zh' ? categoryNames[productCat].zh : categoryNames[productCat].en;
      breadcrumbItems.push({
        '@type': 'ListItem', position: 2, name: catName, item: `${SITE_URL}/?collection=${productCat}`,
      });
    }
    const productName = lang === 'zh' ? (data.product.cnName || data.product.name) : data.product.name;
    breadcrumbItems.push({
      '@type': 'ListItem', position: breadcrumbItems.length + 1, name: productName, item: data.url,
    });
  }
  if (breadcrumbItems.length > 1) {
    injectJsonLd('cippy-breadcrumb-schema', {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems,
    });
  } else {
    const existing = document.getElementById('cippy-breadcrumb-schema');
    if (existing) existing.remove();
  }

  // --- ItemList JSON-LD for collection pages ---
  if (data.category && !data.product && currentCollectionProducts.length > 0) {
    injectJsonLd('cippy-collection-schema', {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: data.title,
      numberOfItems: currentCollectionProducts.length,
      itemListElement: currentCollectionProducts.slice(0, 20).map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${SITE_URL}/?product=${encodeURIComponent(p.id)}`,
        name: lang === 'zh' ? (p.cnName || p.name) : p.name,
      })),
    });
  } else {
    const existing = document.getElementById('cippy-collection-schema');
    if (existing) existing.remove();
  }
}

// Inject FAQ schema (call on load and when language changes)
export function injectFaqSchema(faqs, lang = 'en') {
  if (!Array.isArray(faqs) || faqs.length === 0) return;
  injectJsonLd('cippy-faq-schema', {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: lang === 'zh' ? faq.qZh : faq.qEn,
      acceptedAnswer: {
        '@type': 'Answer',
        text: lang === 'zh' ? faq.aZh : faq.aEn,
      },
    })),
  });
}

// Store filtered products for collection-level ItemList schema
export function setCollectionProducts(products) {
  currentCollectionProducts = Array.isArray(products) ? products : [];
}
