import React, { useState } from 'react';
import { Product } from '../types';
import { autoSelectedColor, isNoColor, shouldShowColorPicker } from '../lib/productColors';
import { useSiteConfig } from '../lib/siteConfig';
import StockAlertBox from './StockAlertBox';
import SizeRequestBox from './SizeRequestBox';
import { X, ShoppingBag, Heart, Check, Sparkles, Scale, BookOpen, AlertCircle, Truck, RefreshCw, ArrowLeft } from 'lucide-react';
import { getPriceTier } from '../lib/priceTier';
import { sizeLabel, specLabel } from '../lib/productLocalization';
import { trackProductView } from '../lib/productAnalytics';
import { STOCK_LABEL, stockStatus } from '../lib/seoShared.js';
import { videoForProduct } from '../lib/productVideos';
import { supabase } from '../lib/supabase';
import { opt } from '../lib/optimizeImage';
import { isDec12BatchProduct } from '../lib/vol01Dispatch';

type DetailCopy = { url: string; zh?: { label?: string; headline?: string; explanation?: string; points?: string }; en?: { label?: string; headline?: string; explanation?: string; points?: string } };

interface ProductDetailModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
  onAddProductToCart: (product: Product, size: 'S' | 'M') => void;
  lang: 'en' | 'zh';
  isWishlisted: boolean;
  onToggleWishlist: (product: Product) => void;
  allProducts?: Product[];
  onSelectProduct?: (product: Product) => void;
}

// Body range our S–M / Freesize pieces are cut for (kg / cm). Above it the Sizing Fairy won't recommend a size.
const SIZE_FAIRY_MAX_WEIGHT_KG = 60;
const SIZE_FAIRY_MAX_HEIGHT_CM = 170;

// product.sizes may be plain strings (['S','M']) or, for color-variant products set up in the
// admin product manager, per-color/size stock entries like {size, color, stock}.
function isColorSizeEntry(sizes: unknown): sizes is { size: string; color: string; stock?: number; preorder?: boolean }[] {
  return Array.isArray(sizes) && sizes.length > 0 && typeof sizes[0] === 'object' && sizes[0] !== null && 'color' in (sizes[0] as object);
}

// Unique color names configured for this product in the admin panel (empty if none = no color choice needed)
function getColorOptions(sizes: unknown): string[] {
  if (!isColorSizeEntry(sizes)) return [];
  return Array.from(new Set(sizes.map(s => s.color).filter(Boolean)));
}

// Sizes available for the given color (or all sizes if no color selected yet / not a color product)
function getSizesForColor(sizes: unknown, color: string | null): ('S' | 'M')[] {
  if (!Array.isArray(sizes) || sizes.length === 0) return ['S', 'M'];
  if (!isColorSizeEntry(sizes)) {
    const labels = Array.from(new Set(sizes.filter((s: any) => typeof s === 'string'))) as ('S' | 'M')[];
    return labels.length > 0 ? labels : ['S', 'M'];
  }
  const filtered = color ? sizes.filter(s => s.color === color) : sizes;
  const labels = Array.from(new Set(filtered.map(s => s.size).filter(Boolean))) as ('S' | 'M')[];
  return labels;
}

function isPreorderSelection(sizes: unknown, color: string | null, size: string | null): boolean {
  if (!isColorSizeEntry(sizes) || !color || !size) return false;
  const entry = sizes.find(s => s.color === color && s.size === size);
  return Boolean(entry && Number(entry.stock || 0) <= 0);
}

function colorLabel(color: string, lang: 'en' | 'zh'): string {
  const enMap: Record<string, string> = {
    '白色': 'White', '黑色': 'Black', '粉色': 'Pink', '灰色': 'Grey',
    '白色裙子': 'White', '粉色裙子': 'Pink', '黑色短裤': 'Black', '灰色短裤': 'Grey',
    '白色上衣': 'White', '棕色上衣': 'Brown', '图片色': 'As shown',
    '奶白色': 'Milk White', '柔粉色': 'Muted Pink', '轮廓款': 'Outline', '爱心款': 'Sweet Heart'
  };
  const zhMap: Record<string, string> = {
    'White': '白色', 'Black': '黑色', 'Pink': '粉色', 'Grey': '灰色', 'Brown': '棕色',
    'As shown': '图片色', 'Milk White': '奶白色', 'Muted Pink': '柔粉色',
    'Outline': '轮廓款', 'Sweet Heart': '爱心款'
  };
  return lang === 'zh' ? (zhMap[color] || color) : (enMap[color] || color);
}

