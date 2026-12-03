import React, { useState } from 'react';
import { ArrowRight, Bell, Sparkles, X } from 'lucide-react';

interface Vol01Piece {
  id: string;
  num: string;
  titleEn: string;
  titleZh: string;
  tagEn: string;
  tagZh: string;
  descEn: string;
  descZh: string;
  flatlayImage: string;
  onBodyImage: string;
  shades?: { nameEn: string; nameZh: string; hex: string }[];
}

const VOL01_PIECES: Vol01Piece[] = [
  {
    id: 'lace-bolero',
    num: '01',
    titleEn: 'Lace-Trim Bolero Top',
    titleZh: '深咖假两件蕾丝上衣',
    tagEn: 'Espresso & Ivory Lace',
    tagZh: '深咖 × 白蕾丝',
    descEn: 'Faux two-piece bolero silhouette with delicate ivory lace along the neckline, cuffs, and hem.',
    descZh: '温柔显瘦假两件披肩廓形，领口、袖口与下摆点缀细腻白蕾丝花边。',
    flatlayImage: '/assets/vol01/flat-bolero.webp',
    onBodyImage: '/assets/vol01/look-bolero.webp',
  },
  {
    id: 'bow-knit',
    num: '02',
    titleEn: 'Square-Neck Bow Knit',
    titleZh: '方领抽绳蝴蝶结针织',
    tagEn: 'Petite Ribbed Knit',
    tagZh: '收腰抽绳针织',
    descEn: 'Ribbed square-neck knit with adjustable empire drawstring bow for an effortless waist-cinched silhouette.',
    descZh: '方领露锁骨版型搭配可调节高腰抽绳蝴蝶结，显瘦收腰又温柔。',
    flatlayImage: '/assets/vol01/flat-bow-knit.webp',
    onBodyImage: '/assets/vol01/hangers-3-skirt.webp',
  },
  {
    id: 'ivory-collar-tee',
    num: '03',
    titleEn: 'Ivory Collar Ribbed Tee',
    titleZh: '蕾丝领口木耳边长袖',
    tagEn: 'Petite Everyday Knit',
    tagZh: '显瘦打底单品',
    descEn: 'Soft espresso ribbed long sleeve framed with an open-neck ivory lace trim and subtle lettuce edges.',
    descZh: '软糯深咖螺纹长袖搭配白蕾丝圆领与微卷木耳边，单穿叠穿都很温柔。',
    flatlayImage: '/assets/vol01/flat-lace-tee.webp',
    onBodyImage: '/assets/vol01/look-paris-dot.webp',
  },
  {
    id: 'layered-scoop-set',
    num: '04',
    titleEn: 'Layered Scoop & Flare Set',
    titleZh: '奶咖撞色假两件套装',
    tagEn: 'Top + Flare Pants',
    tagZh: '上衣 + 微喇裤',
    descEn: 'Cream & cocoa layered scoop-neck top paired with high-waisted ribbed flare trousers for effortless petite proportions.',
    descZh: '奶油米与深咖撞色U领假两件上衣，配高腰垂感微喇长裤，轻松穿出修长比例。',
    flatlayImage: '/assets/vol01/flat-layered-set.webp',
    onBodyImage: '/assets/vol01/look-layered.webp',
  },
  {
    id: 'rose-lace-cardigan',
    num: '05',
    titleEn: 'Rose Lace Button Cardigan',
    titleZh: '豆沙粉蕾丝排扣开衫',
    tagEn: 'Blush Coquette Knit',
    tagZh: '温柔千金粉',
    descEn: 'Blush-pink ribbed cardigan with tonal floral lace across the square neckline and empire waist.',
    descZh: '低饱和柔雾豆沙粉，方领与收腰处拼接同色系法式蕾丝，自带大小姐氛围。',
    flatlayImage: '/assets/vol01/flat-rose-cardigan.webp',
    onBodyImage: '/assets/vol01/look-rose.webp',
  },
  {
    id: 'polka-slit-skort',
    num: '06',
    titleEn: 'Polka-Dot Slit Skort',
    titleZh: '奶油波点开叉裤裙',
    tagEn: 'Size S · Built-in Shorts',
    tagZh: '内置安全裤 · S 码',
    descEn: 'Cream polka-dot mini skort with a clean high waist, subtle front slit, and built-in shorts lining.',
    descZh: '奶油杏底小黑波点A字短裤裙，高腰显腿长搭配心机前开叉与内置安全裤，日常约会都自在。',
    flatlayImage: '/assets/vol01/flat-polka-skort.webp',
    onBodyImage: '/assets/vol01/look-paris-dot.webp',
  },
];

interface Vol01TeaserSectionProps {
  lang: 'en' | 'zh';
  onBrowseCurrentStock: () => void;
}

