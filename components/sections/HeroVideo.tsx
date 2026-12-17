'use client';

import { useEffect, useRef, useState } from 'react';
import HeroControls from '@/components/sections/HeroControls';

/** Upright phones get the portrait cut; a phone on its side is wide enough for
 *  the landscape one. */
const WIDE = '(min-width: 768px), (orientation: landscape)';

type Props = {
  src: string;
  /** Portrait cut for upright phones. Only one of the two is fetched. */
  srcMobile?: string;
  /** First frame of each cut, shown until the clip can play. */
  poster?: string;
  posterMobile?: string;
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
  srcMobile,
  poster,
  posterMobile,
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

  // Browsers pick a <source> once, so rotating the phone or resizing has to
  // ask for the choice to be made again.
  useEffect(() => {
    if (!srcMobile) return;
    const query = window.matchMedia(WIDE);
    const swap = () => {
      const video = ref.current;
      if (!video) return;
      const wasPlaying = !video.paused;
      video.load();
      if (wasPlaying) void video.play().catch(() => {});
    };
    query.addEventListener('change', swap);
    return () => query.removeEventListener('change', swap);
  }, [srcMobile]);

  const nativeControls = reduced && active && !phone;

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');

    const apply = () => {
      const video = ref.current;
      setReduced(query.matches);
      if (!video) return;
      // iOS only lets a clip start unasked when it is muted, and the attribute
      // from the server markup isn't always applied to the property.
      video.muted = true;

      if (query.matches || !active) {
        video.pause();
        if (query.matches) video.currentTime = 0;
      } else {
        // Rejected play() (iOS Low Power Mode, for one) leaves the still
        // showing, which is a fine resting state — nothing to recover from.
        void video.play().catch(() => {});
      }
    };

    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, [active]);

  return (
    <>
      {/* iPhones draw nothing for a clip that hasn't started, so a still of the
          first frame sits behind it. */}
      {poster && (
        <picture>
          {posterMobile && <source srcSet={poster} media={WIDE} />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={posterMobile ?? poster}
            alt=""
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </picture>
      )}
      <video
        ref={ref}
        className={`relative ${className ?? ''}`}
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
        {/* The wide cut comes first: a browser that ignores `media` here then
          falls back to it at every width. */}
        <source
          src={src}
          type="video/mp4"
          media={srcMobile ? WIDE : undefined}
        />
        {srcMobile && <source src={srcMobile} type="video/mp4" />}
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
