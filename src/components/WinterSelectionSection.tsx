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
    image: '/assets/winter01/g-cover-fur.webp',
  },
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
  { pieceId: 'fur-collar-knit', src: '/assets/winter01/g-detail-fur-collar.webp', en: 'cloud-soft faux-fur collar', zh: '云朵一样的毛毛领' },
  { pieceId: 'pink-lace-knit-set', src: '/assets/winter01/g-detail-pink-lace.webp', en: 'lace that peeks out', zh: '若隐若现的钩花蕾丝' },
  { pieceId: 'pink-lace-knit-set', src: '/assets/winter01/g-detail-pink-knit.webp', en: 'fluffy, never bulky', zh: '软糯却不臃肿' },
  { pieceId: 'fur-collar-knit', src: '/assets/winter01/g-b2-04-fur-collar-cardigan-flatlay.webp', en: 'khaki, up close', zh: '卡其色细节' },
];

// Atmosphere photos (no products): snow and soft textures that set the winter mood.
const MOODS = [
  { src: '/assets/winter01/g-mood-deer.webp', en: 'a world slowing down', zh: '世界慢了下来' },
  { src: '/assets/winter01/g-mood-swans.webp', en: 'quiet, snowy mornings', zh: '安静的雪天早晨' },
  { src: '/assets/winter01/g-mood-fur.webp', en: 'soft things only', zh: '只想要软软的东西' },
  { src: '/assets/winter01/g-mood-bridge.webp', en: 'first snow, somewhere far', zh: '在远方，遇见初雪' },
];

