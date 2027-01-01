import type { CartItem, Product } from '../types';

const KEY = 'cippy.stripe-bag.v1';
type Line = {
  id: string;
  base: string;
  color?: string;
  preorder: boolean;
  size: CartItem['selectedSize'];
  quantity: number;
};
type Snapshot = { order: string; lines: Line[]; gift: boolean };

const validOrder = (value: unknown): value is string =>
  typeof value === 'string' && /^[1-9]\d{4,15}$/.test(value);

// One outbound Stripe checkout per tab. Never serialize a customer or payment payload.
export function saveStripeBag(order: string, items: CartItem[], gift: boolean) {
  try {
    sessionStorage.removeItem(KEY);
    if (!validOrder(order) || !items.length) return;
    const lines = items.map(({ product, selectedSize, quantity }) => ({
      id: product.id, base: product.baseProductId || product.id,
      color: product.selectedColor, preorder: !!product.isPreorder,
      size: selectedSize, quantity,
    }));
    sessionStorage.setItem(KEY, JSON.stringify({ order, lines, gift }));
  } catch { /* Private browsing may disable storage. Never restart checkout. */ }
}

function snapshot(): Snapshot | null {
  try {
    const bag = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (!validOrder(bag?.order) || typeof bag.gift !== 'boolean' ||
        !Array.isArray(bag.lines) || !bag.lines.length) return null;
    const seen = new Set<string>();
    for (const line of bag.lines) {
      if (![line.id, line.base, line.size].every(v => typeof v === 'string' && v.length > 0 && v.length <= 256) ||
          (line.color !== undefined && typeof line.color !== 'string') ||
          typeof line.preorder !== 'boolean' || !Number.isSafeInteger(line.quantity) || line.quantity < 1) return null;
      const key = JSON.stringify([line.id, line.size]);
      if (seen.has(key)) return null;
      seen.add(key);
    }
    return bag;
  } catch { return null; }
}

export function readStripeBag() {
  const params = new URLSearchParams(window.location.search);
  const checkout = params.get('checkout');
  const state = window.history.state;
  const bag = snapshot();
  if (!bag) return null;
  if (checkout === 'cancelled') return bag;
  const order = checkout ? params.get('order') : state?.cippyReturn?.orderId ?? state?.cippyBag;
  return order === bag.order ? bag : null;
}

export function restoreSelections(bag: Snapshot | null, catalog: Product[]): CartItem[] {
  if (!bag) return [];
  const items: CartItem[] = [];
  for (const line of bag.lines) {
    const product = catalog.find(p => p.id === line.base);
    if (!product) continue;
    items.push({
      product: { ...product, id: line.id, baseProductId: line.base,
        selectedColor: line.color, isPreorder: line.preorder,
        imageUrl: (line.color && product.color_images?.[line.color]) || product.imageUrl },
      selectedSize: line.size, quantity: line.quantity,
    });
  }
  return items;
}

export function forgetStripeBag(order: string) {
  try {
    if (snapshot()?.order === order) sessionStorage.removeItem(KEY);
  } catch { /* Storage may be unavailable. */ }
}
