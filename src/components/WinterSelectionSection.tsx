import React from 'react';
import { Plane, Camera, Snowflake, ShoppingBag } from 'lucide-react';

interface WinterPiece {
  id: string;
  titleEn: string;
  titleZh: string;
  colorEn: string;
  colorZh: string;
  price: number;
  image: string;
  hoverImage: string;
  extraImages?: string[];
}

// Product names here must match the names used in admin so the card can open the live product.
const WINTER_PIECES: WinterPiece[] = [
  {
    id: 'fur-collar-knit',
    titleEn: 'Faux-Fur Collar Wool-Blend Cardigan',
    titleZh: '大翻领环保毛毛毛衣',
    colorEn: 'Apricot / Khaki · Freesize',
    colorZh: '杏色 / 卡其色 · 均码',
    price: 102,
    image: '/assets/winter01/cover-fur.webp',
    hoverImage: '/assets/winter01/fur-03-khaki-mannequin.webp',
    extraImages: ['/assets/winter01/fur-05-colors-compare.webp'],
  },
  {
    id: 'pink-lace-knit-set',
    titleEn: 'Lace Cami & V-Neck Knit 2-Piece Set',
    titleZh: '钩花蕾丝背心 + 毛衣罩衫两件套',
    colorEn: 'Dusty Rose · Freesize',
    colorZh: '雾粉色 · 均码',
    price: 88,
    image: '/assets/winter01/cover-pink.webp',
    hoverImage: '/assets/winter01/pink-02-pink-cami-mannequin.webp',
    extraImages: ['/assets/winter01/pink-02-pink-cami-mannequin.webp'],
  },
];

const REASONS = [
  {
    icon: Plane,
    en: ['Winter, sourced for Malaysia', 'Heading to Japan, Korea or Europe? No more hunting for winter pieces that actually look good — we bring them here.'],
    zh: ['在马来西亚也买得到冬装', '要去日本、韩国、欧洲旅行，不用再到处找好看的冬装，我们直接帮你带回来。'],
  },
  {
    icon: Camera,
    en: ['Made for photos', 'Soft fur collars, lace and fluffy knits — pieces that look as good in your travel album as they feel.'],
    zh: ['出片才是重点', '毛毛领、蕾丝、软糯针织，穿上随手一拍就是旅行相册里最好看的那张。'],
  },
  {
    icon: Snowflake,
    en: ['Warm, not bulky', 'Petite-friendly cuts you can layer — for snowy trips, Genting, Cameron, or freezing office aircon.'],
    zh: ['保暖但不臃肿', '小个子友好的版型，可以叠穿：下雪的旅行、云顶、金马伦，或者冷到发抖的办公室冷气都能穿。'],
  },
];

interface WinterSelectionSectionProps {
  lang: 'en' | 'zh';
  liveProducts?: { id: string; name: string; cnName?: string; price?: number; imageUrl?: string; images?: string[]; series?: string }[];
  onOpenProduct?: (productId: string) => void;
  onBrowseAll: () => void;
}

