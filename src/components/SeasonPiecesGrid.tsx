import React from 'react';
import { stockStatus } from '../lib/seoShared.js';

export interface SeasonProduct {
  id: string; name: string; cnName?: string; price?: number; imageUrl?: string; images?: string[]; detailImages?: string[]; series?: string; stock?: number; sizes?: unknown;
}

// "All <Season> Pieces" grid shared by the Summer and Winter pages: 3:4 photos, real stock labels,
// two columns on phones and four on desktop. Every card opens the shared product page.
export default function SeasonPiecesGrid({ lang, title, products, onOpen, id, coverByName = {} }: {
  lang: 'en' | 'zh'; title: { en: string; zh: string }; products: SeasonProduct[]; onOpen: (id: string) => void; id?: string;
  /** Optional page-specific card cover (e.g. a mirror shot) keyed by exact product name; the product's own photos stay as they are. */
  coverByName?: Record<string, string>;
}) {
  const zh = lang === 'zh';
  if (!products.length) return null;
  return (
    <section id={id} tabIndex={id ? -1 : undefined} className="mt-14 scroll-mt-28 md:mt-20" aria-label={zh ? title.zh : title.en}>
      <div className="mb-5 flex items-baseline justify-between border-b border-[#E7DDD6] pb-3">
        <h3 className="font-serif text-[24px] font-medium text-[#392a27] md:text-[28px]">{zh ? title.zh : title.en}</h3>
        <span className="text-[13px] text-[#705F5B]">{zh ? `共 ${products.length} 件` : `${products.length} pieces`}</span>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
        {products.map((p, i) => {
          const status = stockStatus(p as any);
          const own = p.imageUrl || (p.images && p.images[0]) || '/assets/brand/cippy-logo-cocoa.png';
          const img = coverByName[p.name.trim()] || own;
          const secondary = img !== own ? own : [...(p.images || []), ...(p.detailImages || [])].find(src => src && src !== img);
          return (
            <button key={p.id} type="button" onClick={() => onOpen(p.id)} className="group block text-left"
              aria-label={zh ? `查看 ${p.cnName || p.name}` : `View ${p.name}`}>
              <div className="relative aspect-[3/4] overflow-hidden bg-[#f3ede6]">
                <img src={img} alt={zh ? p.cnName || p.name : p.name} loading="lazy" referrerPolicy="no-referrer"
                  className={`h-full w-full ${p.imageUrl || img !== own ? 'object-cover' : 'object-contain p-8'} transition-transform duration-[900ms] group-hover:scale-[1.025]`} />
                {secondary && <img src={secondary} alt="" aria-hidden="true" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={e => { e.currentTarget.style.display = 'none'; }} className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none" />}
                <span className="absolute left-2 top-2 z-10 bg-[#FFFDFB]/92 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#392a27]">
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
  );
}
