import React from 'react';

interface FaqItem { qEn: string; aEn: string; qZh: string; aZh: string }

// Short FAQ shown on the home page; the FAQPage schema is built from the same list.
export default function HomeFaq({ lang, faqs }: { lang: 'en' | 'zh'; faqs: FaqItem[] }) {
  const zh = lang === 'zh';
  return (
    <section className="mx-auto max-w-3xl px-4 py-10 md:py-14" aria-label={zh ? '常见问题' : 'FAQ'}>
      <p className="cippy-editorial-kicker text-center">FAQ</p>
      <h2 className="cippy-teaser-title !mt-1 text-center !text-[24px] md:!text-[28px]">{zh ? '常见问题' : 'Frequently Asked Questions'}</h2>
      <div className="mt-6 divide-y divide-[#E7DDD6] border-y border-[#E7DDD6]">
        {faqs.map((f) => (
          <details key={f.qEn} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[14px] font-medium text-[#392A27]">
              {zh ? f.qZh : f.qEn}
              <span aria-hidden className="text-[#C99FA5] transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-2 text-[13px] leading-relaxed text-[#5b4a46]">{zh ? f.aZh : f.aEn}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