export default function WinterSelectionSection({ lang, liveProducts = [], onOpenProduct, onBrowseAll }: WinterSelectionSectionProps) {
  const zh = lang === 'zh';
  const matches = (p: { name: string; cnName?: string }, piece: WinterPiece) =>
    p.name.trim() === piece.titleEn || (p.cnName || '').trim() === piece.titleZh;
  // Every product whose admin series contains "winter" shows here; curated pieces keep their matched covers.
  const liveWinter = liveProducts.filter(p => /winter|冬/i.test(p.series || ''));
  const cards: (WinterPiece & { liveId?: string })[] = liveWinter.length
    ? liveWinter.map(p => {
        const curated = WINTER_PIECES.find(piece => matches(p, piece));
        if (curated) return { ...curated, liveId: p.id, price: p.price || curated.price };
        return {
          id: p.id, liveId: p.id, titleEn: p.name, titleZh: p.cnName || p.name, colorEn: 'Preorder', colorZh: '预购',
          price: p.price || 0, image: p.imageUrl || '', hoverImage: p.images?.[0] || p.imageUrl || '',
          extraImages: (p.images || []).filter(u => u && u !== p.imageUrl).slice(0, 2),
        };
      })
    : WINTER_PIECES.map(piece => ({ ...piece, liveId: liveProducts.find(p => matches(p, piece))?.id }));

  const pins: { key: string; src: string; card: (typeof cards)[number]; isCover: boolean }[] = [];
  const maxExtra = Math.max(0, ...cards.map(c => (c.extraImages || []).length));
  cards.forEach(c => c.image && pins.push({ key: c.id + '-cover', src: c.image, card: c, isCover: true }));
  for (let i = 0; i < maxExtra; i++) {
    cards.forEach(c => { const src = c.extraImages?.[i]; if (src) pins.push({ key: `${c.id}-${i}`, src, card: c, isCover: false }); });
  }

  // Moodboard: the first five pins take fixed editorial slots; any further pins (more winter products) flow below.
  // Desktop moodboard placement; images keep their natural shape (no cropping), offsets create the collage rhythm.
  const SLOTS = [
    'col-span-2 lg:col-start-8 lg:col-end-13 lg:row-start-1 lg:row-span-2',
    'col-span-1 lg:col-start-1 lg:col-end-5 lg:row-start-2 lg:mt-10',
    'col-span-1 lg:col-start-5 lg:col-end-8 lg:row-start-2 lg:mt-40',
    'col-span-1 lg:col-start-9 lg:col-end-12 lg:row-start-3 lg:-mt-2',
  ];
  const board = pins.slice(0, SLOTS.length);
  const rest = pins.slice(SLOTS.length);
  const open = (pin: (typeof pins)[number]) => (pin.card.liveId && onOpenProduct ? onOpenProduct(pin.card.liveId) : onBrowseAll());
  const coverIndex = (pin: (typeof pins)[number]) => cards.indexOf(pin.card) + 1;
  const caption = (pin: (typeof pins)[number]) => {
    const n = String(coverIndex(pin)).padStart(2, '0');
    const name = zh ? pin.card.titleZh : pin.card.titleEn;
    return pin.isCover ? `(${n}) ${name} — RM ${pin.card.price}` : `(${n}) ${zh ? pin.card.colorZh : pin.card.colorEn}`;
  };
  const Sparkle = ({ className }: { className: string }) => (
    <span aria-hidden className={`pointer-events-none absolute hidden text-[#C99FA5] lg:block ${className}`}>✦</span>
  );

  return (
    <section className="cippy-teaser-section !bg-white" aria-label="Cippy Winter Selection">
      <div className="relative mx-auto max-w-6xl">
        <Sparkle className="left-[46%] top-[30%] text-xs" />
        <Sparkle className="left-[6%] top-[33%] text-[10px]" />
        <Sparkle className="left-[60%] top-[62%] text-sm" />
        <Sparkle className="right-[2%] top-[56%] text-[10px]" />
        <Sparkle className="left-[40%] bottom-[6%] text-xs" />

        <div className="grid grid-cols-2 items-start gap-4 lg:grid-cols-12 lg:gap-x-6 lg:gap-y-6">
          <header className="col-span-2 lg:col-start-1 lg:col-end-8 lg:row-start-1">
            <div className="flex items-baseline justify-between border-b border-[#392a27] pb-2">
              <p className="font-serif text-xs tracking-[0.14em] text-[#392a27]">Nº 01 <span className="mx-1 text-[#C99FA5]">|</span> CIPPY WINTER ARCHIVES</p>
              <p className="font-serif text-xs italic text-[#705F5B]">{zh ? '2026 年 12 月' : 'December 2026'}</p>
            </div>
            <h2 className="mt-4 font-serif text-[40px] font-semibold leading-[1.02] text-[#1f1715] md:text-[60px]">
              {zh ? <>热带女孩，<br />也要有冬天</> : <>where the tropics<br />meet winter</>}
            </h2>
            <p className="mt-4 max-w-md font-serif text-[15px] italic leading-relaxed text-[#5b4a46]">
              {zh
                ? '马来西亚没有冬天，可我们会飞去看雪，会在圣诞和新年拍照，也会在冷气房里冻到发抖。软软的毛毛领、蕾丝和针织，保暖、出片、小个子也穿得好看，这一季，Cippy 帮你带回来。'
                : 'Malaysia has no winter, yet we fly off to see snow, pose for Christmas and New Year, and shiver in office aircon. Soft fur collars, lace and fluffy knits: warm, photogenic and petite-friendly. This season, Cippy brings winter home.'}
            </p>
          </header>

          {board.map((pin, i) => (
            <figure key={pin.key} className={`${SLOTS[i]} m-0`}>
              <button type="button" onClick={() => open(pin)} className="group block w-full text-left">
                <div className="relative overflow-hidden bg-[#f4efe9]">
                  <img src={pin.src} alt={zh ? pin.card.titleZh : pin.card.titleEn} loading="lazy"
                    className="block h-auto w-full transition-transform duration-700 group-hover:scale-[1.03]" />
                  {pin.isCover && (
                    <span className="absolute left-2 top-2 bg-white/90 px-2 py-0.5 font-serif text-[10px] italic tracking-wide text-[#392a27]">preorder</span>
                  )}
                </div>
                <figcaption className="pt-1.5 text-center font-serif text-[12px] italic text-[#5b4a46] lg:text-[13px]">{caption(pin)}</figcaption>
              </button>
            </figure>
          ))}

          <ul className="col-span-2 mt-2 space-y-4 lg:col-start-2 lg:col-end-8 lg:row-start-3 lg:mt-10">
            {REASONS.map(({ en, zh: z }, i) => {
              const [t, d] = zh ? z : en;
              return (
                <li key={en[0]} className="text-center">
                  <p className="font-serif text-[15px] text-[#1f1715]"><span className="text-[#C99FA5]">[{String(i + 1).padStart(2, '0')}]</span> {t}</p>
                  <p className="mx-auto mt-0.5 max-w-xs font-serif text-[13px] italic leading-relaxed text-[#705F5B]">{d}</p>
                </li>
              );
            })}
          </ul>
        </div>

        {rest.length > 0 && (
          <div className="mt-6 columns-2 gap-4 md:columns-3 lg:columns-4">
            {rest.map(pin => (
              <button key={pin.key} type="button" onClick={() => open(pin)} className="group mb-4 block w-full break-inside-avoid text-left">
                <img src={pin.src} alt={zh ? pin.card.titleZh : pin.card.titleEn} loading="lazy" className="block h-auto w-full" />
                <span className="block pt-1.5 text-center font-serif text-[12px] italic text-[#5b4a46]">{caption(pin)}</span>
              </button>
            ))}
          </div>
        )}

        <div className="mt-8 flex flex-col items-center gap-2">
          <button type="button" onClick={onBrowseAll} className="cippy-teaser-btn-primary">
            <ShoppingBag className="w-4 h-4" />
            <span>{zh ? '逛冬季系列' : 'Shop the Winter Edit'}</span>
          </button>
          <p className="font-serif text-[12px] italic text-[#8A7773]">
            {zh ? '全部预购 · 付款后约 7–21 个工作日发货' : 'all preorder · ships in about 7–21 working days'}
          </p>
        </div>
      </div>
    </section>
  );
}
