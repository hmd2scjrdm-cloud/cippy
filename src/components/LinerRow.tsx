import React from 'react';

// Liner-notes row on the season pages: real mirror shots, one per listed piece, each opening its
// product. Phones scroll sideways (one row, no page overflow); desktop shows them as equal columns.
export interface LinerShot { src: string; product: string; en: string; zh: string }

export default function LinerRow({ lang, shots, liveProducts, onOpen, className = '' }: {
  lang: 'en' | 'zh'; shots: LinerShot[]; liveProducts: { id: string; name: string }[]; onOpen: (id?: string) => void; className?: string;
}) {
  const zh = lang === 'zh';
  const items = shots.map(s => ({ ...s, id: liveProducts.find(p => p.name.trim() === s.product)?.id })).filter(s => s.id);
  const cols = items.length >= 4 ? 'lg:grid-cols-4' : items.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2';
  return (
    <div className={`min-w-0 ${className}`}>
      {items.length > 2 && <p className="mb-2 flex items-center justify-between gap-2 text-[11px] font-medium tracking-[0.10em] text-[#705F5B] lg:hidden"><span>{zh ? `左右滑动 · ${items.length} 套穿搭` : `SWIPE TO EXPLORE · ${items.length} LOOKS`}</span><span aria-hidden="true" className="text-base">→</span></p>}
      <div className={`-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 lg:mx-0 lg:grid ${cols} lg:gap-4 lg:overflow-visible lg:px-0`}>
        {items.map(s => (
          <figure key={s.src} className="m-0 w-[44%] shrink-0 snap-start lg:w-auto">
            <button type="button" onClick={() => onOpen(s.id)} className="group block w-full text-left"
              aria-label={zh ? `查看 ${s.zh}` : `View ${s.product}`}>
              <div className="overflow-hidden">
                <img src={s.src} alt={zh ? s.zh : s.en} loading="lazy"
                  className="block aspect-[2/3] w-full object-cover object-[50%_40%] transition-transform duration-[900ms] group-hover:scale-[1.03]" />
              </div>
              <figcaption className="mt-2 text-[12.5px] leading-snug text-[#5b4a46]">{zh ? s.zh : s.en}</figcaption>
            </button>
          </figure>
        ))}
      </div>
    </div>
  );
}
