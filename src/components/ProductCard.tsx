import { productPath } from '../lib/seoShared.js';
import { autoSelectedColor, isNoColor, shouldShowColorPicker } from '../lib/productColors';
import React, { useState } from 'react';
import { Product } from '../types';
import { ShoppingBag, Check, Heart } from 'lucide-react';
import { motion } from 'motion/react';
import { sizeLabel } from '../lib/productLocalization';
import { trackProductImpression } from '../lib/productAnalytics';

interface ProductCardProps {
  product: Product;
  onAddProductToCart: (product: Product, size: 'S' | 'M') => void;
  onViewProduct?: (product: Product) => void;
  activeTheme?: any;
  activeArchetype?: any;
  lang?: 'en' | 'zh';
  onToggleCompare?: (product: Product) => void;
  isComparing?: boolean;
  isWishlisted?: boolean;
  onToggleWishlist?: (product: Product) => void;
}

const pinkFallback = {
  id: 'pink' as const,
  primaryBg: 'bg-[#392A27]',
  primaryText: 'text-[#392A27]',
  primaryHover: 'hover:bg-[#4D3A36]',
  primaryBorder: 'border-[#E7DDD6]',
  primaryBorderSoft: 'border-[#E7DDD6]',
  softBg: 'bg-[#FAF6F4]',
  softBgHover: 'hover:bg-[#EEDDE0]',
  pillBg: 'bg-[#FAF6F4]',
  badgeBg: 'bg-[#EEDDE0] text-[#392A27]',
  accentText: 'text-[#C99FA5]',
  accentTextHover: 'hover:text-[#9E6F76]',
  accentFill: 'fill-[#EEDDE0]',
  starFill: 'fill-[#EEDDE0] text-[#C99FA5]',
  topBar: 'from-[#E7DDD6] via-[#EEDDE0] to-[#E7DDD6]',
  heroGradient: 'from-[#F7F3EC] via-[#FFFDFB] to-transparent',
  ribbonColor: '#C99FA5',
  btnShadow: 'shadow-none',
  selectionBg: 'selection:bg-[#EEDDE0] selection:text-[#392A27]',
};

const defaultArchetype = {
  id: 'storybook' as const,
  name: 'Fairytale Storybook',
  cnName: '童话绘本',
  cardStyle: 'bg-white/90 storybook-border-sm storybook-shadow storybook-shadow-hover rounded-2xl relative transition-all duration-300',
  fontTitle: 'font-serif',
  fontBody: 'font-sans'
};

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
  // Every configured variant remains selectable. Zero-stock variants automatically
  // become preorder items instead of disappearing or behaving like ready stock.
  const filtered = color ? sizes.filter(s => s.color === color) : sizes;
  const labels = Array.from(new Set(filtered.map(s => s.size).filter(Boolean))) as ('S' | 'M')[];
  return labels;
}

function isPreorderSelection(sizes: unknown, color: string | null, size: string | null): boolean {
  if (!isColorSizeEntry(sizes) || !color || !size) return false;
  const entry = sizes.find(s => s.color === color && s.size === size);
  return Boolean(entry && Number(entry.stock || 0) <= 0);
}

