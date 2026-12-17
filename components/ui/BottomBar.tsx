'use client';

import { useEffect, useState, type ReactNode, type RefObject } from 'react';

/**
 * Phone-only action bar pinned to the bottom edge. It stands in for the page's
 * own button (`watch`): hidden while that button is on screen, and once the
 * footer comes into view so it never covers the legal copy.
 *
 * While it shows, `data-dock` lifts the chat button clear of it (globals.css).
 */
export default function BottomBar({
  watch,
  label,
  children,
}: {
  watch: RefObject<HTMLElement | null>;
  label: string;
  children: ReactNode;
}) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScreen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) onScreen.add(e.target);
        else onScreen.delete(e.target);
      });
      setShow(onScreen.size === 0);
    });
    [watch.current, document.querySelector('footer')].forEach((el) => {
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [watch]);

  return (
    <div
      role="region"
      aria-label={label}
      inert={!show}
      data-dock={show}
      className={`fixed inset-x-0 bottom-0 z-30 flex items-center gap-md border-t border-[color:var(--border-soft)] bg-white px-lg pb-[calc(12px+env(safe-area-inset-bottom))] pt-smd transition-[transform,visibility] duration-300 ease-ag tablet:hidden ${
        show ? 'translate-y-0' : 'invisible translate-y-full'
      }`}
    >
      {children}
    </div>
  );
}
