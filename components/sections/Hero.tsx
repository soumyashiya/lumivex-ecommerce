'use client';

import { HERO_SLIDES } from '@/lib/data';
import { ButtonLink } from '@/components/ui/Button';
import HeroVideo from '@/components/sections/HeroVideo';

/**
 * Video hero. Desktop: full-bleed, screen height under the header, with the
 * copy over the clip's left side on a soft shade. Tablets: the clip runs full
 * width at its own 16:9, nothing cropped, with the copy underneath on green.
 * Phones: a portrait cut of the clip in a rounded 3:4 panel, the headline over
 * the empty floor at its foot, and the two buttons and the research-only
 * notice on the page beneath it.
 *
 * The headline and body come from the first (video) entry in HERO_SLIDES;
 * the still slides are kept in data but no longer shown.
 */
export default function Hero() {
  const slide = HERO_SLIDES.find((s) => s.kind === 'video') ?? HERO_SLIDES[0];

  return (
    <section
      id="home"
      className="relative bg-shell tablet:overflow-hidden tablet:bg-green-deep desktop:h-[calc(100svh-var(--chrome-h))] desktop:max-h-[860px] desktop:min-h-[640px]"
    >
      {/* The player panel on phones. From tablet it has no box of its own, so
          its children lay out against the section.

          The clip is a 3:4 cut, and the panel holds that ratio at every phone
          size so `object-cover` never has anything to trim. Width is what
          gives: the panel runs edge to edge until 3:4 would push it past the
          height budget, and from there it takes the budget's own width and
          centres. Without that cap a short screen — an iPhone SE, or a Fold
          opened to 673 × 841 — squeezed the box wider than 3:4 and cover ate
          the difference off the top and bottom of the frame: 18% on the SE
          and 35% on the fold, which took the man's head off.

          `.hero-player` (globals.css) carries the height budget and the width
          cap derived from it, so the pair cannot drift apart. */}
      <div className="hero-player relative mx-auto aspect-[3/4] w-full overflow-hidden rounded-b-card-round bg-green-deep tablet:contents">
        <div className="absolute inset-0 tablet:relative tablet:inset-auto tablet:aspect-video tablet:w-full desktop:absolute desktop:inset-0 desktop:aspect-auto">
          <HeroVideo
            src={slide.src}
            srcMobile={slide.srcMobile}
            poster={slide.poster}
            posterMobile={slide.posterMobile}
            active
            tintUntil={1.583}
            phoneControls
            className="h-full w-full object-cover"
          />
        </div>

        {/* Shade under the copy only: the foot of the clip on phones, its left
            side on desktop. Tablets set the copy below, so they need none. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(8,24,24,0.88)_0%,rgba(8,24,24,0.66)_24%,rgba(8,24,24,0)_48%)] tablet:hidden desktop:block desktop:bg-[linear-gradient(90deg,rgba(0,0,0,0.45)_0%,rgba(0,0,0,0.22)_35%,rgba(0,0,0,0)_60%)]"
        />

        <div className="container-header pointer-events-none relative flex h-full items-end pb-lg tablet:pointer-events-auto tablet:h-auto tablet:items-start tablet:py-2xl desktop:h-full desktop:items-center desktop:py-0">
          {/* Type and column measured off drinkag1.com: title 32 → 44 → 72px
              at 0.95 line height, normal tracking, weight 400, 16px below;
              subtitle 16/24 → 20/30; copy column 444px on desktop, 628px wide. */}
          <div className="max-w-full desktop:max-w-[444px] min-[1440px]:max-w-[628px]">
            <h1 className="font-serif text-[clamp(1.625rem,8vw,2.5rem)] font-normal leading-[0.95] tracking-normal text-white [text-shadow:0_1px_24px_rgba(0,0,0,0.18)] tablet:pb-md tablet:text-[44px] desktop:text-[72px]">
              {slide.title.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h1>
            <span aria-hidden className="my-smd block h-px w-xl bg-earth-light tablet:hidden" />
            <p className="text-sm leading-[18px] text-white tablet:hidden">
              {slide.bodyShort ?? slide.body}
            </p>
            <p className="mb-md hidden text-[16px] leading-[24px] text-white tablet:block desktop:mb-lg desktop:text-[20px] desktop:leading-[30px]">
              {slide.body}
            </p>

            <div className="hidden flex-wrap items-center gap-smd tablet:flex">
              <ButtonLink href="/shop" variant="bright" size="lg" arrow>
                Shop all compounds
              </ButtonLink>
              <ButtonLink href="/#why-us" variant="outline-light" size="lg">
                How we test
              </ButtonLink>
            </div>

            <p className="mt-lg hidden font-mono text-xs uppercase tracking-label text-white/75 tablet:block">
              For research use only — not for human or veterinary use
            </p>
          </div>
        </div>
      </div>

      {/* Phones: actions and notice sit on the page, under the player. */}
      <div className="flex flex-col items-center gap-smd px-smd pt-md tablet:hidden">
        {/* One row at every phone width; type and padding step down below
            380px so neither label wraps. */}
        <div className="flex w-full max-w-[420px] gap-sm">
          <ButtonLink
            href="/shop"
            arrow
            className="flex-auto whitespace-nowrap px-smd text-sm max-[319px]:px-sm min-[380px]:px-md min-[380px]:text-base"
          >
            Shop all compounds
          </ButtonLink>
          <ButtonLink
            href="/#why-us"
            variant="outline"
            className="flex-auto whitespace-nowrap px-smd py-[11px] text-sm max-[319px]:px-sm min-[380px]:px-md min-[380px]:text-base"
          >
            How we test
          </ButtonLink>
        </div>
        <p className="text-balance text-center font-mono text-xs uppercase tracking-label text-grey-500">
          For research use only — not for human or veterinary use
        </p>
      </div>
    </section>
  );
}
