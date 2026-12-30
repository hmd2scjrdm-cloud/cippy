import React, { useState } from 'react';
import { STOCK_LABEL, stockStatus } from '../lib/seoShared.js';
import { ArrowRight, Bell, Ruler, ShoppingBag, X } from 'lucide-react';

interface SizeChartGroup {
  labelEn?: string;
  labelZh?: string;
  columns: { key: string; labelEn: string; labelZh: string }[];
  rows: Record<string, string | number>[];
}

interface Vol01Piece {
  id: string;
  num: string;
  price: number;
  titleEn: string;
  titleZh: string;
  tagEn: string;
  tagZh: string;
  descEn: string;
  descZh: string;
  flatlayImage: string;
  onBodyImage: string;
  shades?: { nameEn: string; nameZh: string; hex: string }[];
  sizeCharts: SizeChartGroup[];
}

const VOL01_PIECES: Vol01Piece[] = [
  {
    id: 'lace-bolero',
    num: '01',
    price: 48,
    titleEn: 'Lace-Trim Bolero Top',
    titleZh: '深咖假两件蕾丝上衣',
    tagEn: 'Espresso & Ivory Lace · S / M',
    tagZh: '深咖 × 白蕾丝 · S / M',
    descEn: 'Faux two-piece bolero silhouette with delicate ivory lace along the neckline, cuffs, and hem.',
    descZh: '显瘦假两件披肩廓形，领口、袖口与下摆点缀细腻白蕾丝花边。',
    flatlayImage: '/assets/vol01/flat-bolero.webp',
    onBodyImage: '/assets/vol01/mirror-bolero.webp',
    sizeCharts: [
      {
        columns: [
          { key: 'shoulder', labelEn: 'Shoulder', labelZh: '肩宽' },
          { key: 'length', labelEn: 'Length', labelZh: '衣长' },
          { key: 'bust', labelEn: 'Bust', labelZh: '胸围' },
        ],
        rows: [
          { sizeEn: 'S', sizeZh: 'S', shoulder: 34, length: 52, bust: 80 },
          { sizeEn: 'M', sizeZh: 'M', shoulder: 35, length: 53, bust: 84 },
        ],
      },
    ],
  },
  {
    id: 'bow-knit',
    num: '02',
    price: 48,
    titleEn: 'Square-Neck Bow Knit',
    titleZh: '方领抽绳蝴蝶结针织',
    tagEn: 'Petite Ribbed Knit · Freesize',
    tagZh: '收腰抽绳针织 · 均码',
    descEn: 'Ribbed square-neck knit with adjustable empire drawstring bow for an effortless waist-cinched silhouette.',
    descZh: '方领露锁骨版型搭配可调节高腰抽绳蝴蝶结，显瘦收腰又好穿。',
    flatlayImage: '/assets/vol01/flat-bow-knit.webp',
    onBodyImage: '/assets/vol01/look-bow-knit.webp',
    sizeCharts: [
      {
        columns: [
          { key: 'shoulder', labelEn: 'Shoulder', labelZh: '肩宽' },
          { key: 'length', labelEn: 'Length', labelZh: '衣长' },
          { key: 'bust', labelEn: 'Bust', labelZh: '胸围' },
        ],
        rows: [
          { sizeEn: 'Freesize', sizeZh: '均码', shoulder: '—', length: 58, bust: 60 },
        ],
      },
    ],
  },
  {
    id: 'ivory-collar-tee',
    num: '03',
    price: 42,
    titleEn: 'Ivory Collar Ribbed Tee',
    titleZh: '蕾丝领口木耳边长袖',
    tagEn: 'Petite Everyday Knit · S / M',
    tagZh: '显瘦打底单品 · S / M',
    descEn: 'Soft espresso ribbed long sleeve framed with an open-neck ivory lace trim and subtle lettuce edges.',
    descZh: '软糯深咖螺纹长袖搭配白蕾丝领口和微卷木耳边，单穿或内搭都很百搭。',
    flatlayImage: '/assets/vol01/flat-lace-tee.webp',
    onBodyImage: '/assets/vol01/look-paris-dot.webp',
    sizeCharts: [
      {
        columns: [
          { key: 'shoulder', labelEn: 'Shoulder', labelZh: '肩宽' },
          { key: 'length', labelEn: 'Length', labelZh: '衣长' },
          { key: 'bust', labelEn: 'Bust', labelZh: '胸围' },
        ],
        rows: [
          { sizeEn: 'S', sizeZh: 'S', shoulder: 35, length: 48, bust: 78 },
          { sizeEn: 'M', sizeZh: 'M', shoulder: 36, length: 49, bust: 82 },
        ],
      },
    ],
  },
  {
    id: 'layered-scoop-set',
    num: '04',
    price: 82,
    titleEn: 'Layered Scoop & Flare 3-Piece Set',
    titleZh: '黑白撞色三件套',
    tagEn: 'Black & Ivory · S / M',
    tagZh: '黑白撞色 · S / M',
    descEn: 'Three-piece black & ivory set featuring an inner black halter tank, layered ivory scoop-neck top, and high-waisted black flare trousers.',
    descZh: '黑白撞色三件套（黑色内搭背心 + 奶白外搭上衣 + 黑色高腰微喇长裤），上身显高又显瘦。',
    flatlayImage: '/assets/vol01/flat-layered-set.webp',
    onBodyImage: '/assets/vol01/look-layered.webp',
    sizeCharts: [
      {
        labelEn: 'Inner Tank',
        labelZh: '内搭背心',
        columns: [
          { key: 'length', labelEn: 'Length', labelZh: '衣长' },
          { key: 'bust', labelEn: 'Bust', labelZh: '胸围' },
        ],
        rows: [
          { sizeEn: 'S', sizeZh: 'S', length: 53, bust: 74 },
          { sizeEn: 'M', sizeZh: 'M', length: 54, bust: 78 },
        ],
      },
      {
        labelEn: 'Outer Top',
        labelZh: '外搭上衣',
        columns: [
          { key: 'shoulder', labelEn: 'Shoulder', labelZh: '肩宽' },
          { key: 'length', labelEn: 'Length', labelZh: '衣长' },
          { key: 'bust', labelEn: 'Bust', labelZh: '胸围' },
        ],
        rows: [
          { sizeEn: 'S', sizeZh: 'S', shoulder: 34, length: 54, bust: 82 },
          { sizeEn: 'M', sizeZh: 'M', shoulder: 35, length: 55, bust: 86 },
        ],
      },
      {
        labelEn: 'Flare Pants',
        labelZh: '微喇长裤',
        columns: [
          { key: 'pants', labelEn: 'Length', labelZh: '裤长' },
          { key: 'waist', labelEn: 'Waist', labelZh: '腰围' },
          { key: 'hip', labelEn: 'Hip', labelZh: '臀围' },
        ],
        rows: [
          { sizeEn: 'S', sizeZh: 'S', pants: 101, waist: 72, hip: 88 },
          { sizeEn: 'M', sizeZh: 'M', pants: 102, waist: 76, hip: 92 },
        ],
      },
    ],
  },
  {
    id: 'rose-lace-cardigan',
    num: '05',
    price: 48,
    titleEn: 'Rose Lace Button Cardigan',
    titleZh: '豆沙粉蕾丝排扣开衫',
    tagEn: 'Blush Lace Knit · S / M',
    tagZh: '柔雾豆沙粉 · S / M',
    descEn: 'Blush-pink ribbed cardigan with tonal floral lace across the square neckline and empire waist.',
    descZh: '低饱和柔雾豆沙粉，方领和收腰处拼接同色蕾丝边，单穿就很有气质。',
    flatlayImage: '/assets/vol01/flat-rose-cardigan.webp',
    onBodyImage: '/assets/vol01/look-rose.webp',
    sizeCharts: [
      {
        columns: [
          { key: 'shoulder', labelEn: 'Shoulder', labelZh: '肩宽' },
          { key: 'length', labelEn: 'Length', labelZh: '衣长' },
          { key: 'bust', labelEn: 'Bust', labelZh: '胸围' },
        ],
        rows: [
          { sizeEn: 'S', sizeZh: 'S', shoulder: 35, length: 50, bust: 74 },
          { sizeEn: 'M', sizeZh: 'M', shoulder: 36, length: 51, bust: 78 },
        ],
      },
    ],
  },
  {
    id: 'polka-slit-skort',
    num: '06',
    price: 48,
    titleEn: 'Polka-Dot Slit Skort',
    titleZh: '奶油波点开叉裤裙',
    tagEn: 'Built-in Shorts · S / M',
    tagZh: '内置安全裤 · S / M',
    descEn: 'Cream polka-dot mini skort with a clean high waist, subtle front slit, and built-in shorts lining.',
    descZh: '奶油杏底小黑波点 A 字短裤裙，高腰显腿长搭配小前开叉与内置安全裤，日常约会都自在。',
    flatlayImage: '/assets/vol01/flat-polka-skort.webp',
    onBodyImage: '/assets/vol01/look-polka-skort.webp',
    sizeCharts: [
      {
        columns: [
          { key: 'skirt', labelEn: 'Length', labelZh: '裙长' },
          { key: 'waist', labelEn: 'Waist', labelZh: '腰围' },
          { key: 'hip', labelEn: 'Hip', labelZh: '臀围' },
        ],
        rows: [
          { sizeEn: 'S', sizeZh: 'S', skirt: 30, waist: 72, hip: 94 },
          { sizeEn: 'M', sizeZh: 'M', skirt: 31, waist: 76, hip: 98 },
        ],
      },
    ],
  },
];

