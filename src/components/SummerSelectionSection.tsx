import React from 'react';
import SeasonPiecesGrid, { SeasonProduct } from './SeasonPiecesGrid';
import LinerRow from './LinerRow';
import { stockStatus } from '../lib/seoShared.js';
import { BRAND_INTRO } from '../lib/seoShared.js';

// Summer uses the same magazine layout as the Winter page: film-style opening photo, a short story,
// staggered real outfit and detail photos, then the full "All Summer Pieces" grid.
// The editorial styling images are supplied by the shop and link to the listed catalogue pieces.
const P = '/assets/products';

// Featured Summer pieces (matched to the live catalogue by exact English name).
const FEATURED = [
  { key: 'pleated', name: 'Cream High-Waist Pleated Mini Skirt', cover: `${P}/cream-pleated-skirt/06-cover.webp` },
  { key: 'skort', name: 'Cream Polka-Dot Slit Skort', cover: `${P}/cream-polka-skort/01.webp` },
  { key: 'black', name: 'Black Polka-Dot A-Line Mini Skirt', cover: `${P}/black-polka-mini-skirt/01.webp` },
] as const;
type FeaturedKey = typeof FEATURED[number]['key'];

// Close-ups and alternate views, each tied to the piece it shows.
const DETAILS: { piece: FeaturedKey; src: string; en: string; zh: string }[] = [
  { piece: 'pleated', src: `${P}/cream-pleated-skirt/02.webp`, en: 'fine knife pleats', zh: '细密百褶' },
  { piece: 'pleated', src: `${P}/cream-pleated-skirt/05.webp`, en: 'pleats, worn', zh: '百褶裙上身' },
  { piece: 'skort', src: `${P}/cream-polka-skort/03.webp`, en: 'shorts built in', zh: '内里是短裤' },
  { piece: 'black', src: `${P}/black-polka-mini-skirt/03.webp`, en: 'two back pockets', zh: '后面两个小口袋' },
];

interface Props {
  lang: 'en' | 'zh';
  liveProducts?: SeasonProduct[];
  onOpenProduct?: (productId: string) => void;
  onBrowseAll: () => void;
}

