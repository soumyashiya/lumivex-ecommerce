'use client';

import { useEffect, useRef, useState } from 'react';
import HeroControls from '@/components/sections/HeroControls';

type Props = {
  src: string;
  className?: string;
  /** False while the slide is off-screen, so idle slides don't decode. */
  active?: boolean;
  /**
   * Seconds from the start of the clip during which a light brand tint sits
   * over the footage. Leave unset for no tint.
   */
  tintUntil?: number;
  /** Adds tap-to-pause over the clip on phones. */
  phoneControls?: boolean;
};

/**
 * The hero's still life, as a short silent loop.
 *
 * Playback is driven from script rather than the `autoplay` attribute, so the
 * clip can never move before we've read the visitor's motion preference or
 * before its slide is the one on show. When reduced motion is preferred it
 * holds on its first frame and gains controls, so the footage is still
 * reachable without the hero animating unasked.
 */
export default function HeroVideo({
  src,
  className,
  active = true,
  tintUntil,
  phoneControls = false,
}: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [reduced, setReduced] = useState(false);
  const [phone, setPhone] = useState(false);
  const [tinted, setTinted] = useState(tintUntil !== undefined);

  // Show the tint only before the scene cut. Checked on every presented video
  // frame (timeupdate alone fires ~4× a second, too coarse to land on the
  // cut), with seek/loop events as a fallback for browsers without
  // requestVideoFrameCallback.
  useEffect(() => {
    const video = ref.current;
    if (tintUntil === undefined || !video) return;

    const check = () => setTinted(video.currentTime < tintUntil);
    let handle = 0;
    const onFrame = () => {
      check();
      handle = video.requestVideoFrameCallback(onFrame);
    };
    const hasFrameCallback = 'requestVideoFrameCallback' in video;
    if (hasFrameCallback) handle = video.requestVideoFrameCallback(onFrame);

    const events = ['timeupdate', 'seeked', 'play', 'loadeddata'] as const;
    events.forEach((e) => video.addEventListener(e, check));
    check();

    return () => {
      if (hasFrameCallback) video.cancelVideoFrameCallback(handle);
      events.forEach((e) => video.removeEventListener(e, check));
    };
  }, [tintUntil]);

  // Phones tap the picture to play or pause, so they never need the native set.
  useEffect(() => {
    if (!phoneControls) return;
    const query = window.matchMedia('(max-width: 767px)');
    const apply = () => setPhone(query.matches);
    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, [phoneControls]);

  const nativeControls = reduced && active && !phone;

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');

    const apply = () => {
      const video = ref.current;
      setReduced(query.matches);
      if (!video) return;

      if (query.matches || !active) {
        video.pause();
        if (query.matches) video.currentTime = 0;
      } else {
        // Rejected play() just leaves the first frame showing, which is a fine
        // resting state — nothing to recover from.
        void video.play().catch(() => {});
      }
    };

    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, [active]);

  return (
    <>
      <video
        ref={ref}
        className={className}
        muted
        loop
        playsInline
        preload="metadata"
        controls={nativeControls}
        aria-hidden={nativeControls ? undefined : true}
        tabIndex={nativeControls ? undefined : -1}
      >
        {/* H.264 transcode of the hero footage. The original is HEVC, which
          Firefox can't decode at all and Chrome only plays where the platform
          supplies a hardware decoder — so it must not be the source here. */}
        <source src={src} type="video/mp4" />
      </video>
      {tintUntil !== undefined && (
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 bg-green-deep/20 transition-opacity duration-200 ${tinted ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
      {phoneControls && <HeroControls video={ref} />}
    </>
  );
}