interface Vol01TeaserSectionProps {
  lang: 'en' | 'zh';
  onBrowseCurrentStock: () => void;
  /** Live storefront products; once a Vol. 01 piece is listed here the teaser switches to "shop now". */
  liveProducts?: { id: string; name: string; stock?: number; sizes?: unknown }[];
  onOpenProduct?: (productId: string) => void;
  onWinter?: () => void;
}

const VOL01_LAUNCH_MS = Date.parse('2026-12-06T15:00:00+08:00');

export default function Vol01TeaserSection({ lang, onBrowseCurrentStock, liveProducts = [], onOpenProduct, onWinter }: Vol01TeaserSectionProps) {
  const isLive = Date.now() >= VOL01_LAUNCH_MS;
  const liveIdFor = (piece: Vol01Piece) => liveProducts.find(p => p.name.trim() === piece.titleEn)?.id;
  const [viewMode, setViewMode] = useState<'onBody' | 'flatlay'>('onBody');
  const [selectedPiece, setSelectedPiece] = useState<Vol01Piece | null>(null);

  return (
    <section className="cippy-teaser-section" aria-label={lang === 'zh' ? 'Cippy 夏季系列' : 'Cippy Summer Edit'}>
      {/* Hero: a real on-body photo of current Summer pieces (SKU 031 + 032), one title, one clear CTA. */}
      <div className="cippy-teaser-hero">
        <div className="cippy-teaser-hero-media">
          <img
            src="/assets/products/black-polka-mini-skirt/05.webp"
            alt={lang === 'zh' ? 'Cippy 夏季：奶油波点开叉裤裙与黑色波点短裙上身' : 'Cippy Summer: Cream Polka-Dot Slit Skort and Black Polka-Dot Mini Skirt, worn'}
            loading="eager"
            fetchPriority="high"
          />
        </div>

        <div className="cippy-teaser-hero-body">
          <div>
            <p className="cippy-editorial-kicker">{lang === 'zh' ? 'SUMMER · 夏季日常' : 'SUMMER · EVERYDAY EDIT'}</p>
            <h2 className="cippy-teaser-title">
              {lang === 'zh' ? '轻盈好穿的夏日单品' : 'Easy pieces for warm days'}
            </h2>
            <p className="cippy-teaser-desc">
              {lang === 'zh'
                ? '波点短裙、百褶裙与蕾丝针织上衣，为 150–162cm 小个子挑选。库存与发货状态以每件商品页面为准。'
                : 'Polka-dot minis, pleated skirts and lace-trim knits, picked for 150–162cm frames. Stock and shipping status are shown on each product page.'}
            </p>
          </div>

          <div className="cippy-teaser-actions">
            <button type="button" onClick={onBrowseCurrentStock} className="cippy-teaser-btn-primary">
              <ShoppingBag className="w-4 h-4" />
              <span>{lang === 'zh' ? '逛夏季系列' : 'Shop Summer'}</span>
            </button>
            {onWinter && (
              <button type="button" onClick={onWinter} className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-[14px] font-medium text-[#392a27] underline decoration-[#C99FA5] underline-offset-4">
                {lang === 'zh' ? '冬季系列' : 'Winter Collection'} <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 6-Piece Capsule Preview Strip */}
      <div className="cippy-teaser-strip-head">
        <div>
          <p className="cippy-editorial-kicker">VOL. 01 CAPSULE {isLive ? '' : 'PREVIEW '}&middot; 6 PIECES</p>
          <h3>{isLive ? (lang === 'zh' ? 'Vol. 01 · 6 款新品' : 'The Six Silhouettes') : (lang === 'zh' ? 'Vol. 01 · 6 款新品剧透' : 'Preview the Six Silhouettes')}</h3>
        </div>

        <div className="cippy-teaser-toggle" role="group" aria-label={lang === 'zh' ? '切换预览视角' : 'Switch preview view'}>
          <button
            type="button"
            onClick={() => setViewMode('onBody')}
            className={viewMode === 'onBody' ? 'is-active' : ''}
          >
            {lang === 'zh' ? '上身氛围' : 'On-Body'}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('flatlay')}
            className={viewMode === 'flatlay' ? 'is-active' : ''}
          >
            {lang === 'zh' ? '平铺细节' : 'Flatlay'}
          </button>
        </div>
      </div>

      <div className="cippy-teaser-grid">
        {VOL01_PIECES.map((piece) => {
          const activeImage = viewMode === 'onBody' ? piece.onBodyImage : piece.flatlayImage;
          const isFlatlayDisplay = viewMode === 'flatlay' || activeImage === piece.flatlayImage;
          return (
            <button
              key={piece.id}
              type="button"
              // Listed pieces open the shop's single product page template; only unlisted previews use the teaser card.
              onClick={() => { const id = liveIdFor(piece); if (id && onOpenProduct) onOpenProduct(id); else setSelectedPiece(piece); }}
              className="cippy-teaser-card"
            >
              <div className={`cippy-teaser-card-media ${isFlatlayDisplay ? 'is-flatlay' : ''}`}>
                <img
                  src={activeImage}
                  alt={lang === 'zh' ? piece.titleZh : piece.titleEn}
                  loading="lazy"
                />
                <span className="cippy-teaser-card-num">PIECE {piece.num}</span>
              </div>
              <div className="cippy-teaser-card-body">
                <div className="cippy-teaser-card-tag">{lang === 'zh' ? piece.tagZh : piece.tagEn}</div>
                <div className="cippy-teaser-card-title">{lang === 'zh' ? piece.titleZh : piece.titleEn}</div>
                <div className="mt-1 text-xs font-medium text-[#705F5B]">RM {piece.price}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Quick Preview Modal */}
      {selectedPiece && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          onClick={() => setSelectedPiece(null)}
        >
          <div
            className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#fffdfb] border border-[#e7ddd6] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedPiece(null)}
              aria-label={lang === 'zh' ? '关闭预览' : 'Close preview'}
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-[#fffdfb]/90 border border-[#e7ddd6] flex items-center justify-center text-[#392a27] hover:bg-[#f7f3ec] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="grid grid-cols-2 gap-2 p-4 bg-[#f7f3ec]">
                <div className="aspect-[3/4] overflow-hidden bg-white border border-[#e7ddd6]">
                  <img
                    src={selectedPiece.onBodyImage}
                    alt={selectedPiece.titleEn}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="aspect-[3/4] overflow-hidden bg-[#f7f3ec] border border-[#e7ddd6] p-3">
                  <img
                    src={selectedPiece.flatlayImage}
                    alt={`${selectedPiece.titleEn} flatlay`}
                    className="w-full h-full object-contain drop-shadow-[0_10px_14px_rgba(57,42,39,0.14)]"
                  />
                </div>
              </div>

              <div className="p-6 md:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 pr-8">
                    <p className="cippy-editorial-kicker">
                      VOL. 01 · PIECE {selectedPiece.num} · {lang === 'zh' ? '尚未上架' : 'NOT YET AVAILABLE'}
                    </p>
                    <span className="shrink-0 whitespace-nowrap text-xs font-mono font-semibold text-[#392a27]">
                      RM {selectedPiece.price}
                    </span>
                  </div>
                  <h3 className="mt-2 font-serif text-2xl text-[#392a27]">
                    {lang === 'zh' ? selectedPiece.titleZh : selectedPiece.titleEn}
                  </h3>
                  <p className="mt-1 text-xs tracking-wider uppercase text-[#a47c82] font-semibold">
                    {lang === 'zh' ? selectedPiece.titleEn : selectedPiece.titleZh}
                  </p>
                  <p className="mt-2 text-[13px] font-medium text-[#705f5b]">
                    {(() => {
                      const live = liveProducts.find(p => p.name.trim() === selectedPiece.titleEn);
                      if (!live) return lang === 'zh' ? '库存请联系客服确认' : 'Please contact us to confirm availability';
                      return STOCK_LABEL[stockStatus(live as any) as keyof typeof STOCK_LABEL][lang === 'zh' ? 'zh' : 'en'];
                    })()}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[#705f5b]">
                    {lang === 'zh' ? selectedPiece.descZh : selectedPiece.descEn}
                  </p>

                  {selectedPiece.shades && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {selectedPiece.shades.map((s) => (
                        <span
                          key={s.nameEn}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs border border-[#e7ddd6] bg-[#faf6f4] text-[#392a27]"
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-black/15"
                            style={{ backgroundColor: s.hex }}
                          />
                          {lang === 'zh' ? s.nameZh : s.nameEn}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Measurements / Size Chart — Korean Editorial Hairline Card */}
                  {selectedPiece.sizeCharts.length > 0 && (
                    <div className="mt-5 rounded-xl border border-[#E7DDD6] bg-[#FAF6F4]/80 p-3.5 sm:p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase text-[#392A27]">
                          <Ruler className="w-3.5 h-3.5 text-[#9E6F76]" />
                          <span>{lang === 'zh' ? '实测尺码表' : 'Size Guide'}</span>
                        </div>
                        <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#FFFDFB] border border-[#E7DDD6] text-[#8A7773]">
                          {lang === 'zh' ? '单位：cm · 平铺测量' : 'Unit: cm · Flat-lay'}
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {selectedPiece.sizeCharts.map((group, groupIdx) => (
                          <div key={groupIdx} className="rounded-lg bg-[#FFFDFB] border border-[#EDE4DC] px-3 py-2">
                            {(group.labelEn || group.labelZh) && (
                              <div className="flex items-center gap-1.5 pb-1.5 mb-1 border-b border-[#F3ECE6]">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#C99FA5]" />
                                <p className="text-[10.5px] font-semibold tracking-wide text-[#9E6F76]">
                                  {lang === 'zh' ? group.labelZh : group.labelEn}
                                </p>
                              </div>
                            )}
                            <div className="overflow-x-auto">
                              <table className="w-full border-collapse text-center text-[11.5px]">
                                <thead>
                                  <tr className="text-[#8A7773] border-b border-[#EDE4DC]">
                                    <th className="py-1.5 pr-2 text-left text-[10px] font-medium uppercase tracking-wider">
                                      {lang === 'zh' ? '尺码' : 'Size'}
                                    </th>
                                    {group.columns.map((col) => (
                                      <th key={col.key} className="py-1.5 px-2 text-[10px] font-medium tracking-wider whitespace-nowrap">
                                        {lang === 'zh' ? col.labelZh : col.labelEn}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {group.rows.map((row, rowIdx) => (
                                    <tr key={rowIdx} className="border-b border-[#F5EFEA] last:border-b-0 text-[#392A27]">
                                      <th className="py-2 pr-2 text-left font-normal">
                                        <span className="inline-flex items-center justify-center min-w-[26px] px-2 py-0.5 rounded-full bg-[#F7F3EC] border border-[#E7DDD6] text-[10.5px] font-serif font-semibold text-[#392A27]">
                                          {lang === 'zh' ? row.sizeZh : row.sizeEn}
                                        </span>
                                      </th>
                                      {group.columns.map((col) => (
                                        <td key={col.key} className="py-2 px-2 tabular-nums font-medium text-[#392A27]">
                                          {row[col.key] ?? '—'}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-[#8A7773] pt-0.5">
                        <span>{lang === 'zh' ? '手工平铺测量，1–3cm 误差属正常范围' : 'Flat-lay measurement · allow 1–3cm difference'}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-5 border-t border-[#e7ddd6] flex flex-col gap-2.5">
                  {isLive && onOpenProduct && liveIdFor(selectedPiece) ? (
                    <button
                      type="button"
                      onClick={() => { const id = liveIdFor(selectedPiece)!; setSelectedPiece(null); onOpenProduct(id); }}
                      className="cippy-teaser-btn-primary justify-center"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>{lang === 'zh' ? '选尺码 · 加入购物袋' : 'Choose Size · Add to Bag'}</span>
                    </button>
                  ) : (
                  <a
                    href={`https://wa.me/601120861073?text=${encodeURIComponent(
                      lang === 'zh'
                        ? `Hi Cippy! 我想咨询 Vol.01 的 Piece ${selectedPiece.num} (${selectedPiece.titleZh}) 🤍`
                        : `Hi Cippy! I have a question about Vol.01 Piece ${selectedPiece.num} (${selectedPiece.titleEn}) 🤍`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="cippy-teaser-btn-primary justify-center"
                  >
                    <Bell className="w-4 h-4" />
                    <span>{lang === 'zh' ? 'WhatsApp 咨询 / 预约上新' : 'Reserve / Remind on WhatsApp'}</span>
                  </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
