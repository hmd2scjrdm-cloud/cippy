// Vol. 01 launch batch (SKUs 021-026). The special "ships before 12.12" date has passed, so these
// items now follow the normal ready-stock / preorder timing. Flip VOL01_SPECIAL_DISPATCH back on only
// with a newly confirmed date (and update the wording that uses it).
const VOL01_SPECIAL_DISPATCH = false;
const VOL01_BATCH_SKUS = new Set(['021', '022', '023', '024', '025', '026']);
const VOL01_BATCH_IDS = new Set([
  '6bf5126c-0a1b-43c6-b3da-96f722a5fe11', // 021
  'ef851903-9977-44f3-bbeb-8d8dc28ef845', // 022
  '2b6df369-47ec-4d92-99ac-c5f138e6b7bd', // 023
  '38f421b2-e82d-4732-ab74-fa338e915d07', // 024
  '33ae189c-3962-4b31-b5b5-65971e6b9cb1', // 025
  '19b28dbd-ccc4-45fe-8a12-9e5918cbefcd', // 026
]);

export function isDec12BatchProduct(product?: { id?: string; baseProductId?: string; sku?: string } | null): boolean {
  if (!VOL01_SPECIAL_DISPATCH || !product) return false;
  if (product.sku && VOL01_BATCH_SKUS.has(String(product.sku).trim())) return true;
  const rawId = String(product.baseProductId || product.id || '').trim();
  for (const id of VOL01_BATCH_IDS) {
    if (rawId === id || rawId.startsWith(`${id}-`)) return true;
  }
  return false;
}

export function hasDec12BatchItem(cartItems: { product: any }[]): boolean {
  return Array.isArray(cartItems) && cartItems.some((item) => !item.product?.isPreorder && isDec12BatchProduct(item.product));
}
