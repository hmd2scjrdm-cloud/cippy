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
        };
      })
    : WINTER_PIECES.map(piece => ({ ...piece, liveId: liveProducts.find(p => matches(p, piece))?.id }));

  return (
    <section className="cippy-teaser-section" aria-label="Cippy Winter Selection">
      <div className="mx-auto max-w-2xl text-center">
        <p className="cippy-editorial-kicker">CIPPY · WINTER EPISODE 01</p>
        <div className="cippy-teaser-script cippy-script mt-1">Winter Selection</div>
        <h2 className="cippy-teaser-title mt-1">
          {zh ? '为什么 Cippy 要做冬装？' : 'Why winter, in Malaysia?'}
        </h2>
        <p className="cippy-teaser-desc mx-auto mt-3">
          {zh
            ? '马来西亚没有冬天，但我们会去旅行、会过圣诞和新年，也想穿得好看。在这里很难买到既保暖、又出片、小个子也能穿的冬装，所以 Cippy 帮你挑好了。'
            : "Malaysia has no winter—but we still travel, celebrate Christmas and New Year, and want to look our best. Winter pieces that are warm, photogenic and petite-friendly are hard to find here, so Cippy picked them for you."}
        </p>
      </div>

      <div className={`mx-auto mt-7 grid grid-cols-2 gap-3 md:gap-5 ${cards.length > 2 ? "max-w-5xl md:grid-cols-3 lg:grid-cols-4" : "max-w-3xl"}`}>
        {cards.map(piece => {
          const liveId = piece.liveId;
          return (
            <button
              key={piece.id}
              type="button"
              onClick={() => (liveId && onOpenProduct ? onOpenProduct(liveId) : onBrowseAll())}
              className="group text-left"
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-[#f1ebe4]">
                <img src={piece.image} alt={zh ? piece.titleZh : piece.titleEn} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500 group-hover:opacity-0" />
                <img src={piece.hoverImage} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <span className="cippy-script pointer-events-none absolute right-3 top-2 text-2xl text-[#392a27]/45 md:text-3xl">Cippy</span>
                <span className="absolute bottom-2 left-2 bg-[#fffdfb]/90 px-2 py-1 text-[9px] font-semibold tracking-[0.14em] text-[#392a27]">PREORDER</span>
              </div>
              <div className="pt-2.5">
                <div className="text-[10px] tracking-[0.12em] text-[#9E6F76] uppercase">{zh ? piece.colorZh : piece.colorEn}</div>
                <div className="mt-0.5 font-serif text-sm leading-snug text-[#392a27] md:text-base">{zh ? piece.titleZh : piece.titleEn}</div>
                <div className="mt-1 text-xs font-medium text-[#705F5B]">RM {piece.price}</div>
              </div>
            </button>
          );
        })}
      </div>

      <ul className="mx-auto mt-8 grid max-w-3xl gap-4 border-t border-[#e7ddd6] pt-6 md:grid-cols-3">
        {REASONS.map(({ icon: Icon, en, zh: z }) => {
          const [t, d] = zh ? z : en;
          return (
            <li key={en[0]} className="flex gap-3 md:flex-col md:items-center md:text-center">
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#9E6F76]" />
              <span className="text-[13px] leading-relaxed text-[#392a27]">
                <strong className="font-semibold">{t}</strong>
                <span className="mt-0.5 block text-[#705F5B]">{d}</span>
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mt-7 flex flex-col items-center gap-2">
        <button type="button" onClick={onBrowseAll} className="cippy-teaser-btn-primary">
          <ShoppingBag className="w-4 h-4" />
          <span>{zh ? '逛冬季系列' : 'Shop Winter'}</span>
        </button>
        <p className="text-[11px] text-[#8A7773]">
          {zh ? '全部预购 · 付款后约 7–21 个工作日发货' : 'All preorder · ships in about 7–21 working days'}
        </p>
      </div>
    </section>
  );
}