export default function ProductDetailModal({
  product,
  isOpen,
  onClose,
  onAddProductToCart,
  lang,
  isWishlisted,
  onToggleWishlist,
  allProducts = [],
  onSelectProduct,
}: ProductDetailModalProps) {
  const siteConfig = useSiteConfig();
  const tx = (en: string, zh: string) => (lang === 'zh' ? zh : en);
  const colorOptions = getColorOptions(product.sizes);
  const isColorProduct = colorOptions.length > 0;
  const showColorPicker = shouldShowColorPicker(colorOptions);
  const [selectedColor, setSelectedColor] = useState<string | null>(autoSelectedColor(colorOptions));
  const availableSizes = getSizesForColor(product.sizes, selectedColor);
  const [selectedSize, setSelectedSize] = useState<'S' | 'M' | null>(availableSizes.length === 1 ? availableSizes[0] : null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [detailCopy, setDetailCopy] = useState<DetailCopy[]>([]);
  const [addedToCart, setAddedToCart] = useState(false);
  const [selectionRequiredHint, setSelectionRequiredHint] = useState<string | null>(null);
  const selectedIsPreorder = isColorProduct
    ? isPreorderSelection(product.sizes, selectedColor, selectedSize)
    : Number(product.stock || 0) <= 0;
  const sizeGuide = Array.isArray(product.sizeGuide) ? product.sizeGuide.filter(row => row?.size) : [];
  const sizeMeasurements = [
    ['bust', tx('Bust', '胸围')], ['shoulder', tx('Shoulder', '肩宽')],
    ['waist', tx('Waist', '腰围')], ['hip', tx('Hip', '臀围')],
    ['thigh', tx('Thigh', '腿围')], ['length', tx('Length', '衣长')],
    ['pants', tx('Pants', '裤长')], ['skirt', tx('Skirt', '裙长')],
    ['sleeve', tx('Sleeve', '袖长')]
  ] as const;
  const populatedMeasurements = sizeMeasurements.filter(([key]) => sizeGuide.some(row => row[key] != null));

  // Opening another product: reset active photo index and auto-pick lone colour
  React.useEffect(() => {
    setActiveImageIndex(0);
    setSelectedColor(autoSelectedColor(colorOptions));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  React.useEffect(() => {
    if (isOpen) trackProductView(product.baseProductId || product.id);
  }, [isOpen, product.id, product.baseProductId]);

  React.useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setDetailCopy([]);
    supabase.from('settings').select('value').eq('key', `product_detail_${product.baseProductId || product.id}`).maybeSingle()
      .then(({ data }) => {
        if (!active) return;
        try {
          const parsed = JSON.parse(data?.value || '[]');
          setDetailCopy(Array.isArray(parsed) ? parsed.filter((entry: DetailCopy) => entry?.url) : []);
        } catch { setDetailCopy([]); }
      });
    return () => { active = false; };
  }, [isOpen, product.id, product.baseProductId]);

  // Auto-pick the size when a color leaves only one option; clear it if it's no longer valid
  React.useEffect(() => {
    if (availableSizes.length === 1) {
      setSelectedSize(availableSizes[0]);
    } else if (selectedSize && !availableSizes.includes(selectedSize)) {
      setSelectedSize(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedColor]);

  // Sizing Fairy Calculator State
  const [height, setHeight] = useState<string>("");
  const [weight, setWeight] = useState<string>("");
  const [calcResult, setCalcResult] = useState<{
    size: 'S' | 'M' | null; // null = outside the range our S–M pieces are cut for
    fitEn: string;
    fitZh: string;
  } | null>(null);

  if (!isOpen) return null;

  // Compile all images (primary image + extra images)
  const allImages = [
    product.imageUrl,
    ...(product.images || []),
    ...(product.detailImages || [])
  ].filter(Boolean) as string[];
  // Gallery: the try-on clip (if this product has one) sits in 2nd place; all photos stay as they were.
  const productVideo = videoForProduct(product);
  const gallery: ({ type: 'image'; src: string } | { type: 'video'; src: string; poster: string })[] = allImages.map(src => ({ type: 'image' as const, src }));
  if (productVideo) gallery.splice(Math.min(1, gallery.length), 0, { type: 'video', ...productVideo });
  const activeItem = gallery[activeImageIndex] || gallery[0];

  const handleAddToCart = () => {
    if (!selectedSize) {
      setSelectionRequiredHint(tx('Please select a size', '请先选择尺码'));
      setTimeout(() => setSelectionRequiredHint(null), 1500);
      return;
    }
    if (isColorProduct && !selectedColor) {
      setSelectionRequiredHint(tx('Please select a color', '请先选择颜色'));
      setTimeout(() => setSelectionRequiredHint(null), 1500);
      return;
    }
    let finalProduct = { ...product, isPreorder: selectedIsPreorder };
    if (isColorProduct && selectedColor && isNoColor(selectedColor)) {
      // No colour choice: keep the product as is, but still record the colour so stock is deducted per size.
      finalProduct = { ...product, selectedColor, isPreorder: selectedIsPreorder };
    } else if (isColorProduct && selectedColor) {
      const slug = selectedColor.toLowerCase().replace(/\s+/g, '-');
      finalProduct = {
        ...product,
        id: `${product.id}-${slug}`,
        baseProductId: product.baseProductId || product.id,
        selectedColor,
        isPreorder: selectedIsPreorder,
        name: `${product.name} - ${colorLabel(selectedColor, 'en')}`,
        cnName: `${product.cnName} - ${colorLabel(selectedColor, 'zh')}`,
        imageUrl: product.color_images?.[selectedColor] || product.imageUrl,
      };
    }
    onAddProductToCart(finalProduct, selectedSize);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleCalculateSize = (e: React.FormEvent) => {
    e.preventDefault();
    const h = parseFloat(height);
    const w = parseFloat(weight);
    if (isNaN(h) || isNaN(w) || h <= 0 || w <= 0) return;

    // Premium Korean drape-fit calculation logic
    // Small (S) is recommended for smaller frames, Medium (M) is recommended for standard frames
    let recommendedSize: 'S' | 'M' = 'S';
    let fitEn = "";
    let fitZh = "";

    // Our pieces are cut for S–M (and Freesize). Beyond this range a recommendation would be a guess, so say so.
    if (w > SIZE_FAIRY_MAX_WEIGHT_KG || h > SIZE_FAIRY_MAX_HEIGHT_CM) {
      setCalcResult({
        size: null,
        fitEn: "Your numbers are above the range our S–M pieces are cut for, so this item may fit snug. Please compare the garment measurements with your own, or ask WhatsApp support before ordering.",
        fitZh: "你的身高体重超出了我们 S–M 款式的常规适穿范围，这件可能会偏紧。下单前请对照商品实测尺寸和你自己的尺寸，或先联系 WhatsApp 客服。"
      });
      return;
    }
    if (h > 163 || w > 52) {
      recommendedSize = 'M';
      fitEn = "M is the closer starting point based on height and weight. Please compare the garment measurements before ordering.";
      fitZh = "根据身高与体重，M 码是较接近的起点。下单前请继续对照商品实测尺寸。";
    } else {
      recommendedSize = 'S';
      fitEn = "S is the closer starting point based on height and weight. Please compare the garment measurements before ordering.";
      fitZh = "根据身高与体重，S 码是较接近的起点。下单前请继续对照商品实测尺寸。";
    }

    setCalcResult({
      size: recommendedSize,
      fitEn,
      fitZh
    });
  };

  // Season shown to shoppers; it follows the product's series exactly like the Summer/Winter filters.
  const seasonLabel = /winter|冬/i.test(product.series || '') ? tx('Winter', '冬季') : tx('Summer', '夏季');

  return (
    <div className="cippy-product-detail fixed inset-0 z-50 overflow-y-auto bg-[#FFFDFB] sm:flex sm:items-center sm:justify-center sm:bg-zinc-950/40 sm:p-6 sm:backdrop-blur-md" role="dialog" aria-modal="true">
      {/* Desktop: click outside to close */}
      <div className="absolute inset-0 hidden sm:block" onClick={onClose} />

      {/* Main Container */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col bg-[#FFFDFB] pt-14 animate-fade-in sm:max-w-4xl sm:overflow-hidden sm:rounded-[24px] sm:border sm:border-[#E7DDD6] sm:pt-0 sm:shadow-2xl md:max-h-[85vh] md:flex-row">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label={tx('Close product details', '关闭商品详情')}
          className="fixed left-0 right-0 top-0 z-20 flex items-center gap-2 border-b border-[#E7DDD6] bg-[#FFFDFB]/95 px-4 py-3 text-[14px] text-[#392A27] backdrop-blur-sm sm:absolute sm:left-auto sm:right-4 sm:top-4 sm:rounded-full sm:border sm:p-2"
        >
          <ArrowLeft className="w-5 h-5 sm:hidden" />
          <X className="hidden w-5 h-5 sm:block" />
          <span className="sm:hidden">{tx('Back', '返回')}</span>
        </button>

        {/* Left Side: Images Gallery */}
        <div className="w-full md:w-1/2 bg-[#FAF6F4] p-0 pb-3 sm:p-6 flex flex-col md:max-h-full md:overflow-y-auto md:border-r md:border-[#E7DDD6]">
          <div className="space-y-4">
            {/* Primary Image Viewer */}
            <div className="aspect-[3/4] w-full overflow-hidden bg-[#F7F3EC] sm:rounded-2xl sm:border sm:border-[#E7DDD6] relative flex items-center justify-center">
              {activeItem?.type === 'video' ? (
                // Mounted only after the shopper picks the clip; unmounting on any other choice stops playback.
                <video
                  key={activeItem.src}
                  src={activeItem.src}
                  poster={activeItem.poster}
                  preload="metadata"
                  playsInline
                  muted
                  controls
                  aria-label={tx(`Try-on video: ${product.name}`, `上身视频：${product.cnName || product.name}`)}
                  className="w-full h-full object-contain bg-[#1f1715]"
                />
              ) : allImages.length > 0 ? (
                <img loading="lazy" decoding="async"
                  src={activeItem?.type === 'image' ? activeItem.src : allImages[0]}
                  alt={lang === 'zh' ? `${product.cnName} - Cippy 马来西亚韩系女装` : `${product.name} - Cippy Malaysia`}
                  className="w-full h-full object-cover animate-fade-in"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="text-4xl text-[#C99FA5]">🎀</div>
              )}
              
              {product.series && (
                <span className="absolute top-4 left-4 bg-[#FFFDFB]/90 backdrop-blur-xs px-2.5 py-1 rounded-full text-[9px] font-sans tracking-widest text-[#9E6F76] uppercase font-bold border border-[#E7DDD6]">
                  {seasonLabel}
                </span>
              )}
            </div>

            {/* Thumbnail Navigation */}
            {gallery.length > 1 && (
              <div className="flex gap-2 overflow-x-auto px-4 pb-1 sm:px-0 scrollbar-thin">
                {gallery.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    aria-label={item.type === 'video'
                      ? tx(`Play try-on video of ${product.name}`, `播放${product.cnName || product.name}上身视频`)
                      : tx(`Show photo ${idx + 1} of ${product.name}`, `查看${product.cnName || product.name}第 ${idx + 1} 张图`)}
                    aria-pressed={activeImageIndex === idx}
                    className={`relative w-14 h-18 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                      activeImageIndex === idx ? 'border-[#392A27] scale-95' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={item.type === 'video' ? item.poster : item.src} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    {item.type === 'video' && (
                      <span aria-hidden className="absolute inset-0 flex items-center justify-center bg-black/20">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#392A27]">
                          <svg viewBox="0 0 24 24" className="ml-0.5 h-3.5 w-3.5" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
                        </span>
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Styling note: only when this product has its own (set in the admin) */}
          {product.stylingNote && (
            <div className="hidden md:flex items-start gap-2.5 bg-[#FFFDFB] rounded-xl p-3 border border-[#E7DDD6] text-[10px] text-[#705F5B] leading-relaxed mt-4">
              <Sparkles className="w-4 h-4 text-[#C99FA5] shrink-0" />
              <div>
                <strong className="text-[#392A27]">{tx("Styling note:", "穿搭建议：")}</strong>
                {" "}{product.stylingNote}
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Details & Interaction */}
        <div className="w-full md:w-1/2 p-5 sm:p-8 flex flex-col space-y-6 pb-16 sm:pb-8 md:max-h-full md:overflow-y-auto">
          <div className="order-1 space-y-5">
            {/* Title Block: name, price and real stock first */}
            <div className="space-y-1.5 border-b border-[#E7DDD6] pb-4">
              <span className="block pr-11 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9E6F76]">{seasonLabel}{product.series ? ` · ${product.series}` : ''}</span>
              <h1 className="pr-11 font-sans text-[20px] sm:text-[22px] font-semibold text-[#392A27] leading-snug">
                {tx(product.name, product.cnName)}
              </h1>
              <p className="cippy-detail-price font-sans text-[18px] font-semibold text-[#392A27]">RM {Number(product.price).toFixed(2)}</p>
              <p className={`font-sans text-[13px] font-medium ${stockStatus(product) === 'InStock' ? 'text-emerald-700' : 'text-[#9E6F76]'}`}>{STOCK_LABEL[stockStatus(product) as keyof typeof STOCK_LABEL][lang === 'zh' ? 'zh' : 'en']}</p>
              {tx(product.description, product.cnDescription) && (
                <p className="pt-1 text-[14px] leading-relaxed text-[#5b4a46]">
                  {tx(product.description, product.cnDescription)}
                </p>
              )}
            </div>

            {/* Specification Checklist */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[12px] text-[#705F5B] font-sans border-b border-[#E7DDD6] pb-4">
              {/* Only specs that were actually filled in are shown — nothing is guessed. */}
              {product.fabric && (
                <div>
                  <span className="text-[#705F5B] font-sans">{tx("FABRIC:", "面料:")}</span>
                  <strong className="text-zinc-700 ml-1">{specLabel(product.fabric, lang)}</strong>
                </div>
              )}
              {product.clothingType && (
                <div>
                  <span className="text-[#705F5B] font-sans">{tx("FIT:", "版型:")}</span>
                  <strong className="text-zinc-700 ml-1">{specLabel(product.clothingType, lang)}</strong>
                </div>
              )}
              {product.care && (
                <div>
                  <span className="text-[#705F5B] font-sans">{tx("CARE:", "洗涤:")}</span>
                  <strong className="text-zinc-700 ml-1">{specLabel(product.care, lang)}</strong>
                </div>
              )}
              <div>
                <span className="text-[#705F5B] font-sans">{tx("STOCK:", "状态:")}</span>
                <strong className={`ml-1 ${!selectedIsPreorder && (product.stock || 0) > 0 ? 'text-emerald-600' : 'text-[#9E6F76]'}`}>
                  {(() => {
                    const inStockSizes = isColorProduct
                      ? availableSizes.filter(sz => !isPreorderSelection(product.sizes, selectedColor, sz))
                      : availableSizes;
                    if (selectedIsPreorder) {
                      return isColorProduct && selectedSize
                        ? tx('Out of stock / Preorder (7–21 working days)', '缺货 / 预购（7–21 个工作日发货）')
                        : tx('Preorder (ships in 7–21 working days)', '预购（预计 7–21 个工作日发货）');
                    }
                    if ((product.stock || 0) > 0 && inStockSizes.length > 0) {
                      return isDec12BatchProduct(product)
                        ? tx(`In stock (${inStockSizes.map(size => sizeLabel(size, lang)).join(', ')} · please confirm dispatch with us)`, `现货 (${inStockSizes.map(size => sizeLabel(size, lang)).join('、')} · 发货时间请向客服确认)`)
                        : tx(`In stock (${inStockSizes.map(size => sizeLabel(size, lang)).join(', ')})`, `现货 (${inStockSizes.map(size => sizeLabel(size, lang)).join('、')})`);
                    }
                    return tx('Preorder (ships in 7–21 working days)', '预购（预计 7–21 个工作日发货）');
                  })()}
                </strong>
              </div>
              {product.lining && (
                <div>
                  <span className="text-[#705F5B] font-sans">{tx("LINING:", "内衬:")}</span>
                  <strong className="text-zinc-700 ml-1">{specLabel(product.lining, lang)}</strong>
                </div>
              )}
              {product.stretch && (
                <div>
                  <span className="text-[#705F5B] font-sans">{tx("STRETCH:", "弹性:")}</span>
                  <strong className="text-zinc-700 ml-1">{specLabel(product.stretch, lang)}</strong>
                </div>
              )}
              {product.transparency && (
                <div>
                  <span className="text-[#705F5B] font-sans">{tx("SHEERNESS:", "透肤程度:")}</span>
                  <strong className="text-zinc-700 ml-1">{specLabel(product.transparency, lang)}</strong>
                </div>
              )}
            </div>
            <p className="text-[11px] text-[#705F5B] -mt-2 pr-10">
              {tx('Questions about fabric, lining or measurements?', '想了解面料、内衬或尺寸？')}{' '}
              <a href="https://wa.me/601120861073" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#9E6F76] underline underline-offset-2 hover:text-[#392A27]">
                {tx('Ask us on WhatsApp', '欢迎 WhatsApp 咨询')}
              </a>
            </p>

            {/* Colors selector (if applicable) */}
            {showColorPicker && (
              <div className="cippy-detail-options flex items-center justify-between text-xs font-sans pt-2 border-t border-[#E7DDD6] gap-2">
                <span className="text-[#705F5B] font-medium shrink-0">{tx("Choose Color:", "选择颜色:")}</span>
                <div className="flex gap-2 flex-wrap justify-end">
                  {colorOptions.map((col) => {
                    const swatchImg = product.color_images?.[col];
                    return (
                      <button
                        key={col}
                        type="button"
                        onClick={() => setSelectedColor(col)}
                        title={colorLabel(col, lang)}
                        className={`relative rounded-full border-2 transition-all cursor-pointer overflow-hidden flex items-center justify-center ${
                          selectedColor === col ? 'border-[#392A27]' : 'border-[#E7DDD6]'
                        } ${swatchImg ? 'w-7 h-7' : 'px-2.5 h-7 text-[10px] font-semibold whitespace-nowrap ' + (selectedColor === col ? 'text-[#392A27] bg-[#EEDDE0]' : 'text-[#705F5B]')}`}
                      >
                        {swatchImg ? (
                          <>
                            <img loading="lazy" decoding="async" src={swatchImg} alt={col} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            {selectedColor === col && (
                              <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                                <Check className="w-3.5 h-3.5 text-white" />
                              </span>
                            )}
                          </>
                        ) : colorLabel(col, lang)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sizes selector */}
            <div className="cippy-detail-options flex items-center justify-between text-xs font-sans pt-2">
              <span className="text-zinc-500 font-medium">{tx("Choose Size:", "选择尺码:")}</span>
              <div className="flex gap-2">
                {availableSizes.map((sz) => {
                  const szPreorder = isColorProduct && isPreorderSelection(product.sizes, selectedColor, sz);
                  return (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(sz)}
                      className={`px-3 min-w-[40px] h-8 rounded-lg font-sans font-semibold border transition-all cursor-pointer flex items-center justify-center gap-1 ${
                        selectedSize === sz
                          ? 'border-[#392A27] bg-[#392A27] text-[#F7F3EC]'
                          : 'border-[#E7DDD6] text-[#705F5B] hover:border-[#C99FA5] hover:text-[#392A27]'
                      }`}
                    >
                      <span>{sizeLabel(sz, lang)}</span>
                      {szPreorder && (
                        <span className={`font-sans text-[9px] font-normal ${selectedSize === sz ? 'text-[#EEDDE0]' : 'text-[#9E6F76]'}`}>
                          {tx('Out of stock / Preorder', '缺货 / 预购')}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="text-[10px] text-zinc-400 text-right -mt-3">
              {tx(
                `Offered in ${getSizesForColor(product.sizes, null).map(sz => sizeLabel(sz, lang)).join(' / ')} only · no larger sizes yet`,
                `本款只有 ${getSizesForColor(product.sizes, null).map(sz => sizeLabel(sz, lang)).join(' / ')} · 暂无更大尺码`
              )}
            </p>
              {sizeGuide.length > 0 && populatedMeasurements.length > 0 && (
                <div className="mt-3 rounded-xl border border-[#E7DDD6] bg-[#FAF6F4]/80 p-3 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-[#705F5B]">
                    <span className="font-semibold text-[#392A27] uppercase tracking-wider">{tx('Size Guide', '实测尺码表')}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#FFFDFB] border border-[#E7DDD6]">{tx('Unit: cm', '单位：cm')}</span>
                  </div>
                  <div className="rounded-lg bg-[#FFFDFB] border border-[#EDE4DC] px-2.5 py-1 overflow-x-auto">
                    <table className="min-w-full border-collapse text-center text-[12px]">
                      <thead>
                        <tr className="text-[#8A7773] border-b border-[#EDE4DC]">
                          <th className="py-1.5 pr-2 text-left text-[11px] font-medium uppercase tracking-wider">{tx('Size', '尺码')}</th>
                          {populatedMeasurements.map(([key, label]) => (
                            <th key={key} className="py-1.5 px-2 text-[11px] font-medium whitespace-nowrap">{label}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sizeGuide.map(row => (
                          <tr key={row.size} className="border-b border-[#F5EFEA] last:border-b-0 text-[#392A27]">
                            <th className="py-1.5 pr-2 text-left font-normal">
                              <span className="inline-flex items-center justify-center min-w-[24px] px-2 py-0.5 rounded-full bg-[#F7F3EC] border border-[#E7DDD6] text-[11px] font-sans font-semibold">
                                {sizeLabel(row.size, lang)}
                              </span>
                            </th>
                            {populatedMeasurements.map(([key]) => (
                              <td key={key} className="py-1.5 px-2 tabular-nums font-medium">{row[key] ?? '—'}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-[11px] text-[#705F5B]">{tx('Flat-lay measurement; allow 1–3cm difference.', '手工平铺测量，1–3cm 误差属正常范围。')}</p>
                </div>
              )}
              {(sizeGuide.length === 0 || populatedMeasurements.length === 0) && (
                <p className="text-[12px] leading-relaxed text-[#705F5B]">
                  {tx('Exact garment measurements are not recorded yet.', '此商品暂未录入实测尺寸。')}{' '}
                  <a href="https://wa.me/601120861073" target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2 text-[#9E6F76]">{tx('Ask us before ordering', '下单前向客服确认')}</a>
                </p>
              )}
            <SizeRequestBox productId={String(product.baseProductId || product.id)} lang={lang === 'zh' ? 'zh' : 'en'} />
            {selectedIsPreorder && selectedSize && (
              <StockAlertBox productId={String(product.baseProductId || product.id)} color={selectedColor || ''} size={selectedSize} lang={lang === 'zh' ? 'zh' : 'en'} />
            )}



          </div>

          <div className="order-2 space-y-5 sm:order-3">
            <div className="text-[11px] text-[#705F5B] bg-[#FAF6F4] border border-[#E7DDD6] px-3.5 py-2.5 space-y-1">
              <div className="flex items-start gap-2">
                <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A7680]" />
                <span>
                  {isDec12BatchProduct(product)
                    ? tx(`Please confirm dispatch with us · West MY RM${siteConfig.shippingWest} / East MY RM${siteConfig.shippingEast} (Free over RM${siteConfig.freeShippingMin})`, `发货时间请向客服确认 · 西马 RM${siteConfig.shippingWest} / 东马 RM${siteConfig.shippingEast}（满 RM${siteConfig.freeShippingMin} 免邮）`)
                    : selectedIsPreorder
                      ? tx(`Preorder ships in 7–21 working days · West MY RM${siteConfig.shippingWest} / East MY RM${siteConfig.shippingEast} (Free over RM${siteConfig.freeShippingMin})`, `预购 7–21 个工作日发货 · 西马 RM${siteConfig.shippingWest} / 东马 RM${siteConfig.shippingEast}（满 RM${siteConfig.freeShippingMin} 免邮）`)
                      : tx(`Ready stock ships in 1–3 working days · West MY RM${siteConfig.shippingWest} / East MY RM${siteConfig.shippingEast} (Free over RM${siteConfig.freeShippingMin})`, `现货 1–3 个工作日发货 · 西马 RM${siteConfig.shippingWest} / 东马 RM${siteConfig.shippingEast}（满 RM${siteConfig.freeShippingMin} 免邮）`)}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <RefreshCw className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A7680]" />
                <span>{tx('24h return/exchange window after delivery with unboxing video.', '收货后 24 小时内凭完整开箱视频可申请售后。')}</span>
              </div>
            </div>

            {/* Style Note — only when there's real copy, an empty
                block with quote marks and nothing between them reads as broken, not minimal */}
            {/\p{L}|\p{N}/u.test(tx(product.story, product.cnStory) || '') && (
              <div className="bg-[#FAF6F4] p-4 rounded-xl border border-[#EEDDE0] space-y-2">
                <div className="flex items-center gap-1.5 text-[10px] font-sans uppercase tracking-wider text-[#9A7680] font-bold">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{tx("Style Note", "穿搭手记")}</span>
                </div>
                <p className="text-[14px] text-[#5E4D4A] leading-relaxed">
                  "{tx(product.story, product.cnStory)}"
                </p>
              </div>
            )}

            <details className="border-t border-b border-[#E7DDD6] py-2.5 text-[11px] text-[#5E4D4A]">
              <summary className="cursor-pointer font-semibold text-[#392A27]">
                {tx('Full product and fit notes', '完整商品与版型说明')}
              </summary>
              <ul className="mt-3 list-disc space-y-1.5 pl-4 leading-relaxed">
                {(lang === 'zh' ? product.cnDetails : product.details).map((detail, index) => <li key={index}>{detail}</li>)}
              </ul>
              <a href="https://wa.me/601120861073" target="_blank" rel="noreferrer" className="mt-3 inline-flex font-semibold text-[#9A7680] underline">
                {tx('Ask about sizing on WhatsApp', '通过 WhatsApp 询问尺码')}
              </a>
            </details>

            {detailCopy.filter(entry => entry.zh?.headline && entry.en?.headline).length > 0 && (
              <section className="space-y-5 border-t border-[#E7DDD6] pt-5">
                <h3 className="text-base font-semibold text-[#392A27]">{tx('The details', '细节看这里')}</h3>
                {detailCopy.filter(entry => entry.zh?.headline && entry.en?.headline).map((entry, index) => {
                  const copy = lang === 'zh' ? entry.zh! : entry.en!;
                  return <div key={`${entry.url}-${index}`} className="space-y-2">
                    <img src={opt(entry.url)} alt={copy.headline || tx('Product detail', '商品细节')} loading="lazy" className="w-full object-cover" />
                    {copy.label && <p className="text-[10px] font-semibold uppercase text-[#9E6F76]">{copy.label}</p>}
                    <h4 className="text-sm font-semibold text-[#392A27]">{copy.headline}</h4>
                    {copy.explanation && <p className="text-xs leading-relaxed text-[#705F5B]">{copy.explanation}</p>}
                    {copy.points && <ul className="list-disc pl-4 text-xs leading-relaxed text-[#705F5B]">{copy.points.split('\n').filter(Boolean).map((point, pointIndex) => <li key={pointIndex}>{point}</li>)}</ul>}
                  </div>;
                })}
              </section>
            )}

          </div>

          <div className="order-3 sm:order-2 sticky bottom-0 z-10 sm:static">
            {/* Action buttons (Add to cart & Save to wishlist) */}
            <div className="-mx-5 flex gap-3 border-t border-[#E7DDD6] bg-[#FFFDFB]/95 px-5 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] backdrop-blur-sm sm:mx-0 sm:bg-transparent sm:px-0 sm:pt-4 sm:pb-0 sm:backdrop-blur-none">
              <button
                onClick={handleAddToCart}
                className={`cippy-detail-buy flex-1 min-h-[48px] py-3 text-[15px] font-semibold font-sans transition-all duration-300 flex items-center justify-center gap-2 rounded-xl shadow-xs cursor-pointer ${
                  addedToCart
                    ? 'bg-[#4D3A36] hover:bg-[#392A27] text-[#F7F3EC]'
                    : selectionRequiredHint
                    ? 'bg-[#9E6F76] text-[#FFFDFB]'
                    : 'bg-[#392A27] hover:bg-[#2A1E1C] text-[#F7F3EC]'
                }`}
              >
                {addedToCart ? (
                  <>
                    <Check className="w-4 h-4" /> {tx("Added to bag!", "已加入购物袋！")}
                  </>
                ) : selectionRequiredHint ? (
                  <>{selectionRequiredHint}</>
                ) : selectedSize ? (
                  <>
                    <ShoppingBag className="w-4 h-4" /> {selectedIsPreorder
                      ? tx(`Preorder (${sizeLabel(selectedSize, lang)})`, `预购 (${sizeLabel(selectedSize, lang)})`)
                      : tx(`Add to Cart (${sizeLabel(selectedSize, lang)})`, `加入购物车 (${sizeLabel(selectedSize, lang)})`)}
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" /> {tx("Select Options to Continue", "请选择尺码/颜色")}
                  </>
                )}
              </button>

              {/* Wishlist toggle */}
              <button
                onClick={() => onToggleWishlist(product)}
                className={`px-3 py-3 border rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                  isWishlisted
                    ? 'border-[#C99FA5] bg-[#EEDDE0]/50 text-[#9E6F76]'
                    : 'border-[#E7DDD6] hover:border-[#C99FA5] text-[#8A7773] hover:text-[#9E6F76]'
                }`}
                title={tx("Add to Saves", "加入我的收藏")}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-[#C99FA5] text-[#C99FA5]' : ''}`} />
              </button>
            </div>


          </div>

          {/* Paired With / Complementary Piece Recommendations */}
          {onSelectProduct && allProducts.length > 1 && (() => {
            const baseId = product.baseProductId || product.id;
            const desiredCategory =
              product.category === 'tops' ? 'bottoms'
              : product.category === 'bottoms' ? 'tops'
              : product.category === 'dresses' ? 'outerwear'
              : 'tops';
            const candidates = allProducts.filter(p => (p.baseProductId || p.id) !== baseId && p.inStock !== false);
            const preferred = candidates.filter(p => p.category === desiredCategory);
            const fallback = candidates.filter(p => p.category !== product.category && p.category !== desiredCategory);
            const paired = [...preferred, ...fallback].slice(0, 2);
            if (paired.length === 0) return null;
            return (
              <div className="order-4 border-t border-[#E7DDD6] pt-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9A7680]">
                    {tx('Paired With · Complete the look', '搭配推荐')}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {paired.map(item => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectProduct(item)}
                      className="flex items-center gap-2.5 p-2 rounded-lg border border-[#E7DDD6] bg-[#FAF6F4] hover:border-[#C99FA5] text-left transition-colors cursor-pointer"
                    >
                      {item.imageUrl && (
                        <img src={item.imageUrl} alt={tx(item.name, item.cnName)} className="w-11 h-14 object-cover bg-[#F3EDE6] shrink-0" referrerPolicy="no-referrer" />
                      )}
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-[#392A27] line-clamp-2 leading-tight">{tx(item.name, item.cnName)}</p>
                        <p className="text-[11px] font-semibold text-[#9A7680] mt-1">RM {item.price}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}

        </div>

      </div>
    </div>
  );
}
