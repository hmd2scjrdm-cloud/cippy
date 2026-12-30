import React from 'react';

const KEY = 'cippy-season-picked';

interface SeasonPickerProps {
  lang: 'en' | 'zh';
  show: boolean;
  onPick: (season: 'winter' | 'summer') => void;
}

// First-visit chooser: Winter jumps to the Winter Collection, Summer to the everyday shop wall.
export default function SeasonPicker({ lang, show, onPick }: SeasonPickerProps) {
  const [open, setOpen] = React.useState(false);
  const zh = lang === 'zh';

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (!show || params.get('product') || params.get('collection') || window.location.pathname !== '/') { setOpen(false); return; }
    try {
      const prev = sessionStorage.getItem(KEY);
      if (prev === 'winter' || prev === 'summer') onPick(prev);
      else if (!prev) setOpen(true);
    } catch { setOpen(true); }
  }, [show]);

  const choose = (season: 'winter' | 'summer' | null) => {
    try { sessionStorage.setItem(KEY, season || 'skip'); } catch { /* ignore */ }
    setOpen(false);
    onPick(season || 'summer');
  };

  if (!open) return null;

  const Card = ({ season, img, title, sub }: { season: 'winter' | 'summer'; img: string; title: string; sub: string }) => (
    <button type="button" onClick={() => choose(season)} className="group relative block overflow-hidden text-left">
      <img src={img} alt="" className="block aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#392a27]/60 via-transparent to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-3 text-[#fbf7f1]">
        <div className="cippy-script leading-none" style={{ fontSize: 34 }}>{title}</div>
        <div className="mt-1 text-[11px] tracking-[0.04em] text-white/90">{sub}</div>
      </div>
    </button>
  );

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-[#392a27]/45 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className="w-full max-w-lg bg-[#f7f3ec] p-5 shadow-2xl md:p-7">
        <p className="cippy-editorial-kicker text-center">CIPPY</p>
        <h2 className="cippy-teaser-title !mt-1 text-center !text-[22px] md:!text-[26px]">
          {zh ? '你在找哪个季节的衣服？' : 'Which season are you dressing for?'}
        </h2>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Card season="winter" img="/assets/products/cable-cape-set/01.webp" title="Winter"
            sub={zh ? '旅行 · 看雪 · 冷气房' : 'travel · snow · aircon'} />
          <Card season="summer" img="/assets/products/black-polka-mini-skirt/01.webp" title="Summer"
            sub={zh ? '马来西亚日常' : 'everyday Malaysia'} />
        </div>
        <button type="button" onClick={() => choose(null)} className="mx-auto mt-4 block text-[12px] text-[#705F5B] underline underline-offset-4">
          {zh ? '随便逛逛' : 'Just browsing'}
        </button>
      </div>
    </div>
  );
}
