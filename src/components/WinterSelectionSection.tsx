import { STOCK_LABEL, stockStatus } from '../lib/seoShared.js';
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
    id: 'pink-lace-knit-set',
    titleEn: 'Lace Cami & V-Neck Knit 2-Piece Set',
    titleZh: '钩花蕾丝背心 + 毛衣罩衫两件套',
    price: 88,
    image: '/assets/winter01/g-cover-pink.webp',
  },
];

// Close-up details: clean texture shots that keep shop clutter out of the moodboard.
const DETAILS = [
  { pieceId: 'pink-lace-knit-set', src: '/assets/winter01/g-detail-pink-lace.webp', en: 'lace that peeks out', zh: '若隐若现的钩花蕾丝' },
  { pieceId: 'pink-lace-knit-set', src: '/assets/winter01/g-detail-pink-knit.webp', en: 'fluffy, never bulky', zh: '软糯却不臃肿' },
];

// Atmosphere photos (no products): snow and soft textures that set the winter mood.
const MOODS = [
  { src: '/assets/winter01/g-mood-deer.webp', en: 'a world slowing down', zh: '世界慢了下来' },
  { src: '/assets/winter01/g-mood-swans.webp', en: 'quiet, snowy mornings', zh: '安静的雪天早晨' },
  { src: '/assets/winter01/g-mood-fur.webp', en: 'soft things only', zh: '只想要软软的东西' },
  { src: '/assets/winter01/g-mood-bridge.webp', en: 'first snow, somewhere far', zh: '在远方，遇见初雪' },
];


// Mirror selfies (faces covered by the phone), linked to their product.
const SELFIES = [
  { src: '/assets/products/cable-cape-set/05.webp', product: 'Cable-Knit Turtleneck Cape & Knit Top Set', en: 'oat cape, worn', zh: '燕麦色斗篷上身' },
  { src: '/assets/products/fur-trim-vest-set/06.webp', product: 'Fur-Trim Cable Vest & Ribbed Knit Top Set', en: 'red fur-trim vest, worn', zh: '红色毛毛领马甲上身' },
];

interface WinterSelectionSectionProps {
  lang: 'en' | 'zh';
  liveProducts?: { id: string; name: string; cnName?: string; price?: number; imageUrl?: string; images?: string[]; series?: string; stock?: number; sizes?: unknown }[];
  onOpenProduct?: (productId: string) => void;
  onBrowseAll: () => void;
}