// More Winter Ep. 01 pieces; names and prices get added once they are listed in admin.
const COMING = [
  { src: '/assets/winter01/g-b2-01-fur-trim-cable-vest.webp', en: 'Fur-trim cable knit vest', zh: '毛毛边麻花针织背心' },
  { src: '/assets/winter01/g-b2-02-contrast-collar-knits.webp', en: 'Contrast-collar V-neck knit', zh: '撞色翻领 V 领毛衣' },
  { src: '/assets/winter01/g-b2-03-knit-mini-skirts.webp', en: 'Contrast-hem knit mini skirt', zh: '撞色边针织短裙' },
  { src: '/assets/winter01/g-b2-05-ribbed-v-neck-knits.webp', en: 'Ribbed V-neck knit top', zh: '螺纹 V 领针织上衣' },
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
          <span className="text-[13px] leading-snug text-[#392a27]">
            <span className="mr-1.5 text-[#C99FA5]">{num(piece)}</span>{zh ? piece.titleZh : piece.titleEn}
          </span>
          <span className="shrink-0 text-[12px] text-[#705F5B]">RM {piece.price}</span>
        </figcaption>
        <span className="mt-1 block px-0.5 text-[10px] font-semibold tracking-[0.16em] text-[#9E6F76]">
          {zh ? '预购 · 均码' : 'PREORDER · FREESIZE'}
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
          <figcaption className="mt-2 px-0.5 text-[11px] text-[#8A7773]">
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
        <figcaption className="cippy-script mt-2 text-center text-[20px] leading-none text-[#B98A91]">{zh ? m.zh : m.en}</figcaption>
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
          <div className="absolute inset-x-0 top-4 flex justify-between px-5 font-mono text-[9px] tracking-[0.32em] text-white/80 md:px-10">
            <span>CIPPY</span><span>WINTER COLLECTION · EP 01</span>
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center text-[#fbf7f1]">
            <p className="text-[13px] tracking-[0.08em] text-white/85 md:text-[16px]">
              {zh ? '热带女孩的冬天 · 第一集' : 'winter in the tropics · episode one'}
            </p>
            <h2 className="cippy-script mt-2 text-[56px] leading-[0.95] drop-shadow-[0_2px_18px_rgba(57,42,39,0.35)] md:text-[112px]">
              Winter Collection
            </h2>
          </div>
          <div className="absolute inset-x-0 bottom-4 text-center font-mono text-[9px] tracking-[0.32em] text-white/75">
            KUALA LUMPUR · DECEMBER 2026
          </div>
        </div>

        {/* Liner-notes spread */}
        <div className="relative mt-10 grid gap-6 md:mt-16 lg:grid-cols-12 lg:gap-x-10">
          <p aria-hidden className="absolute -left-2 top-6 hidden origin-top-left translate-y-full -rotate-90 whitespace-nowrap font-mono text-[9px] tracking-[0.32em] text-[#8A7773] lg:block">
            01 — CIPPY WINTER COLLECTION — EPISODE 01 — PETITE FIT
          </p>
          <img src="/assets/winter01/g-mood-fur.webp" alt="" className="block w-full lg:col-span-6 lg:col-start-2" />
          <div className="flex flex-col lg:col-span-5">
            <p className="font-mono text-[10px] tracking-[0.3em] text-[#392a27]">
              EP. 01 <span className="mx-2 text-[#C99FA5]">·</span>
              {['01', '02', '03', '04', '05', '06'].map(n => <span key={n} className="mr-3">{n}</span>)}
            </p>
            <p className="mt-5 text-[15px] leading-relaxed text-[#392a27]">
              {zh
                ? '马来西亚没有冬天，可我们会飞去看雪，也想在照片里好看。这一季，Cippy 把冬天带回来。'
                : 'Malaysia has no winter, yet we fly off to see snow and want to look lovely in every photo. This season, Cippy brings winter home.'}
            </p>
            <dl className="mt-8 grid grid-cols-2 gap-y-4 font-mono text-[10px] tracking-[0.2em] text-[#392a27] lg:mt-auto lg:text-right">
              {[
                [zh ? '发布' : 'RELEASE', '12 · 2026'],
                [zh ? '版型' : 'FIT', zh ? '均码 · 小个子友好' : 'FREESIZE · PETITE'],
                [zh ? '发货' : 'SHIPS', zh ? '7–21 个工作日' : '7–21 WORKING DAYS'],
                [zh ? '方式' : 'FORMAT', zh ? '预购' : 'PREORDER'],
              ].map(([k, v]) => (
                <div key={k} className="lg:col-span-2">
                  <dt className="font-semibold text-[#9E6F76]">{k}</dt>
                  <dd className="mt-1 text-[#705F5B]">{v}</dd>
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
                    className={`block w-full object-cover ${full ? 'h-auto' : 'aspect-[4/5]'}`} />
                </button>
                <figcaption className={script ? 'cippy-script mt-1.5 text-center text-[19px] leading-none text-[#B98A91]' : 'mt-2 text-[12px] leading-snug text-[#392a27]'}>{label}</figcaption>
              </figure>
            );
            const pieceLabel = (piece: WinterPiece) => (
              <span className="flex items-baseline justify-between gap-3">
                <span><span className="mr-1.5 text-[#C99FA5]">{num(piece)}</span>{zh ? piece.titleZh : piece.titleEn}</span>
                <span className="shrink-0 text-[#705F5B]">RM {piece.price}</span>
              </span>
            );
            const small = (n: string, text: string) => <><span className="mr-1 text-[#C99FA5]">{n}</span><span className="text-[#705F5B]">{text}</span></>;
            const d = (i: number) => { const x = DETAILS[i]; const p = pieceOf(x.pieceId); return tile(x.src, zh ? x.zh : x.en, small(num(p), zh ? x.zh : x.en), () => open(liveIdOf(p))); };
            const m = (i: number, full = false) => tile(MOODS[i].src, '', zh ? MOODS[i].zh : MOODS[i].en, undefined, full, true);
            const c = (i: number) => tile(COMING[i].src, zh ? COMING[i].zh : COMING[i].en, small(String(WINTER_PIECES.length + i + 1).padStart(2, '0'), zh ? COMING[i].zh : COMING[i].en), onBrowseAll);
            const pair = (l: React.ReactNode, r: React.ReactNode) => <div className="grid grid-cols-2 gap-3">{l}{r}</div>;
            return (
              <>
                {tile(fur.image, zh ? fur.titleZh : fur.titleEn, pieceLabel(fur), () => open(liveIdOf(fur)), true)}
                {pair(d(0), d(3))}
                {pair(d(1), m(1))}
                {tile(pink.image, zh ? pink.titleZh : pink.titleEn, pieceLabel(pink), () => open(liveIdOf(pink)), true)}
                {pair(d(2), c(0))}
                {pair(c(1), c(2))}
                {tile(COMING[3].src, zh ? COMING[3].zh : COMING[3].en, small('06', zh ? COMING[3].zh : COMING[3].en), onBrowseAll, true)}
              </>
            );
          })()}
          <p className="text-center text-[10px] font-semibold tracking-[0.16em] text-[#9E6F76]">{zh ? '全部预购 · 均码' : 'ALL PREORDER · FREESIZE'}</p>
        </div>

        <div className="hidden lg:block">
        {/* Chapter one: the fur collar cardigan */}
        <div className="mt-10 grid grid-cols-2 items-start gap-x-4 gap-y-8 md:mt-14 lg:grid-cols-12 lg:gap-x-8">
          <Cover piece={fur} className="col-span-2 lg:col-span-5" />
          <div className="col-span-2 grid grid-cols-2 gap-x-4 gap-y-8 lg:col-span-7 lg:gap-x-8 lg:pt-16">
            <Detail index={0} className="col-span-1" />
            <Detail index={1} className="col-span-1 lg:mt-12" />
            <Detail index={3} className="col-span-1 lg:col-start-1" />
          </div>
        </div>

        {/* Chapter two: the lace & knit set */}
        <div className="mt-12 grid grid-cols-2 items-start gap-x-4 gap-y-8 md:mt-20 lg:grid-cols-12 lg:gap-x-8">
          <Mood index={1} className="col-span-1 lg:col-span-3 lg:mt-24" />
          <Cover piece={pink} className="col-span-1 lg:col-span-5" />
          <Detail index={2} className="col-span-2 mx-auto w-2/3 lg:col-span-4 lg:mt-40 lg:w-full" />
        </div>

        {/* More pieces from the same episode, woven into the same board */}
        <div className="mt-12 grid grid-cols-2 items-start gap-x-4 gap-y-8 md:mt-20 lg:grid-cols-12 lg:gap-x-8">
          {COMING.map((c, i) => (
            <figure key={c.src} className={`m-0 ${['lg:col-span-4', 'lg:col-span-3 lg:mt-20', 'lg:col-span-5 lg:mt-8', 'lg:col-span-4 lg:col-start-5'][i]}`}>
              <img src={c.src} alt={zh ? c.zh : c.en} loading="lazy" className="block h-auto w-full" />
              <figcaption className="mt-2 px-0.5 text-[12px] text-[#392a27]">
                <span className="mr-1.5 text-[#C99FA5]">{String(WINTER_PIECES.length + i + 1).padStart(2, '0')}</span>{zh ? c.zh : c.en}
              </figcaption>
            </figure>
          ))}
        </div>

        </div>

        <p aria-hidden className="cippy-script mt-16 select-none text-center text-[72px] leading-none text-[#392a27] md:mt-24 md:text-[160px]">Winter Collection</p>

        <div className="mt-6 text-center md:mt-8">
          <div className="mx-auto mb-6 h-px w-16 bg-[#C99FA5]" />
          <p className="text-[12px] tracking-[0.06em] text-[#705F5B]">
            {zh ? '在马来西亚也买得到 · 出片 · 保暖不臃肿' : 'sourced for Malaysia · made for photos · warm, never bulky'}
          </p>
          <button type="button" onClick={onBrowseAll} className="cippy-teaser-btn-primary mt-5">
            {zh ? '逛冬季系列' : 'Shop the Winter Collection'}
          </button>
          <p className="mt-3 text-[11px] text-[#8A7773]">
            {zh ? '全部预购 · 付款后约 7–21 个工作日发货' : 'All preorder · ships in about 7–21 working days'}
          </p>
        </div>

        {moreWinter.length > 0 && (
          <div className="mt-14 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-8">
            {moreWinter.map((p, i) => (
              <button key={p.id} type="button" onClick={() => open(p.id)} className="group block text-left">
                <div className={MAT}>
                  <div className="aspect-[3/4] overflow-hidden">
                    <img src={p.imageUrl} alt={zh ? p.cnName || p.name : p.name} loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-[900ms] group-hover:scale-[1.025]" />
                  </div>
                </div>
                <span className="mt-3 flex items-baseline justify-between gap-3 px-0.5 text-[13px] text-[#392a27]">
                  <span><span className="mr-1.5 text-[#C99FA5]">{String(WINTER_PIECES.length + i + 1).padStart(2, '0')}</span>{zh ? p.cnName || p.name : p.name}</span>
                  {p.price ? <span className="shrink-0 text-[12px] text-[#705F5B]">RM {p.price}</span> : null}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