function colorLabel(color: string, lang: string): string {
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

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddProductToCart, 
  onViewProduct,
  activeTheme: activeThemeProp,
  activeArchetype: activeArchetypeProp,
  lang = 'en',
  onToggleCompare,
  isComparing = false,
  isWishlisted = false,
  onToggleWishlist
}) => {
  const storeLang: 'en' | 'zh' = lang === 'zh' ? 'zh' : 'en';
  const activeTheme = activeThemeProp || pinkFallback;
  const activeArchetype = activeArchetypeProp || defaultArchetype;

  const handleCardClick = () => {
    if (onViewProduct) {
      onViewProduct(product);
    }
  };
  
  // Color options and per-color sizes come from product.sizes as set up in the admin product manager
  const colorOptions = getColorOptions(product.sizes);
  const isColorProduct = colorOptions.length > 0;
  const showColorPicker = shouldShowColorPicker(colorOptions);
  const [selectedColor, setSelectedColor] = useState<string | null>(autoSelectedColor(colorOptions));
  const availableSizes = getSizesForColor(product.sizes, selectedColor);
  const [selectedSize, setSelectedSize] = useState<'S' | 'M' | null>(availableSizes.length === 1 ? availableSizes[0] : null);
  const [addedAnimation, setAddedAnimation] = useState(false);
  const [isPulsing, setIsPulsing] = useState(false);
  const [sizeRequiredHint, setSizeRequiredHint] = useState(false);
  const [colorRequiredHint, setColorRequiredHint] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const cardRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const node = cardRef.current;
    if (!node || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        trackProductImpression(product.baseProductId || product.id);
        observer.disconnect();
      }
    }, { threshold: 0.5 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [product.id, product.baseProductId]);
  const selectedIsPreorder = isColorProduct
    ? isPreorderSelection(product.sizes, selectedColor, selectedSize)
    : Number(product.stock || 0) <= 0;

  // Auto-pick the size when a color leaves only one option; clear it if it's no longer valid
  React.useEffect(() => {
    if (availableSizes.length === 1) {
      setSelectedSize(availableSizes[0]);
    } else if (selectedSize && !availableSizes.includes(selectedSize)) {
      setSelectedSize(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedColor]);

  // Pulse when item is added to wishlist
  React.useEffect(() => {
    if (isWishlisted) {
      setIsPulsing(true);
      const timer = setTimeout(() => setIsPulsing(false), 600);
      return () => clearTimeout(timer);
    }
  }, [isWishlisted]);

  const handleAdd = () => {
    if (!selectedSize) {
      setSizeRequiredHint(true);
      setTimeout(() => setSizeRequiredHint(false), 1200);
      return;
    }
    if (isColorProduct && !selectedColor) {
      setColorRequiredHint(true);
      setTimeout(() => setColorRequiredHint(false), 1200);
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
    setAddedAnimation(true);
    setTimeout(() => {
      setAddedAnimation(false);
    }, 1500);
  };

  const isMinimal = activeArchetype.id === 'minimalist';
  const isVintage = activeArchetype.id === 'vintage';
  const secondaryImage = [
    ...(product.images || []),
    ...(product.detailImages || []),
  ].find((img) => img && img !== product.imageUrl);

  // Minimalist boutique badge: show only actionable stock states (no cluttered promo labels)
  let badgeText = '';
  let badgeCnText = '';
  let badgeStyle = '';

  const hasPreorder = Number(product.stock || 0) <= 0;
  const isSoldOut = product.inStock === false;
  const isLowStock = !isSoldOut && product.stock !== undefined && product.stock > 0 && product.stock <= 2;

  if (hasPreorder && !isSoldOut) {
    badgeText = 'Preorder';
    badgeCnText = '预购';
    badgeStyle = 'bg-[#F7F3EC]/95 text-[#392A27] border-[#E7DDD6] font-sans tracking-wider uppercase text-[9px] px-2 py-0.5';
  } else if (isSoldOut) {
    badgeText = 'Sold Out';
    badgeCnText = '售罄';
    badgeStyle = 'bg-zinc-100/95 text-zinc-500 border-zinc-200 font-sans tracking-wider uppercase text-[9px] px-2 py-0.5';
  } else if (isLowStock && product.stock === 1) {
    badgeText = 'Last Piece';
    badgeCnText = '最后 1 件';
    badgeStyle = 'bg-[#EEDDE0]/95 text-[#392A27] border-[#DFC4C9] font-sans tracking-wider uppercase text-[9px] px-2 py-0.5';
  }

  const badgeMarkup = badgeText ? (
    <div className={`absolute top-2.5 left-2.5 z-20 flex items-center justify-center border ${badgeStyle}`}>
      <span className="leading-none font-medium">{lang === 'zh' ? badgeCnText : badgeText}</span>
    </div>
  ) : null;

  return (
    <div
      ref={cardRef}
      className={`flex flex-col justify-between overflow-hidden relative group h-full ${activeArchetype.cardStyle}`}
      id={`product-card-${product.id}`}
    >
      {/* Main image container */}
      <div 
        onClick={handleCardClick}
        className={`h-72 bg-[#F3EDE6] flex items-center justify-center relative overflow-hidden cursor-pointer ${
          isMinimal ? 'border-0' : isVintage ? 'border-b border-amber-900/10' : 'border-b border-[#E7DDD6]'
        }`}
      >
        {badgeMarkup}

        {/* Minimal wishlist heart */}
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          animate={isPulsing ? { scale: [1, 1.3, 0.9, 1.1, 1] } : { scale: 1 }}
          transition={isPulsing ? { duration: 0.45, ease: "easeInOut" } : { duration: 0.2 }}
          onClick={(e) => {
            e.stopPropagation();
            if (onToggleWishlist) {
              onToggleWishlist(product);
            }
          }}
          className={`absolute top-2.5 right-2.5 z-30 p-1.5 rounded-full backdrop-blur-xs border transition-all duration-200 flex items-center justify-center cursor-pointer ${
            isWishlisted
              ? 'bg-[#EEDDE0] border-[#C99FA5] text-[#392A27]'
              : 'bg-white/80 hover:bg-white border-white/60 text-[#705F5B] hover:text-[#392A27]'
          }`}
          title={isWishlisted ? (lang === 'zh' ? '从收藏夹移除' : 'Remove from Saves') : (lang === 'zh' ? '加入收藏夹' : 'Save to Wishlist')}
        >
          <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-[#C99FA5] text-[#392A27]' : ''}`} />
        </motion.button>

        {/* Subtle floating bag quick-add trigger (appears cleanly in corner instead of clunky bottom button) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (window.innerWidth < 768) {
              if (showColorPicker || availableSizes.length > 1) handleCardClick();
              else handleAdd();
            } else {
              setQuickAddOpen(open => !open);
            }
          }}
          aria-expanded={quickAddOpen}
          title={lang === 'zh' ? '快速加入购物袋' : 'Quick Add'}
          className={`absolute bottom-2.5 right-2.5 z-30 p-2 rounded-full backdrop-blur-xs border transition-all duration-200 flex items-center justify-center cursor-pointer ${
            addedAnimation
              ? 'bg-emerald-600 border-emerald-600 text-white opacity-100'
              : quickAddOpen
              ? 'bg-[#392A27] border-[#392A27] text-[#F7F3EC] opacity-100'
              : 'bg-white/88 hover:bg-[#392A27] hover:text-[#F7F3EC] border-white/70 text-[#392A27] opacity-95 md:opacity-0 md:group-hover:opacity-100'
          }`}
        >
          {addedAnimation ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
        </button>

        {product.imageUrl ? (
          <a
            href={productPath(product)}
            onClick={(event) => { event.stopPropagation(); if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); handleCardClick(); }}
            className="relative block w-full h-full overflow-hidden"
            aria-label={lang === 'zh' ? `查看 ${product.cnName}` : `View ${product.name}`}
          >
            <img loading="lazy" decoding="async"
              src={product.imageUrl}
              alt={lang === 'zh' ? `${product.cnName} - Cippy 马来西亚小个子韩系女装` : `${product.name} - Cippy Malaysia Korean Womenswear`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover block transition-transform duration-500 group-hover:scale-[1.03]"
            />
            {secondaryImage && (
              <img loading="lazy" decoding="async"
                src={secondaryImage}
                alt="" aria-hidden="true"
                onError={event => { event.currentTarget.style.display = 'none'; }}
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300 motion-reduce:transition-none"
              />
            )}
          </a>
        ) : (
          /* Vector silhouette fallback */
          <div className="transition-transform duration-500 group-hover:scale-105 relative z-10 w-full h-full flex items-center justify-center">
            {product.svgPath && (
              <svg
                viewBox="0 0 100 100"
                fill="none"
                className="w-36 h-36"
                style={{ color: product.color }}
              >
                <path d={product.svgPath} fill="currentColor" />
                <path
                  d={product.svgPath}
                  stroke="#FFF"
                  strokeWidth="1.2"
                  strokeDasharray="2 3"
                  strokeOpacity="0.85"
                />
              </svg>
            )}
          </div>
        )}

        {/* Desktop only: explicit click-to-open Quick Add panel */}
        <div 
          onClick={(e) => e.stopPropagation()} 
          className={`hidden md:flex absolute inset-x-0 bottom-0 bg-[#FFFDFB]/95 backdrop-blur-md p-3.5 transition-transform duration-300 ease-out z-25 flex-col gap-2.5 border-t border-[#E7DDD6] shadow-md ${quickAddOpen ? 'translate-y-0' : 'translate-y-full'}`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] tracking-wider font-semibold text-[#705F5B] uppercase">
              {lang === 'zh' ? '快速选择' : 'Quick Add'}
            </span>
            <div className="flex gap-1.5">
              {availableSizes.map((sz) => (
                <button
                  key={sz}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedSize(sz);
                  }}
                  className={`w-7 h-6 font-semibold border text-[10px] transition-all duration-200 cursor-pointer ${
                    selectedSize === sz
                      ? 'border-[#392A27] bg-[#392A27] text-[#F7F3EC]'
                      : 'border-[#E7DDD6] text-[#705F5B] hover:border-[#C99FA5] hover:text-[#392A27]'
                  }`}
                >
                  {sizeLabel(sz, storeLang)}
                </button>
              ))}
            </div>
          </div>

          {showColorPicker && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] tracking-wider font-semibold text-[#705F5B] uppercase shrink-0">
                {lang === 'zh' ? '颜色' : 'Color'}
              </span>
              <div className="flex gap-1.5 flex-wrap justify-end">
                {colorOptions.map((col) => {
                  const swatchImg = product.color_images?.[col];
                  return (
                    <button
                      key={col}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedColor(col);
                      }}
                      title={colorLabel(col, lang)}
                      className={`relative rounded-full border-2 transition-all cursor-pointer overflow-hidden flex items-center justify-center ${
                        selectedColor === col ? 'border-[#392A27]' : 'border-[#E7DDD6]'
                      } ${swatchImg ? 'w-6 h-6' : 'px-2 h-6 text-[9px] font-semibold whitespace-nowrap ' + (selectedColor === col ? 'text-[#392A27] bg-[#EEDDE0]' : 'text-[#705F5B]')}`}
                    >
                      {swatchImg ? (
                        <>
                          <img loading="lazy" decoding="async" src={swatchImg} alt={colorLabel(col, lang)} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          {selectedColor === col && (
                            <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                              <Check className="w-3 h-3 text-white" />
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

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleAdd();
            }}
            className={`w-full py-2 font-semibold text-xs transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
              addedAnimation
                ? 'bg-[#4D3A36] text-[#F7F3EC]'
                : sizeRequiredHint || colorRequiredHint
                ? 'bg-[#9E6F76] text-[#FFFDFB]'
                : 'bg-[#392A27] hover:bg-[#2A1E1C] text-[#F7F3EC]'
            }`}
          >
            {addedAnimation ? (
              <>
                <Check className="w-3.5 h-3.5" /> {lang === 'zh' ? '已加入！' : 'Added!'}
              </>
            ) : sizeRequiredHint ? (
              <>{lang === 'zh' ? '请先选择尺码' : 'Please select a size'}</>
            ) : colorRequiredHint ? (
              <>{lang === 'zh' ? '请先选择颜色' : 'Please select a color'}</>
            ) : selectedSize && (!isColorProduct || selectedColor) ? (
              <>
                <ShoppingBag className="w-3 h-3" /> {selectedIsPreorder
                  ? (lang === 'zh' ? `预购 ${sizeLabel(selectedSize, storeLang)} · RM ${product.price}` : `Preorder ${sizeLabel(selectedSize, storeLang)} · RM ${product.price}`)
                  : (lang === 'zh' ? `加入 ${sizeLabel(selectedSize, storeLang)} · RM ${product.price}` : `Add ${sizeLabel(selectedSize, storeLang)} · RM ${product.price}`)}
              </>
            ) : (
              <>{lang === 'zh' ? `选择尺码/颜色 · RM ${product.price}` : `Select Options · RM ${product.price}`}</>
            )}
          </button>
        </div>
      </div>

      {/* Clean 2-Line Boutique Details (Taobao / Korean Showroom style) */}
      <div className="pt-2.5 flex-1 flex flex-col justify-between space-y-1">
        <h3 className={`${activeArchetype.fontTitle} font-medium text-[#392A27] text-sm leading-snug tracking-tight group-hover:text-[#9A7680] transition-colors duration-200 line-clamp-2`}>
          <a href={productPath(product)} onClick={(event) => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); handleCardClick(); }}>
            {lang === 'zh' ? product.cnName : product.name}
          </a>
        </h3>
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex items-baseline gap-2 shrink-0">
            <span className="product-price font-sans text-xs font-semibold text-[#392A27] whitespace-nowrap shrink-0">
              RM {product.price}
            </span>
            <span className="text-[10px] text-[#9B8984] whitespace-nowrap">
              {availableSizes.slice(0, 2).map(s => sizeLabel(s, storeLang)).join('/')}
            </span>
          </div>
          {showColorPicker && (
            <div className="flex items-center gap-1 min-w-0 overflow-hidden justify-end">
              {colorOptions.slice(0, 4).map((col) => {
                const swatchImg = product.color_images?.[col];
                return swatchImg ? (
                  <span key={col} title={colorLabel(col, lang)} className="w-3.5 h-3.5 rounded-full overflow-hidden border border-[#D8CDC6] shrink-0">
                    <img src={swatchImg} alt={colorLabel(col, lang)} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </span>
                ) : (
                  <span key={col} title={colorLabel(col, lang)} className="text-[9px] text-[#8A7773] bg-[#F7F3EC] px-1.5 py-0.5 border border-[#E7DDD6] truncate max-w-[64px]">
                    {colorLabel(col, lang)}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