export default function WinterSelectionSection({ lang, liveProducts = [], onOpenProduct, onBrowseAll }: WinterSelectionSectionProps) {
  const zh = lang === 'zh';
  const matches = (p: { name: string; cnName?: string }, piece: WinterPiece) =>
    p.name.trim() === piece.titleEn || (p.cnName || '').trim() === piece.titleZh;
  const liveIdOf = (piece: WinterPiece) => liveProducts.find(p => matches(p, piece))?.id;
  const open = (liveId?: string) => (liveId && onOpenProduct ? onOpenProduct(liveId) : onBrowseAll());

  // Full "All Winter Pieces" grid: every listed product the Winter filter counts (same series test),
  // featured pieces first so their numbers match the editorial above.
  const allWinter = liveProducts
    .filter(p => /winter|冬/i.test(p.series || ''))
    .sort((a, b) => Number(WINTER_PIECES.some(w => matches(b, w))) - Number(WINTER_PIECES.some(w => matches(a, w))));

  const [pink] = WINTER_PIECES;
  const num = (piece: WinterPiece) => String(WINTER_PIECES.indexOf(piece) + 1).padStart(2, '0');
  const pieceOf = (id: string) => WINTER_PIECES.find(p => p.id === id)!;

  // Gallery-print frame: white mat + soft shadow, shared by every photo so the edit reads as one set.
  const MAT = '';

  const Cover = ({ piece, className }: { piece: WinterPiece; className: string }) => (
    <figure className={`m-0 ${className}`}>
      <button type="button" onClick={() => open(liveIdOf(piece))} className="group block w-full text-left">
        <div className={MAT}>
          <div className="overflow-hidden">
            <img src={piece.image} alt={zh ? piece.titleZh : piece.titleEn} loading="lazy"
              className="block h-auto w-full transition-transform duration-[900ms] ease-out group-hover:scale-[1.025]" />
          </div>
        </div>
        <figcaption className="mt-3 flex items-baseline justify-between gap-3 px-0.5">
          <span className="text-[14px] leading-snug text-[#392a27]">
            <span className="mr-1.5 text-[#C99FA5]">{num(piece)}</span>{zh ? piece.titleZh : piece.titleEn}
          </span>
          <span className="shrink-0 text-[12px] text-[#705F5B]">RM {piece.price}</span>
        </figcaption>
        <span className="mt-1 block px-0.5 text-[10px] font-semibold tracking-[0.16em] text-[#9E6F76]">
          {zh ? '现货 1 件 · 均码' : 'IN STOCK · FREESIZE'}
        </span>
      </button>
    </figure>
  );

  const Detail = ({ index, className }: { index: number; className: string }) => {
    const d = DETAILS[index];
    const piece = pieceOf(d.pieceId);
    return (
      <figure className={`m-0 ${className}`}>
        <button type="button" onClick={() => open(liveIdOf(piece))} className="group block w-full text-left">
          <div className={MAT}>
            <div className="overflow-hidden">
              <img src={d.src} alt={zh ? d.zh : d.en} loading="lazy"
                className="block h-auto w-full transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]" />
            </div>
          </div>
          <figcaption className="mt-2 px-0.5 text-[12.5px] text-[#5b4a46]">
            <span className="mr-1 text-[#C99FA5]">{num(piece)}</span>{zh ? d.zh : d.en}
          </figcaption>
        </button>
      </figure>
    );
  };

  const Mood = ({ index, className }: { index: number; className: string }) => {
    const m = MOODS[index];
    return (
      <figure className={`m-0 ${className}`}>
        <div className={MAT}>
          <img src={m.src} alt="" loading="lazy" className="block h-auto w-full" />
        </div>
        <figcaption className="cippy-script mt-2 text-center text-[23px] leading-none text-[#9E6F76]">{zh ? m.zh : m.en}</figcaption>
      </figure>
    );
  };

  const Selfie = ({ index, className }: { index: number; className: string }) => {
    const x = SELFIES[index];
    const id = liveProducts.find(p => p.name === x.product)?.id;
    return (
      <figure className={`m-0 ${className}`}>
        <button type="button" onClick={() => open(id)} className="group block w-full text-left">
          <div className="overflow-hidden"><img src={x.src} alt={zh ? x.zh : x.en} loading="lazy" className="block aspect-[3/5] w-full object-cover transition-transform duration-[900ms] group-hover:scale-[1.03]" /></div>
          <figcaption className="mt-2 px-0.5 text-[12.5px] text-[#5b4a46]">{zh ? x.zh : x.en}</figcaption>
        </button>
      </figure>
    );
  };

  return (
    <section className="cippy-teaser-section !bg-[#f7f3ec]" aria-label="Cippy Winter Collection">
      <div className="mx-auto max-w-6xl py-4 md:py-8">
        {/* Opening spread: full-bleed film photo with the title written across it */}
        <div className="relative -mt-4 overflow-hidden md:-mt-8" style={{ marginInline: 'calc(-1 * clamp(16px, 4vw, 64px))' }}>
          <img src="/assets/winter01/g-mood-deer.webp" alt="" className="block h-[62vh] max-h-[620px] min-h-[380px] w-full scale-105 object-cover object-[50%_75%] blur-[0.6px]" />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#392a27]/25 via-transparent to-[#392a27]/30" />
          <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.22] mix-blend-overlay"
            style={{ backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")" }} />
          <div className="absolute inset-x-0 top-4 flex justify-between px-5 font-mono text-[10px] tracking-[0.3em] text-white md:px-10">
            <span>CIPPY</span><span>WINTER COLLECTION · EP 01</span>
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center text-[#fbf7f1]">
            <p className="text-[14px] tracking-[0.08em] text-white md:text-[17px]">
              {zh ? '热带女孩的冬天 · 第一集' : 'winter in the tropics · episode one'}
            </p>
            <h2 className="cippy-script mt-2 text-[56px] leading-[0.95] drop-shadow-[0_2px_18px_rgba(57,42,39,0.35)] md:text-[112px]">
              Winter Collection
            </h2>
          </div>
          <div className="absolute inset-x-0 bottom-4 text-center font-mono text-[10px] tracking-[0.3em] text-white">
            KUALA LUMPUR · DECEMBER 2026
          </div>
        </div>

        {/* Liner-notes spread */}
        <div className="relative mt-10 grid gap-6 md:mt-16 lg:grid-cols-12 lg:gap-x-10">
          <p aria-hidden className="absolute -left-2 top-6 hidden origin-top-left translate-y-full -rotate-90 whitespace-nowrap font-mono text-[10px] tracking-[0.3em] text-[#705F5B] lg:block">
            01 — CIPPY WINTER — EP 01
          </p>
          <img src="/assets/winter01/g-mood-fur.webp" alt="" className="block w-full lg:col-span-6 lg:col-start-2" />
          <div className="flex flex-col lg:col-span-5">
            <p className="font-mono text-[11px] tracking-[0.28em] text-[#392a27]">
              EP. 01 <span className="mx-2 text-[#C99FA5]">·</span>
              {Array.from({ length: Math.max(allWinter.length, WINTER_PIECES.length) }, (_, i) => String(i + 1).padStart(2, '0')).map(n => <span key={n} className="mr-3">{n}</span>)}
            </p>
            <p className="mt-5 text-[15px] leading-relaxed text-[#392a27]">
              {zh
                ? '马来西亚没有冬天，可我们会飞去看雪，也想在照片里好看。这一季，Cippy 把冬天带回来。'
                : 'Malaysia has no winter, yet we fly off to see snow and want to look lovely in every photo. This season, Cippy brings winter home.'}
            </p>
            <dl className="mt-8 grid grid-cols-2 gap-y-4 font-mono text-[11px] tracking-[0.18em] text-[#392a27] lg:mt-auto lg:text-right">
              {[
                [zh ? '发布' : 'RELEASE', '12 · 2026'],
                [zh ? '版型' : 'FIT', zh ? '均码 · 小个子友好' : 'FREESIZE · PETITE'],
                [zh ? '发货' : 'SHIPS', zh ? '7–21 个工作日' : '7–21 WORKING DAYS'],
                [zh ? '方式' : 'FORMAT', zh ? '现货 / 预购' : 'IN STOCK / PREORDER'],
              ].map(([k, v]) => (
                <div key={k} className="lg:col-span-2">
                  <dt className="font-semibold text-[#9E6F76]">{k}</dt>
                  <dd className="mt-1 text-[#5b4a46]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Mobile: one full-width photo, then an even pair, repeated, so rows always line up. */}
        <div className="mt-8 space-y-7 lg:hidden">
          {(() => {
            const tile = (src: string, alt: string, label: React.ReactNode, onClick?: () => void, full = false, script = false) => (
              <figure className="m-0">
                <button type="button" onClick={onClick} disabled={!onClick} className="block w-full text-left">
                  <img src={src} alt={alt} loading="lazy"
                    className={`block w-full object-cover ${full ? "h-auto" : "aspect-[3/5]"}`} />
                </button>
                <figcaption className={script ? 'cippy-script mt-1.5 whitespace-nowrap text-center text-[19px] leading-none text-[#9E6F76]' : 'mt-2 text-[13px] leading-snug text-[#392a27]'}>{label}</figcaption>
              </figure>
            );
            const pieceLabel = (piece: WinterPiece) => (
              <span className="flex items-baseline justify-between gap-3">
                <span><span className="mr-1.5 text-[#C99FA5]">{num(piece)}</span>{zh ? piece.titleZh : piece.titleEn}</span>
                <span className="shrink-0 text-[#705F5B]">RM {piece.price}</span>
              </span>
            );
            const small = (n: string, text: string) => <><span className="mr-1 text-[#C99FA5]">{n}</span><span className="text-[#5b4a46]">{text}</span></>;
            const d = (i: number) => { const x = DETAILS[i]; const p = pieceOf(x.pieceId); return tile(x.src, zh ? x.zh : x.en, small(num(p), zh ? x.zh : x.en), () => open(liveIdOf(p))); };
            const m = (i: number, full = false) => tile(MOODS[i].src, '', zh ? MOODS[i].zh : MOODS[i].en, undefined, full, true);
            const sf = (i: number) => { const x = SELFIES[i]; const id = liveProducts.find(p => p.name === x.product)?.id; return tile(x.src, '', <span className="text-[#5b4a46]">{zh ? x.zh : x.en}</span>, () => open(id)); };
            const pair = (l: React.ReactNode, r: React.ReactNode) => <div className="grid grid-cols-2 gap-3">{l}{r}</div>;
            return (
              <>
                {tile(pink.image, zh ? pink.titleZh : pink.titleEn, pieceLabel(pink), () => open(liveIdOf(pink)), true)}
                {pair(sf(0), sf(1))}
                <div className="mx-auto w-2/3">{m(1)}</div>
              </>
            );
          })()}
          <p className="text-center text-[10px] font-semibold tracking-[0.16em] text-[#9E6F76]">{zh ? '两件套现货 1 件 · 均码' : '2-PIECE SET: 1 IN STOCK · FREESIZE'}</p>
        </div>

        <div className="hidden lg:block">
        {/* The lace & knit set */}
        <div className="mt-10 grid grid-cols-2 items-start gap-x-4 gap-y-8 md:mt-20 lg:grid-cols-12 lg:gap-x-8">
          <Mood index={1} className="col-span-1 lg:col-span-3 lg:mt-24" />
          <Cover piece={pink} className="col-span-1 lg:col-span-5" />
          <div className="col-span-2 grid grid-cols-2 gap-x-4 gap-y-8 lg:col-span-4 lg:pt-10">
            <Selfie index={0} className="col-span-1" />
            <Selfie index={1} className="col-span-1 lg:mt-16" />
          </div>
        </div>


        </div>

        {allWinter.length > 0 && (
          <section className="mt-14 md:mt-20" aria-label={zh ? '全部冬季单品' : 'All Winter Pieces'}>
            <div className="mb-5 flex items-baseline justify-between border-b border-[#E7DDD6] pb-3">
              <h3 className="font-serif text-[24px] font-medium text-[#392a27] md:text-[28px]">{zh ? '全部冬季单品' : 'All Winter Pieces'}</h3>
              <span className="text-[13px] text-[#705F5B]">{zh ? `共 ${allWinter.length} 件` : `${allWinter.length} pieces`}</span>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
              {allWinter.map((p, i) => {
                const status = stockStatus(p as any) as keyof typeof STOCK_LABEL;
                const img = p.imageUrl || (p.images && p.images[0]) || '/assets/brand/cippy-logo-cocoa.png';
                return (
                  <button key={p.id} type="button" onClick={() => open(p.id)} className="group block text-left"
                    aria-label={zh ? `查看 ${p.cnName || p.name}` : `View ${p.name}`}>
                    <div className="relative aspect-[3/4] overflow-hidden bg-[#f3ede6]">
                      <img src={img} alt={zh ? p.cnName || p.name : p.name} loading="lazy"
                        className={`h-full w-full ${p.imageUrl ? 'object-cover' : 'object-contain p-8'} transition-transform duration-[900ms] group-hover:scale-[1.025]`} />
                      <span className="absolute left-2 top-2 bg-[#FFFDFB]/92 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#392a27]">
                        {status === 'InStock' ? (zh ? '现货' : 'In stock') : status === 'PreOrder' ? (zh ? '预购' : 'Preorder') : (zh ? '售罄' : 'Sold out')}
                      </span>
                    </div>
                    <span className="mt-2.5 block px-0.5 text-[14px] font-medium leading-snug text-[#392a27]">
                      <span className="mr-1.5 text-[#C99FA5]">{String(i + 1).padStart(2, '0')}</span>{zh ? p.cnName || p.name : p.name}
                    </span>
                    {p.price ? <span className="mt-1 block px-0.5 text-[14px] font-semibold text-[#392a27]">RM {Number(p.price).toFixed(2)}</span> : null}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        <p aria-hidden className="cippy-script mt-16 select-none text-center text-[72px] leading-none text-[#392a27] md:mt-24 md:text-[160px]">Winter Collection</p>

        <div className="mt-6 text-center md:mt-8">
          <div className="mx-auto mb-6 h-px w-16 bg-[#C99FA5]" />
          <p className="text-[13px] tracking-[0.04em] text-[#5b4a46]">
            {zh ? '在马来西亚也买得到 · 出片 · 保暖不臃肿' : 'sourced for Malaysia · made for photos · warm, never bulky'}
          </p>
          <button type="button" onClick={onBrowseAll} className="cippy-teaser-btn-primary mt-5">
            {zh ? '逛冬季系列' : 'Shop the Winter Collection'}
          </button>
          <p className="mt-3 text-[12px] text-[#5b4a46]">
            {zh ? '现货 1–3 个工作日发货 · 预购约 7–21 个工作日' : 'In stock ships in 1–3 working days · preorder in about 7–21'}
          </p>
        </div>

      </div>
    </section>
  );
}
