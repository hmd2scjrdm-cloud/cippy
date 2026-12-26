import React from 'react';
import { ArrowRight, Plane, Camera, Snowflake, ShoppingBag } from 'lucide-react';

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
    image: '/assets/winter01/fur-04-apricot-mannequin.webp',
    hoverImage: '/assets/winter01/fur-01-apricot-model-1.webp',
  },
  {
    id: 'pink-lace-knit-set',
    titleEn: 'Lace Cami & V-Neck Knit 2-Piece Set',
    titleZh: '钩花蕾丝背心 + 毛衣罩衫两件套',
    colorEn: 'Dusty Rose · Freesize',
    colorZh: '雾粉色 · 均码',
    price: 88,
    image: '/assets/winter01/pink-04-pink-knit-mannequin.webp',
    hoverImage: '/assets/winter01/pink-01-pink-knit-model-1.webp',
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
  liveProducts?: { id: string; name: string; cnName?: string }[];
  onOpenProduct?: (productId: string) => void;
  onBrowseAll: () => void;
}

export default function WinterSelectionSection({ lang, liveProducts = [], onOpenProduct, onBrowseAll }: WinterSelectionSectionProps) {
  const zh = lang === 'zh';
  const liveIdFor = (piece: WinterPiece) =>
    liveProducts.find(p => p.name.trim() === piece.titleEn || (p.cnName || '').trim() === piece.titleZh)?.id;

  return (
    <section className="cippy-teaser-section" aria-label="Cippy Winter Selection">
      <div className="cippy-teaser-hero">
        <div className="cippy-teaser-hero-media">
          <img src="/assets/winter01/fur-02-apricot-model-2.webp" alt="Cippy Winter Selection" loading="lazy" />
        </div>

        <div className="cippy-teaser-hero-body">
          <div>
            <p className="cippy-editorial-kicker">CIPPY WINTER SELECTION · EPISODE 01 · PREORDER</p>
            <div className="cippy-teaser-script cippy-script">Winter Selection</div>
            <h2 className="cippy-teaser-title">
              {zh ? '为什么 Cippy 要做冬装？' : 'Why winter, in Malaysia?'}
            </h2>
            <p className="cippy-teaser-desc">
              {zh
                ? '马来西亚没有冬天，但我们会去旅行、会过圣诞和新年，也想穿得好看。在这里很难买到既保暖、又出片、小个子也能穿的冬装，所以 Cippy 帮你挑好了。'
                : "Malaysia has no winter—but we still travel, celebrate Christmas and New Year, and want to look our best. Finding winter pieces here that are warm, photogenic and petite-friendly is hard, so Cippy picked them for you."}
            </p>
          </div>

          <ul className="mt-5 grid gap-3">
            {REASONS.map(({ icon: Icon, en, zh: z }) => {
              const [t, d] = zh ? z : en;
              return (
                <li key={en[0]} className="flex gap-3 text-[#392a27]">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#9E6F76]" />
                  <span className="text-sm leading-relaxed">
                    <strong className="font-semibold">{t}</strong>
                    <span className="block text-[#705F5B]">{d}</span>
                  </span>
                </li>
              );
            })}
          </ul>

          <p className="mt-4 text-xs text-[#8A7773]">
            {zh ? '本系列全部为预购，付款后约 7–21 个工作日发货。' : 'All pieces are preorder · ships in about 7–21 working days after payment.'}
          </p>

          <div className="cippy-teaser-actions">
            <button type="button" onClick={onBrowseAll} className="cippy-teaser-btn-primary">
              <ShoppingBag className="w-4 h-4" />
              <span>{zh ? '逛冬季系列' : 'Shop Winter'}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="cippy-teaser-strip-head">
        <div>
          <p className="cippy-editorial-kicker">WINTER EP. 01 · {WINTER_PIECES.length} PIECES</p>
          <h3>{zh ? '冬季精选' : 'The Winter Edit'}</h3>
        </div>
      </div>

      <div className="cippy-teaser-grid">
        {WINTER_PIECES.map(piece => {
          const liveId = liveIdFor(piece);
          return (
            <button
              key={piece.id}
              type="button"
              onClick={() => (liveId && onOpenProduct ? onOpenProduct(liveId) : onBrowseAll())}
              className="cippy-teaser-card group"
            >
              <div className="cippy-teaser-card-media relative">
                <img src={piece.image} alt={zh ? piece.titleZh : piece.titleEn} loading="lazy" className="transition-opacity duration-300 group-hover:opacity-0" />
                <img src={piece.hoverImage} alt="" aria-hidden loading="lazy" className="!absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <span className="cippy-teaser-card-num">PREORDER</span>
              </div>
              <div className="cippy-teaser-card-body">
                <div className="cippy-teaser-card-tag">{zh ? piece.colorZh : piece.colorEn}</div>
                <div className="cippy-teaser-card-title">{zh ? piece.titleZh : piece.titleEn}</div>
                <div className="mt-1 flex items-center gap-1 text-xs font-medium text-[#705F5B]">
                  RM {piece.price}
                  <ArrowRight className="h-3 w-3" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
