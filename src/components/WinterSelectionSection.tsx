import React from 'react';

interface WinterPiece {
  id: string;
  titleEn: string;
  titleZh: string;
  price: number;
  image: string;
}

// Product names here must match the names used in admin so the card can open the live product.
const WINTER_PIECES: WinterPiece[] = [
  {
    id: 'fur-collar-knit',
    titleEn: 'Faux-Fur Collar Wool-Blend Cardigan',
    titleZh: '大翻领环保毛毛毛衣',
    price: 102,
    image: '/assets/winter01/cover-fur.webp',
  },
  {
    id: 'pink-lace-knit-set',
    titleEn: 'Lace Cami & V-Neck Knit 2-Piece Set',
    titleZh: '钩花蕾丝背心 + 毛衣罩衫两件套',
    price: 88,
    image: '/assets/winter01/cover-pink.webp',
  },
];

// Close-up details: clean texture shots that keep shop clutter out of the moodboard.
const DETAILS = [
  { pieceId: 'fur-collar-knit', src: '/assets/winter01/detail-fur-collar.webp', en: 'cloud-soft faux-fur collar', zh: '云朵一样的毛毛领' },
  { pieceId: 'pink-lace-knit-set', src: '/assets/winter01/detail-pink-lace.webp', en: 'lace that peeks out', zh: '若隐若现的钩花蕾丝' },
  { pieceId: 'pink-lace-knit-set', src: '/assets/winter01/detail-pink-knit.webp', en: 'fluffy, never bulky', zh: '软糯却不臃肿' },
];

// Atmosphere photos (no products): snow and soft textures that set the winter mood.
const MOODS = [
  { src: '/assets/winter01/mood-deer.webp', en: 'a world slowing down', zh: '世界慢了下来' },
  { src: '/assets/winter01/mood-swans.webp', en: 'quiet, snowy mornings', zh: '安静的雪天早晨' },
  { src: '/assets/winter01/mood-fur.webp', en: 'soft things only', zh: '只想要软软的东西' },
  { src: '/assets/winter01/mood-bridge.webp', en: 'first snow, somewhere far', zh: '在远方，遇见初雪' },
];

interface WinterSelectionSectionProps {
  lang: 'en' | 'zh';
  liveProducts?: { id: string; name: string; cnName?: string; price?: number; imageUrl?: string; series?: string }[];
  onOpenProduct?: (productId: string) => void;
  onBrowseAll: () => void;
}