export default function SummerSelectionSection({ lang, liveProducts = [], onOpenProduct, onBrowseAll }: Props) {
  const zh = lang === 'zh';
  const isWinter = (p: SeasonProduct) => /winter|冬/i.test(p.series || '');
  const byName = (name: string) => liveProducts.find(p => p.name.trim() === name);
  const open = (id?: string) => (id && onOpenProduct ? onOpenProduct(id) : onBrowseAll());

  // Same rule as the Summer filter: every listed product that is not Winter. Featured pieces first.
  const featuredNames: string[] = FEATURED.map(f => f.name);
  const allSummer = liveProducts.filter(p => !isWinter(p))
    .sort((a, b) => {
      const ia = featuredNames.indexOf(a.name.trim()), ib = featuredNames.indexOf(b.name.trim());
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  const num = (name: string) => {
    const i = allSummer.findIndex(p => p.name.trim() === name);
    return i === -1 ? '' : String(i + 1).padStart(2, '0');
  };
  const featured = (key: FeaturedKey) => FEATURED.find(f => f.key === key)!;
  const statusText = (p?: SeasonProduct) => {
    if (!p) return '';
    const s = stockStatus(p as any);
    return s === 'InStock' ? (zh ? '现货' : 'IN STOCK') : s === 'PreOrder' ? (zh ? '预购' : 'PREORDER') : (zh ? '售罄' : 'SOLD OUT');
  };

  const Cover = ({ k, className = '' }: { k: FeaturedKey; className?: string }) => {
    const f = featured(k); const p = byName(f.name);
    if (!p) return null;
    return (
      <figure className={`m-0 ${className}`}>
        <button type="button" onClick={() => open(p.id)} className="group block w-full text-left">
          <div className="overflow-hidden">
            <img src={f.cover} alt={zh ? p.cnName || p.name : p.name} loading="lazy"
              className="block aspect-[3/4] w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.025]" />
          </div>
          <figcaption className="mt-3 flex items-baseline justify-between gap-3 px-0.5">
            <span className="text-[14px] leading-snug text-[#392a27]">
              <span className="mr-1.5 text-[#C99FA5]">{num(f.name)}</span>{zh ? p.cnName || p.name : p.name}
            </span>
            <span className="shrink-0 text-[14px] font-semibold text-[#392a27]">RM {Number(p.price).toFixed(2)}</span>
          </figcaption>
          <span className="mt-1 block px-0.5 text-[11px] font-semibold tracking-[0.12em] text-[#9E6F76]">{statusText(p)}</span>
        </button>
      </figure>
    );
  };

  const Detail = ({ i, className = '', ratio = 'aspect-[3/4]' }: { i: number; className?: string; ratio?: string }) => {
    const d = DETAILS[i]; const f = featured(d.piece); const p = byName(f.name);
    if (!p) return null;
    return (
      <figure className={`m-0 ${className}`}>
        <button type="button" onClick={() => open(p.id)} className="group block w-full text-left">
          <div className="overflow-hidden">
            <img src={d.src} alt={zh ? d.zh : d.en} loading="lazy"
              className={`block w-full ${ratio} object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.04]`} />
          </div>
          <figcaption className="mt-2 px-0.5 text-[12.5px] text-[#5b4a46]">
            <span className="mr-1 text-[#C99FA5]">{num(f.name)}</span>{zh ? d.zh : d.en}
          </figcaption>
        </button>
      </figure>
    );
  };

  const Mood = ({ className = '' }: { className?: string }) => (
    <figure className={`m-0 ${className}`}>
      <img src="/assets/winter01/g-summer-ducks.webp" alt="" loading="lazy" className="block aspect-[4/5] w-full object-cover" />
      <figcaption className="cippy-script mt-2 whitespace-nowrap text-center text-[22px] leading-none text-[#9E6F76]">{zh ? '清凉的夏日午后' : 'slow, sunny afternoons'}</figcaption>
    </figure>
  );

  return (
    <section className="cippy-teaser-section cippy-season-grade !bg-[#f7f3ec]" aria-label="Cippy Summer Collection">
      <div className="mx-auto max-w-6xl py-4 md:py-8">
        {/* Opening spread: full-bleed sunny photo of two Summer pieces, title written across it */}
        <div className="relative -mt-4 overflow-hidden md:-mt-8" style={{ marginInline: 'calc(-1 * clamp(16px, 4vw, 64px))' }}>
          <img src="/assets/winter01/g-summer-boats.webp" alt=""
            className="block h-[62vh] max-h-[620px] min-h-[380px] w-full object-cover object-[50%_55%]" fetchPriority="high" />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#392a27]/35 via-[#392a27]/10 to-[#392a27]/70" />
          <div className="absolute inset-x-0 top-4 flex justify-between px-5 font-mono text-[10px] tracking-[0.3em] text-white md:px-10">
            <span>CIPPY</span><span>SUMMER COLLECTION · EP 01</span>
          </div>
          <div className="absolute inset-x-0 bottom-12 flex flex-col items-center px-4 text-center text-[#fbf7f1] md:bottom-16">
            <p className="text-[14px] tracking-[0.08em] text-white drop-shadow md:text-[17px]">
              {zh ? '热带的夏天 · 第一集' : 'summer in the tropics · episode one'}
            </p>
            <h1 className="cippy-script mt-1 text-[50px] leading-[0.95] drop-shadow-[0_2px_18px_rgba(57,42,39,0.6)] md:text-[104px]">
              Summer in the Tropics
            </h1>
          </div>
          <div className="absolute inset-x-0 bottom-4 text-center font-mono text-[10px] tracking-[0.3em] text-white">
            KUALA LUMPUR · SUMMER EDIT
          </div>
        </div>

        {/* A discreet shop shortcut below the opening spread. */}
        {allSummer.length > 0 && (
          <div className="mt-4 flex justify-center md:mt-6">
            <button type="button" aria-controls="summer-pieces"
              onClick={() => { const grid = document.getElementById('summer-pieces'); if (grid) { grid.focus({ preventScroll: true }); grid.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); } }}
              className="inline-flex min-h-[44px] items-center gap-2 border-b border-[#392A27] px-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-[#392A27] hover:text-[#9E6F76] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
              <span>{zh ? `浏览夏季全部 ${allSummer.length} 件` : `Shop Summer · ${allSummer.length} pieces`}</span><span aria-hidden="true">↓</span>
            </button>
          </div>
        )}

        {/* Liner-notes spread */}
        <div className="relative mt-10 grid gap-6 md:mt-16 lg:grid-cols-12 lg:gap-x-10">
          <p aria-hidden className="absolute -left-2 top-6 hidden origin-top-left translate-y-full -rotate-90 whitespace-nowrap font-mono text-[10px] tracking-[0.3em] text-[#705F5B] lg:block">
            01 — CIPPY SUMMER — EP 01
          </p>
<LinerRow lang={lang} liveProducts={liveProducts} onOpen={open} className="lg:col-span-10 lg:col-start-2" shots={[
            { src: '/assets/vol01/editorial-mirror/01-pleated.jpg', product: 'Cream High-Waist Pleated Mini Skirt', en: 'cream pleats', zh: '奶油百褶裙' },
            { src: '/assets/vol01/editorial-mirror/02-layered.jpg', product: 'Layered Scoop & Flare 3-Piece Set', en: 'monochrome layers', zh: '黑白撞色三件套' },
            { src: '/assets/vol01/editorial-mirror/03-lace-bolero.jpg', product: 'Lace-Trim Bolero Top', en: 'cocoa lace', zh: '深咖蕾丝上衣' },
            { src: '/assets/vol01/editorial-mirror/04-bow-knit.jpg', product: 'Square-Neck Bow Knit', en: 'bow knit & dots', zh: '蝴蝶结针织穿搭' },
          ]} />
          <div className="flex flex-col lg:col-span-8 lg:col-start-3">
            <p className="font-mono text-[11px] tracking-[0.28em] text-[#392a27]">
              EP. 01 <span className="mx-2 text-[#C99FA5]">·</span>{zh ? `${allSummer.length} 件夏季单品` : `${allSummer.length} SUMMER PIECES`}
            </p>
            <p className="mt-5 text-[15px] leading-relaxed text-[#392a27]">
              {zh
                ? '阳光、绿植和一条好穿的波点裙。奶油白配黑白波点，轻盈、好动，也很出片。'
                : 'Sun, greenery and a polka-dot skirt you can move in. Cream and black-and-white dots — light, easy and lovely in photos.'}
            </p>
            <p className="mt-3 text-[14px] leading-relaxed text-[#5b4a46]">{zh ? BRAND_INTRO.zh : BRAND_INTRO.en}</p>
            <dl className="mt-8 grid grid-cols-2 gap-y-4 font-mono text-[11px] tracking-[0.18em] text-[#392a27] lg:mt-auto lg:text-right">
              {[
                [zh ? '系列' : 'EDIT', zh ? '夏季 · 波点与百褶' : 'SUMMER · DOTS & PLEATS'],
                [zh ? '版型' : 'FIT', zh ? 'S–M · 小个子友好' : 'S–M · PETITE'],
                [zh ? '现货' : 'READY STOCK', zh ? '1–3 个工作日发货' : 'SHIPS IN 1–3 WORKING DAYS'],
                [zh ? '预购' : 'PREORDER', zh ? '付款后约 7–21 个工作日' : '≈7–21 WORKING DAYS'],
              ].map(([k, v]) => (
                <div key={k} className="lg:col-span-2">
                  <dt className="font-semibold text-[#9E6F76]">{k}</dt>
                  <dd className="mt-1 text-[#5b4a46]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Close-ups (indoor), then the ducks mood photo; the outdoor on-body covers were removed. */}
        <div className="mt-10 grid grid-cols-2 gap-3 md:mt-16 lg:mx-auto lg:max-w-5xl lg:grid-cols-4 lg:gap-6">
          <Detail i={0} /><Detail i={1} /><Detail i={2} /><Detail i={3} />
        </div>
        <div className="mx-auto mt-10 w-2/3 lg:w-1/3"><Mood /></div>

        <SeasonPiecesGrid id="summer-pieces" lang={lang} title={{ en: 'All Summer Pieces', zh: '全部夏季单品' }} coverByName={{
          // Summer page only: mirror shots as card covers where the shop has one for that piece.
          'Cream High-Waist Pleated Mini Skirt': '/assets/vol01/editorial-mirror/01-pleated.jpg',
          'Layered Scoop & Flare 3-Piece Set': '/assets/vol01/editorial-mirror/02-layered.jpg',
          'Lace-Trim Bolero Top': '/assets/vol01/editorial-mirror/03-lace-bolero.jpg',
          'Square-Neck Bow Knit': '/assets/vol01/editorial-mirror/04-bow-knit.jpg',
          'Ivory Collar Ribbed Tee': '/assets/products/ivory-collar-tee/mirror.webp',
        }} products={allSummer} onOpen={(id) => open(id)} />

        <p aria-hidden className="cippy-script mt-16 select-none text-center text-[72px] leading-none text-[#392a27] md:mt-24 md:text-[160px]">Summer Collection</p>

        <div className="mt-6 text-center md:mt-8">
          <div className="mx-auto mb-6 h-px w-16 bg-[#C99FA5]" />
          <button type="button" onClick={onBrowseAll} className="cippy-teaser-btn-primary">
            {zh ? '逛夏季系列' : 'Shop the Summer Collection'}
          </button>
          <p className="mt-3 text-[12px] text-[#5b4a46]">
            {zh ? '现货 1–3 个工作日发货 · 预购约 7–21 个工作日' : 'In stock ships in 1–3 working days · preorder in about 7–21'}
          </p>
        </div>
      </div>
    </section>
  );
}
