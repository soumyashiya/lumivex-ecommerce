'use client';

import { useEffect, useState, type RefObject } from 'react';
import { Play } from '@/components/ui/Icons';

/**
 * Phone-only control for the hero clip: tap anywhere on the picture to pause
 * or play. Nothing is drawn while it plays; a play disc shows while paused,
 * including when the browser blocks autoplay.
 */
export default function HeroControls({
  video: ref,
}: {
  video: RefObject<HTMLVideoElement | null>;
}) {
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const sync = () => setPlaying(!video.paused);
    video.addEventListener('play', sync);
    video.addEventListener('pause', sync);
    // Let the autoplay attempt settle before reporting a paused clip.
    const t = window.setTimeout(sync, 600);

    return () => {
      window.clearTimeout(t);
      video.removeEventListener('play', sync);
      video.removeEventListener('pause', sync);
    };
  }, [ref]);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) void video.play().catch(() => {});
    else video.pause();
  };

  return (
    <div data-dark className="tablet:hidden">
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? 'Pause video' : 'Play video'}
        className="absolute inset-0 z-10 flex items-center justify-center focus-visible:-outline-offset-4"
      >
        <span
          className={`flex size-[56px] items-center justify-center rounded-pill border-2 border-white/90 bg-black/45 text-white transition-opacity duration-200 ease-ag ${
            playing ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <Play size={28} />
        </span>
      </button>
    </div>
  );
}