export default function WinterSelectionSection({ lang, liveProducts = [], onOpenProduct, onBrowseAll }: WinterSelectionSectionProps) {
  const zh = lang === 'zh';
  const matches = (p: { name: string; cnName?: string }, piece: WinterPiece) =>
    p.name.trim() === piece.titleEn || (p.cnName || '').trim() === piece.titleZh;
  const liveIdOf = (piece: WinterPiece) => liveProducts.find(p => matches(p, piece))?.id;
  const open = (liveId?: string) => (liveId && onOpenProduct ? onOpenProduct(liveId) : onBrowseAll());

  // Any other product whose admin series mentions winter is listed below the moodboard.
  const moreWinter = liveProducts.filter(
    p => /winter|冬/i.test(p.series || '') && !WINTER_PIECES.some(piece => matches(p, piece)) && p.imageUrl
  );

  const [fur, pink] = WINTER_PIECES;
  const num = (piece: WinterPiece) => String(WINTER_PIECES.indexOf(piece) + 1).padStart(2, '0');
  const pieceOf = (id: string) => WINTER_PIECES.find(p => p.id === id)!;

  const Cover = ({ piece, className }: { piece: WinterPiece; className: string }) => (
    <figure className={`m-0 ${className}`}>
      <button type="button" onClick={() => open(liveIdOf(piece))} className="group block w-full text-left">
        <div className="relative overflow-hidden bg-[#f4efe9]">
          <img src={piece.image} alt={zh ? piece.titleZh : piece.titleEn} loading="lazy"
            className="block h-auto w-full transition-transform duration-700 group-hover:scale-[1.03]" />
          <span className="cippy-script pointer-events-none absolute right-3 top-1 text-2xl text-[#392a27]/40 md:text-3xl">Cippy</span>
        </div>
        <figcaption className="pt-2 text-center font-serif text-[13px] italic text-[#392a27]">
          ({num(piece)}) {zh ? piece.titleZh : piece.titleEn} — RM {piece.price}
          <span className="block text-[11px] not-italic tracking-[0.14em] text-[#C99FA5]">PREORDER</span>
        </figcaption>
      </button>
    </figure>
  );

  const Detail = ({ index, className }: { index: number; className: string }) => {
    const d = DETAILS[index];
    const piece = pieceOf(d.pieceId);
    return (
      <figure className={`m-0 ${className}`}>
        <button type="button" onClick={() => open(liveIdOf(piece))} className="group block w-full text-left">
          <div className="overflow-hidden">
            <img src={d.src} alt={zh ? d.zh : d.en} loading="lazy"
              className="block h-auto w-full transition-transform duration-700 group-hover:scale-[1.04]" />
          </div>
          <figcaption className="pt-1.5 text-center font-serif text-[12px] italic text-[#705F5B]">
            ({num(piece)}) {zh ? d.zh : d.en}
          </figcaption>
        </button>
      </figure>
    );
  };

  const Mood = ({ index, className }: { index: number; className: string }) => {
    const m = MOODS[index];
    return (
      <figure className={`m-0 ${className}`}>
        <img src={m.src} alt="" loading="lazy" className="block h-auto w-full" />
        <figcaption className="pt-1.5 text-center font-serif text-[12px] italic text-[#8A7773]">{zh ? m.zh : m.en}</figcaption>
      </figure>
    );
  };

  return (
    <section className="cippy-teaser-section !bg-white" aria-label="Cippy Winter Selection">
      <div className="relative mx-auto max-w-6xl">
        <span aria-hidden className="pointer-events-none absolute left-[45%] top-[24%] hidden text-xs text-[#C99FA5] lg:block">✦</span>
        <span aria-hidden className="pointer-events-none absolute left-[3%] top-[62%] hidden text-[10px] text-[#C99FA5] lg:block">✦</span>

        <div className="grid grid-cols-2 items-start gap-x-4 gap-y-6 lg:grid-cols-12 lg:gap-x-6 lg:gap-y-8">
          <header className="col-span-2 lg:col-start-1 lg:col-end-8 lg:row-start-1">
            <div className="flex items-baseline justify-between border-b border-[#392a27] pb-2">
              <p className="font-serif text-xs tracking-[0.14em] text-[#392a27]">
                Nº 01 <span className="mx-1 text-[#C99FA5]">|</span> CIPPY WINTER ARCHIVES
              </p>
              <p className="font-serif text-xs italic text-[#705F5B]">{zh ? '2026 年 12 月' : 'December 2026'}</p>
            </div>
            <h2 className="mt-4 font-serif text-[40px] font-semibold leading-[1.02] text-[#1f1715] md:text-[60px]">
              {zh ? <>热带女孩，<br />也要有冬天</> : <>where the tropics<br />meet winter</>}
            </h2>
            <p className="mt-4 max-w-md font-serif text-[15px] italic leading-relaxed text-[#5b4a46]">
              {zh
                ? '马来西亚没有冬天，可我们会飞去看雪，也想在照片里好看。这一季，Cippy 把冬天带回来。'
                : 'Malaysia has no winter, yet we fly off to see snow and want to look lovely in every photo. This season, Cippy brings winter home.'}
            </p>
          </header>

          <Cover piece={fur} className="col-span-2 lg:col-start-8 lg:col-end-13 lg:row-start-1 lg:row-span-2" />

          <Mood index={0} className="col-span-2 lg:col-start-1 lg:col-end-8 lg:row-start-2 lg:mt-2" />

          <Detail index={0} className="col-span-1 lg:col-start-1 lg:col-end-5 lg:row-start-3" />
          <Mood index={1} className="col-span-1 lg:col-start-5 lg:col-end-8 lg:row-start-3 lg:mt-16" />
          <Detail index={1} className="col-span-1 lg:col-start-9 lg:col-end-12 lg:row-start-3 lg:mt-6" />
          <Mood index={2} className="col-span-1 lg:col-start-9 lg:col-end-13 lg:row-start-4 lg:mt-10" />

          <Cover piece={pink} className="col-span-1 lg:col-start-2 lg:col-end-6 lg:row-start-4" />
          <Detail index={2} className="col-span-1 lg:col-start-6 lg:col-end-9 lg:row-start-4 lg:mt-24" />

          <Mood index={3} className="col-span-2 lg:col-start-2 lg:col-end-6 lg:row-start-5 lg:-mt-6" />
          <div className="col-span-2 text-center lg:col-start-7 lg:col-end-12 lg:row-start-5 lg:self-center">
            <p className="font-serif text-[14px] leading-loose text-[#392a27]">
              {zh ? (
                <><span className="text-[#C99FA5]">(01)</span> 在马来西亚也买得到 · <span className="text-[#C99FA5]">(02)</span> 出片 · <span className="text-[#C99FA5]">(03)</span> 保暖不臃肿</>
              ) : (
                <><span className="text-[#C99FA5]">(01)</span> sourced for Malaysia · <span className="text-[#C99FA5]">(02)</span> made for photos · <span className="text-[#C99FA5]">(03)</span> warm, never bulky</>
              )}
            </p>
            <button type="button" onClick={onBrowseAll}
              className="mt-4 !font-serif text-[18px] italic text-[#392a27] underline decoration-[#C99FA5] decoration-1 underline-offset-[6px] transition-colors hover:text-[#9E6F76]">
              {zh ? '逛冬季系列 →' : 'shop the winter edit →'}
            </button>
            <p className="mt-2 font-serif text-[12px] italic text-[#8A7773]">
              {zh ? '全部预购 · 付款后约 7–21 个工作日发货' : 'all preorder · ships in about 7–21 working days'}
            </p>
          </div>
        </div>

        {moreWinter.length > 0 && (
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {moreWinter.map((p, i) => (
              <button key={p.id} type="button" onClick={() => open(p.id)} className="group block text-left">
                <div className="aspect-[3/4] overflow-hidden bg-[#f4efe9]">
                  <img src={p.imageUrl} alt={zh ? p.cnName || p.name : p.name} loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                </div>
                <span className="block pt-2 text-center font-serif text-[13px] italic text-[#392a27]">
                  ({String(WINTER_PIECES.length + i + 1).padStart(2, '0')}) {zh ? p.cnName || p.name : p.name}{p.price ? ` — RM ${p.price}` : ''}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
