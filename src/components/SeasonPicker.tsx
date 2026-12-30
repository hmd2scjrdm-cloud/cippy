import React from 'react';

const KEY = 'cippy-season-welcome-v2';

interface SeasonPickerProps {
  lang: 'en' | 'zh';
  show: boolean;
  onPick: (season: 'winter' | 'summer') => void;
}

// First-visit chooser: Winter jumps to the Winter Collection, Summer to the everyday shop wall.
export default function SeasonPicker({ lang, show, onPick }: SeasonPickerProps) {
  const [open, setOpen] = React.useState(false);
  const zh = lang === 'zh';
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const titleId = React.useId();
  const dismissed = React.useRef(false);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (!show || params.has('product') || params.has('collection') || params.has('season') ||
      params.get('view') === 'all' || window.location.pathname !== '/') {
      setOpen(false);
      return;
    }
    if (dismissed.current) return;
    let seen = false;
    try { seen = Boolean(localStorage.getItem(KEY)); } catch { /* unavailable */ }
    try { seen ||= Boolean(sessionStorage.getItem(KEY)); } catch { /* unavailable */ }
    if (!seen) setOpen(true);
  }, [show]);

  React.useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.querySelector<HTMLElement>('button')?.focus();
    return () => {
      document.body.style.overflow = overflow;
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open]);

  const choose = (season: 'winter' | 'summer' | null) => {
    dismissed.current = true;
    try { localStorage.setItem(KEY, season || 'skip'); } catch { /* ignore */ }
    try { sessionStorage.setItem(KEY, season || 'skip'); } catch { /* ignore */ }
    setOpen(false);
    if (season) onPick(season);
  };

  const onDialogKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      choose(null);
      return;
    }
    if (event.key !== 'Tab') return;
    const buttons = Array.from(dialogRef.current?.querySelectorAll<HTMLButtonElement>('button:not([disabled])') || []) as HTMLButtonElement[];
    const first = buttons[0], last = buttons[buttons.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault(); last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first?.focus();
    }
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
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-[#392a27]/45 p-4 backdrop-blur-sm" onClick={event => { if (event.target === event.currentTarget) choose(null); }}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={onDialogKey} className="relative max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto bg-[#f7f3ec] p-5 shadow-2xl md:p-7">
        <button type="button" aria-label={zh ? '关闭季节选择' : 'Close season selection'} onClick={() => choose(null)} className="absolute right-1.5 top-1.5 flex h-11 w-11 items-center justify-center text-2xl text-[#392A27] hover:bg-[#E7DDD6]/60 focus-visible:outline focus-visible:outline-2">×</button>
        <p className="cippy-editorial-kicker text-center">CIPPY</p>
        <h2 id={titleId} className="cippy-teaser-title !mt-1 text-center !text-[22px] md:!text-[26px]">
          {zh ? '你在找哪个季节的衣服？' : 'Which season are you dressing for?'}
        </h2>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Card season="winter" img="/assets/products/cable-cape-set/01.webp" title="Winter"
            sub={zh ? '旅行 · 看雪 · 冷气房' : 'travel · snow · aircon'} />
          <Card season="summer" img="/assets/products/black-polka-mini-skirt/01.webp" title="Summer"
            sub={zh ? '马来西亚日常' : 'everyday Malaysia'} />
        </div>
        <button type="button" onClick={() => choose(null)} className="mx-auto mt-4 block min-h-[44px] px-3 text-[12px] text-[#705F5B] underline underline-offset-4">
          {zh ? '随便逛逛' : 'Just browsing'}
        </button>
      </div>
    </div>
  );
}
