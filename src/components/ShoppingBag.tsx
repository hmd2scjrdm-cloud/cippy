import { useSiteConfig } from '../lib/siteConfig';
import React from 'react';
import { CartItem } from '../types';
import { X, ShoppingBag, Trash2, ArrowRight, Gift } from 'lucide-react';
import { sizeLabel } from '../lib/productLocalization';
import { hasDec12BatchItem, isDec12BatchProduct } from '../lib/vol01Dispatch';

interface ShoppingBagProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, size: 'S' | 'M', change: number) => void;
  onRemoveItem: (productId: string, size: 'S' | 'M') => void;
  onClearCart: () => void;
  lang: 'en' | 'zh';
  currentUser: any; // Supabase auth user
  userProfile?: { points: number; total_spent: number; tier: string } | null;
  onRefreshProfileAndOrders?: () => void;
  giftBoxTopup: boolean;
  onToggleGiftBoxTopup: (checked: boolean) => void;
  onProceedToCheckout: () => void;
}

export default function ShoppingBagDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  lang,
  giftBoxTopup,
  onToggleGiftBoxTopup,
  onProceedToCheckout
}: ShoppingBagProps) {
  const siteConfig = useSiteConfig();
  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);

  const shippingThreshold = siteConfig.freeShippingMin;
  const isFreeShipping = subtotal >= shippingThreshold;
  const shippingCost = isFreeShipping ? 0 : siteConfig.shippingWest;
  const giftBoxFee = giftBoxTopup ? 10 : 0;
  const grandTotal = subtotal + shippingCost + giftBoxFee;
  const gapToFreeShipping = shippingThreshold - subtotal;
  const hasPreorder = cartItems.some(item => item.product.isPreorder);
  const hasReadyStock = cartItems.some(item => !item.product.isPreorder);

  const tx = (en: string, zh: string) => (lang === 'zh' ? zh : en);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans">
      {/* Soft overlay */}
      <div
        className="absolute inset-0 bg-zinc-950/20 backdrop-blur-xs transition-opacity duration-300"
        onClick={onClose}
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10">
        <div className="w-screen max-w-md bg-[#FFFDFB] shadow-2xl flex flex-col border-l border-[#E7DDD6]">

          {/* Drawer Header */}
          <div className="px-4 sm:px-6 py-5 border-b border-[#E7DDD6] flex items-center justify-between bg-[#F7F3EC]">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#9E6F76]" />
              <h2 className="text-lg font-serif font-semibold text-[#392A27]">
                {tx("Your Shopping Bag", "购物袋")}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-[#EEDDE0]/60 text-[#705F5B] hover:text-[#392A27] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">

            {cartItems.length === 0 ? (
              /* Empty state */
              <div className="text-center py-16 space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#FAF6F4] border border-[#E7DDD6] mx-auto flex items-center justify-center">
                  <ShoppingBag className="w-8 h-8 text-[#C99FA5]" />
                </div>
                <div className="space-y-1">
                  <p className="text-[#392A27] font-serif font-medium text-sm">{tx("Your shopping bag is empty.", "购物袋还是空的")}</p>
                  <p className="text-xs text-[#8A7773] font-sans">{tx("Let's add some lovely Korean styles inside!", "先去逛逛款式，挑一件喜欢的加进来吧。")}</p>
                </div>
                <button
                  onClick={onClose}
                  className="px-5 py-2.5 bg-[#392A27] hover:bg-[#4D3A36] text-[#F7F3EC] rounded-xl text-xs font-semibold font-sans transition-all cursor-pointer"
                >
                  {tx("Explore Collections", "去逛逛")}
                </button>
              </div>
            ) : (
              /* Item list */
              <div className="space-y-4">
                {/* Free shipping progress bar */}
                <div className="bg-[#FAF6F4] rounded-xl p-3.5 border border-[#E7DDD6] space-y-2">
                  <div className="flex justify-between text-[11px] font-sans">
                    <span className="text-[#392A27] font-medium">
                      {isFreeShipping
                        ? tx("Free shipping unlocked across Malaysia!", "已享全马免邮！")
                        : tx(`RM ${gapToFreeShipping.toFixed(2)} more to unlock free shipping across Malaysia.`, `还差 RM ${gapToFreeShipping.toFixed(2)} 即可享全马免邮。`)}
                    </span>
                    <span className="font-mono text-[#9E6F76] font-bold">
                      RM {subtotal} / {shippingThreshold}
                    </span>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full h-1.5 bg-[#EEDDE0] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#C99FA5] transition-all duration-500"
                      style={{ width: `${Math.min(100, (subtotal / shippingThreshold) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Item List */}
                <div className="space-y-3 divide-y divide-[#EDE4DC]">
                  {cartItems.map((item, idx) => (
                    <div
                      key={`${item.product.id}-${item.selectedSize}`}
                      className={`flex items-center gap-4 py-3 ${idx > 0 ? 'border-t border-[#E7DDD6]' : ''}`}
                    >
                      {/* Product Image Thumbnail / Fallback SVG */}
                      <div className="w-14 h-18 rounded-lg overflow-hidden bg-[#F7F3EC] flex items-center justify-center shrink-0 border border-[#E7DDD6]">
                        {item.product.imageUrl ? (
                          <img src={item.product.imageUrl} alt={item.product.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          item.product.svgPath && (
                            <svg viewBox="0 0 100 100" fill="none" className="w-9 h-9" style={{ color: item.product.color }}>
                              <path d={item.product.svgPath} fill="currentColor" />
                            </svg>
                          )
                        )}
                      </div>

                      {/* Name & details */}
                      <div className="flex-1 space-y-0.5 min-w-0">
                        <h4 className="text-xs font-sans font-semibold text-[#392A27] truncate leading-tight">
                          {tx(item.product.name, item.product.cnName)}
                        </h4>
                        <p className="text-[10px] font-serif text-[#9E6F76] truncate">
                          {tx(item.product.cnName, item.product.name)}
                        </p>
                        <p className="text-[10px] font-mono text-[#8A7773]">
                          {tx("Size:", "尺码:")} <strong className="text-[#392A27]">{sizeLabel(item.selectedSize, lang)}</strong>
                        </p>
                        {item.product.isPreorder ? (
                          <p className="text-[10px] font-semibold text-[#9E6F76]">
                            {tx('Preorder · 7–21 working days', '预购 · 预计 7–21 个工作日')}
                          </p>
                        ) : isDec12BatchProduct(item.product) && (
                          <p className="text-[10px] font-semibold text-[#9E6F76]">
                            {tx('Vol. 01 · Please confirm dispatch with us', 'Vol. 01 · 发货时间请向客服确认')}
                          </p>
                        )}
                      </div>

                      {/* Quantity selector & price */}
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className="text-xs font-mono font-bold text-[#392A27]">
                          RM {item.product.price * item.quantity}
                        </span>

                        <div className="flex items-center border border-[#E7DDD6] rounded-md overflow-hidden bg-[#FFFDFB]">
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, item.selectedSize, -1)}
                            className="px-2 py-0.5 text-xs text-[#705F5B] hover:bg-[#FAF6F4] cursor-pointer"
                          >
                            -
                          </button>
                          <span className="px-2 text-xs font-mono font-semibold text-[#392A27] bg-[#FAF6F4]">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQuantity(item.product.id, item.selectedSize, 1)}
                            className="px-2 py-0.5 text-xs text-[#705F5B] hover:bg-[#FAF6F4] cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        <button
                          onClick={() => onRemoveItem(item.product.id, item.selectedSize)}
                          className="text-[10px] text-[#8A7773] hover:text-[#392A27] font-sans mt-0.5 flex items-center gap-0.5 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" /> {tx("Remove", "移除")}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Luxury Gift wrap Top-up Option */}
                <div className="border-t border-[#E7DDD6] pt-4">
                  <label className="flex items-center gap-3 p-3 bg-[#FAF6F4] rounded-xl border border-[#E7DDD6] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={giftBoxTopup}
                      onChange={(e) => onToggleGiftBoxTopup(e.target.checked)}
                      className="accent-[#392A27] w-4 h-4 cursor-pointer"
                    />
                    <Gift className="w-4 h-4 text-[#9E6F76] shrink-0" />
                    <div className="flex-1 space-y-0.5">
                      <div className="flex justify-between items-center text-xs font-semibold text-[#392A27]">
                        <span>{tx("Signature Ribbon Gift Box (+ RM 10)", "定制丝带礼盒包装 (+ RM 10)")}</span>
                      </div>
                      <p className="text-[10px] text-[#8A7773] leading-normal">
                        {tx("Includes cream keepsake box, scented tissue paper, and hand-tied dusty rose ribbon.", "包含奶油白定制礼盒、香氛雪梨纸和手工缎带。")}
                      </p>
                    </div>
                  </label>
                </div>

              </div>
            )}
          </div>

          {/* Drawer Footer (Only when not empty) */}
          {cartItems.length > 0 && (
            <div className="p-4 sm:p-6 border-t border-[#E7DDD6] bg-[#F7F3EC] space-y-4">

              {/* Cost calculation */}
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-[#705F5B]">
                  <span>{tx("Bag Subtotal:", "小计:")}</span>
                  <span className="font-mono text-[#392A27]">RM {subtotal}.00</span>
                </div>
                {giftBoxTopup && (
                  <div className="flex justify-between text-[#705F5B]">
                    <span>{tx("Luxury Gift Wrapping:", "礼盒包装:")}</span>
                    <span className="font-mono text-[#392A27]">RM 10.00</span>
                  </div>
                )}
                <div className="flex justify-between text-[#705F5B]">
                  <span>{tx("Malaysian Shipping:", "运费:")}</span>
                  <span className="font-mono text-[#392A27]">
                    {isFreeShipping ? tx("FREE", "免邮") : `RM ${shippingCost}.00`}
                  </span>
                </div>
                <div className="flex justify-between items-end border-t border-[#E7DDD6] pt-2 text-sm">
                  <span className="font-serif font-semibold text-[#392A27]">{tx("Total Charged:", "合计:")}</span>
                  <span className="font-mono text-xl font-bold text-[#392A27]">RM {grandTotal}.00</span>
                </div>
              </div>

              <div className="rounded-lg border border-[#E7DDD6] bg-[#FFFDFB] px-3 py-2 text-[10px] leading-relaxed text-[#705F5B]">
                {(() => {
                  const hasDec12 = hasDec12BatchItem(cartItems);
                  if (hasPreorder) {
                    return hasReadyStock
                      ? tx(
                          `This bag contains ready-stock${hasDec12 ? ' (please confirm Vol. 01 dispatch with us)' : ''} and preorder items (7-21 working days); they may ship together. West MY RM${siteConfig.shippingWest}, East MY RM${siteConfig.shippingEast}.`,
                          `购物袋包含现货${hasDec12 ? '（Vol. 01 发货时间请向客服确认）' : ''}与预购商品（预计 7–21 个工作日），可能会合并寄出。西马 RM${siteConfig.shippingWest}，东马 RM${siteConfig.shippingEast}。`
                        )
                      : tx(
                          `This is a preorder bag. Expected dispatch is 7-21 working days after payment. West MY RM${siteConfig.shippingWest}, East MY RM${siteConfig.shippingEast}.`,
                          `此购物袋全为预购商品，预计付款后 7–21 个工作日发货。西马 RM${siteConfig.shippingWest}，东马 RM${siteConfig.shippingEast}。`
                        );
                  }
                  if (hasDec12) {
                    return tx(
                      `Please confirm the Vol. 01 dispatch date with us on WhatsApp. Shipping shown here uses West MY RM${siteConfig.shippingWest} (Sabah/Sarawak/Labuan RM${siteConfig.shippingEast}).`,
                      `Vol. 01 商品的发货时间请 WhatsApp 向客服确认。运费先按西马 RM${siteConfig.shippingWest} 显示，结账选 Sabah/Sarawak/Labuan 会更新为 RM${siteConfig.shippingEast}。`
                    );
                  }
                  return tx(
                    `Shipping shown here uses the West Malaysia rate. Sabah, Sarawak and Labuan update to RM${siteConfig.shippingEast} after you select your state. Ready stock dispatches in 1-3 working days.`,
                    `此处先按西马 RM${siteConfig.shippingWest} 显示；结账选择 Sabah、Sarawak 或 Labuan 后会自动更新为 RM${siteConfig.shippingEast}。现货于付款后 1–3 个工作日内发货。`
                  );
                })()}
              </div>

              {/* Action buttons */}
              <button
                onClick={onProceedToCheckout}
                className="w-full bg-[#392A27] hover:bg-[#4D3A36] text-[#F7F3EC] font-sans font-semibold text-xs py-3 rounded-xl transition-all duration-300 flex items-center justify-center gap-1.5 shadow-sm hover:shadow-md cursor-pointer"
              >
                <span>{tx("Proceed to Secure Checkout", "去结账")}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[10px] text-[#8A7773] text-center leading-normal">
                {tx("Secure SSL checkout with Cippy. Safe transit and perfect presentation.", "安全加密结账 · 双层防皱仔细包装寄出。")}
              </p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
