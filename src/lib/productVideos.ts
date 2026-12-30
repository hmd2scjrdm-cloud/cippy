// Try-on clips supplied by the shop owner, keyed by the exact product id (SKU in comments).
// Only these three Summer skirts have a clip; every other product gets none.
export interface ProductVideo { src: string; poster: string }

const BASE = '/assets/product-videos';
const PRODUCT_VIDEOS: Record<string, ProductVideo> = {
  // 030 Cream High-Waist Pleated Mini Skirt
  '0ed9bf5b-7ba3-4043-9feb-52b7bfa899e5': { src: `${BASE}/cream-high-waist-pleated-mini-skirt.mp4`, poster: `${BASE}/cream-high-waist-pleated-mini-skirt.webp` },
  // 031 Cream Polka-Dot Slit Skort (not the older SKU 026 Polka-Dot Slit Skort)
  '7721e1c0-274d-420d-bb93-76e72f20483c': { src: `${BASE}/cream-polka-dot-slit-skort.mp4`, poster: `${BASE}/cream-polka-dot-slit-skort.webp` },
  // 032 Black Polka-Dot A-Line Mini Skirt
  'f9e692ce-c96c-4e15-87d4-05707343fa4b': { src: `${BASE}/black-polka-dot-a-line-skirt.mp4`, poster: `${BASE}/black-polka-dot-a-line-skirt.webp` },
};

export function videoForProduct(product: { id?: string; baseProductId?: string }): ProductVideo | null {
  const id = String(product.baseProductId || product.id || '');
  return PRODUCT_VIDEOS[id] || null;
}