export default function Vol01TeaserSection({ lang, onBrowseCurrentStock }: Vol01TeaserSectionProps) {
  const [viewMode, setViewMode] = useState<'onBody' | 'flatlay'>('onBody');
  const [selectedPiece, setSelectedPiece] = useState<Vol01Piece | null>(null);

  const notifyHref = `https://wa.me/601120861073?text=${encodeURIComponent(
    lang === 'zh'
      ? 'Hi Cippy! 我想预约明天 Brand New Cippy Vol.01 的上新提醒 🤍'
      : "Hi Cippy! Please remind me when Brand New Cippy Vol. 01 drops tomorrow 🤍"
  )}`;

  return (
    <section className="cippy-teaser-section" aria-label={lang === 'zh' ? 'Brand New Cippy Vol. 01 上新预告' : 'Brand New Cippy Vol. 01 Teaser'}>
      {/* Hero Teaser Banner */}
      <div className="cippy-teaser-hero">
        <div className="cippy-teaser-hero-media">
          <img
            src="/assets/vol01/hangers-7.webp"
            alt="Brand New Cippy Vol. 01 capsule tops on wooden hangers"
            loading="eager"
          />
          <div className="cippy-teaser-media-overlay">
            <span className="cippy-teaser-pill">
              <Sparkles className="w-3.5 h-3.5" />
              {lang === 'zh' ? '明日上线 · 12月4日' : 'DROPPING TOMORROW · 04 DEC'}
            </span>
          </div>
        </div>

        <div className="cippy-teaser-hero-body">
          <div>
            <p className="cippy-editorial-kicker">BRAND NEW CIPPY &middot; VOL. 01 TEASER</p>
            <div className="cippy-teaser-script cippy-script">Brand New Cippy</div>
            <h2 className="cippy-teaser-title">
              {lang === 'zh'
                ? 'Vol. 01 · 轻法式蕾丝与奶咖针织企划'
                : 'Vol. 01 — The Soft Lace & Cocoa Knit Edit'}
            </h2>
            <p className="cippy-teaser-desc">
              {lang === 'zh'
                ? '全新企划第一期明天正式上新。6 款围绕蕾丝花边、方领抽绳蝴蝶结、奶咖撞色与波点开叉裤裙的日常小礼服感单品，延续 S 码小个子友好比例，马来西亚现货首发。'
                : 'Our first Brand New Cippy capsule drops tomorrow. Six silhouettes in warm cocoa, blush rose, and cream polka dots—curated for petite Size S frames and ready stock in Malaysia.'}
            </p>
          </div>

          <div className="cippy-teaser-actions">
            <a
              href={notifyHref}
              target="_blank"
              rel="noreferrer"
              className="cippy-teaser-btn-primary"
            >
              <Bell className="w-4 h-4" />
              <span>{lang === 'zh' ? 'WhatsApp 预约明日上新提醒' : 'Remind Me on WhatsApp'}</span>
            </a>
            <button
              type="button"
              onClick={onBrowseCurrentStock}
              className="cippy-teaser-btn-secondary"
            >
              <span>{lang === 'zh' ? '逛现售现货' : 'Shop Ready Stock'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 6-Piece Capsule Preview Strip */}
      <div className="cippy-teaser-strip-head">
        <div>
          <p className="cippy-editorial-kicker">VOL. 01 CAPSULE PREVIEW &middot; 6 PIECES</p>
          <h3>{lang === 'zh' ? 'Vol. 01 六款新品抢先看' : 'Preview the Six Silhouettes'}</h3>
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
        {VOL01_PIECES.map((piece) => (
          <button
            key={piece.id}
            type="button"
            onClick={() => setSelectedPiece(piece)}
            className="cippy-teaser-card"
          >
            <div className={`cippy-teaser-card-media ${viewMode === 'flatlay' ? 'is-flatlay' : ''}`}>
              <img
                src={viewMode === 'onBody' ? piece.onBodyImage : piece.flatlayImage}
                alt={lang === 'zh' ? piece.titleZh : piece.titleEn}
                loading="lazy"
              />
              <span className="cippy-teaser-card-num">PIECE {piece.num}</span>
            </div>
            <div className="cippy-teaser-card-body">
              <div className="cippy-teaser-card-tag">{lang === 'zh' ? piece.tagZh : piece.tagEn}</div>
              <div className="cippy-teaser-card-title">{lang === 'zh' ? piece.titleZh : piece.titleEn}</div>
            </div>
          </button>
        ))}
      </div>

      {/* Quick Preview Modal */}
      {selectedPiece && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
          onClick={() => setSelectedPiece(null)}
        >
          <div
            className="relative w-full max-w-3xl bg-[#fffdfb] border border-[#e7ddd6] shadow-2xl overflow-hidden"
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
                  <p className="cippy-editorial-kicker">
                    BRAND NEW CIPPY · PIECE {selectedPiece.num} · DROPPING TOMORROW
                  </p>
                  <h3 className="mt-2 font-serif text-2xl text-[#392a27]">
                    {lang === 'zh' ? selectedPiece.titleZh : selectedPiece.titleEn}
                  </h3>
                  <p className="mt-1 text-xs tracking-wider uppercase text-[#a47c82] font-semibold">
                    {lang === 'zh' ? selectedPiece.titleEn : selectedPiece.titleZh}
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
                </div>

                <div className="mt-6 pt-5 border-t border-[#e7ddd6] flex flex-col gap-2.5">
                  <a
                    href={`https://wa.me/601120861073?text=${encodeURIComponent(
                      lang === 'zh'
                        ? `Hi Cippy! 我想抢先咨询/预约 Vol.01 的 Piece ${selectedPiece.num} (${selectedPiece.titleZh}) 🤍`
                        : `Hi Cippy! I'd love a reminder for Vol.01 Piece ${selectedPiece.num} (${selectedPiece.titleEn}) tomorrow 🤍`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="cippy-teaser-btn-primary justify-center"
                  >
                    <Bell className="w-4 h-4" />
                    <span>{lang === 'zh' ? 'WhatsApp 抢先留货 / 提醒' : 'Reserve / Remind on WhatsApp'}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
