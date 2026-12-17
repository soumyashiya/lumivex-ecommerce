'use client';

import { useEffect, useState } from 'react';
import { ANNOUNCEMENTS, MOBILE_NOTICE } from '@/lib/data';
import { Flask, ShieldCheck } from '@/components/ui/Icons';

/**
 * Notice strip above the header. Metrics match the reference site: a 52px
 * band on mobile and 34px at desktop, one centred line in the monospace
 * face on the saturated green field, rotating rather than scrolling.
 * Phones swap it for a fixed two-part notice on a rounded sand panel.
 */
export default function AnnounceBar() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (ANNOUNCEMENTS.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % ANNOUNCEMENTS.length),
      5000
    );
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="safe-pt fixed inset-x-0 top-0 z-[60] bg-white tablet:bg-bright">
      <div className="h-[var(--bar-h)] px-smd pt-sm tablet:hidden">
        <p className="flex h-full items-center justify-center gap-smd rounded-card-round bg-sand px-smd text-xs leading-4 text-green-deep">
          <Flask size={24} className="hidden shrink-0 text-green min-[390px]:block" />
          <span>
            <strong className="font-medium">{MOBILE_NOTICE.lead}</strong> {MOBILE_NOTICE.rest}
            <br />
            {MOBILE_NOTICE.source}
          </span>
          <span aria-hidden className="h-lg w-px shrink-0 bg-green/40" />
          <ShieldCheck size={22} className="hidden shrink-0 text-green min-[390px]:block" />
          <span>{MOBILE_NOTICE.aside}</span>
        </p>
      </div>
      <p
        aria-live="polite"
        className="mx-auto hidden h-[var(--bar-h)] max-w-[1568px] items-center justify-center text-balance px-md text-center font-mono text-xs font-medium leading-4 text-black tablet:flex desktop:text-sm desktop:leading-[18px]"
      >
        {ANNOUNCEMENTS[index]}
      </p>
    </div>
  );
}
