'use client';

import Image from 'next/image';
import { EXPERTS, TESTIMONIALS } from '@/lib/data';
import Rail from '@/components/ui/Rail';

/**
 * Supplier feedback as a single photo rail. Each card shows the reviewer's
 * name over a bench photograph; hovering (or focusing) a card lifts a frosted
 * panel with the full comment. Touch screens have no hover, so there the
 * comment is always open.
 *
 * Phones get a different card: the portrait sits above the comment instead of
 * behind it, so the panel never covers the reviewer's face.
 *
 * The photographs are portraits shot against the same green wall, so the rail
 * reads as one set.
 *
 * Compliance rule: comments may reference documentation, packaging,
 * presentation and service only — never outcomes, effects or use.
 */
const REVIEWS = [
  ...TESTIMONIALS.map((t) => ({
    name: t.author,
    role: t.role,
    quote: t.quote,
    image: t.image,
    focus: t.focus,
  })),
  ...EXPERTS.map((e) => ({
    name: e.name,
    role: e.role,
    quote: e.quote,
    image: e.image,
    focus: undefined,
  })),
];

/** Long, soft ease for the reveal — slower than the 200ms colour fades. */
const EASE = 'ease-[cubic-bezier(0.22,1,0.36,1)]';

export default function Testimonials() {
  return (
    <section
      id="testimonials"
      className="relative section-y bg-white"
    >
      <div className="container-ag">
        <Rail
          label="Customer feedback"
          reveal
          controls="header"
          itemClassName="w-[min(320px,84vw)] tablet:w-[344px] desktop:w-[400px]"
          header={
            <div>
              <p className="label-mono">Reviews</p>
              <h2 className="mt-smd max-w-[22ch] text-h2 text-black">
                What labs say about ordering from us
              </h2>
            </div>
          }
        >
          {REVIEWS.map((review) => (
            <div key={review.name} className="h-full">
              <PhoneReviewCard {...review} />
              <ReviewCard {...review} />
            </div>
          ))}
        </Rail>
      </div>
    </section>
  );
}

type Review = {
  name: string;
  role: string;
  quote: string;
  image: string;
  /** Portraits framed high need the phone crop moved up. */
  focus?: string;
};

function PhoneReviewCard({ name, role, quote, image, focus }: Review) {
  return (
    <figure className="flex h-full flex-col overflow-hidden rounded-[20px] border border-[var(--border-soft)] bg-shell tablet:hidden">
      <div className="relative aspect-[4/3] shrink-0 bg-green-deep">
        <Image
          src={image}
          alt=""
          fill
          sizes="(max-width: 767px) 320px, 1px"
          className={`object-cover ${focus === 'top' ? 'object-[50%_8%]' : 'object-[50%_36%]'}`}
        />
      </div>

      <div className="relative flex flex-1 flex-col px-mdl pb-mdl pt-[40px]">
        {/* Straddles the edge between the portrait and the comment. */}
        <span
          aria-hidden
          className="absolute -top-[24px] left-mdl flex size-[48px] items-center justify-center rounded-pill border-4 border-shell bg-green text-white"
        >
          <svg width={18} height={18} viewBox="0 0 24 24" fill="currentColor">
            <path d="M10 6v2c-2 .6-3 2-3.100 4H10v6H3v-5.500C3 8.800 5.400 6.500 10 6Zm11 0v2c-2 .6-3 2-3.100 4H21v6h-7v-5.500c0-3.700 2.400-6 7-6.500Z" />
          </svg>
        </span>

        <blockquote className="text-base text-black">
          &ldquo;{quote}&rdquo;
        </blockquote>

        <figcaption className="mt-auto pt-mdl">
          <div className="border-t border-[var(--border-soft)] pt-md">
            <p className="text-md text-black">{name}</p>
            <p className="mt-xxs text-sm text-grey-500">{role}</p>
          </div>
        </figcaption>
      </div>
    </figure>
  );
}

function ReviewCard({ name, role, quote, image }: Review) {
  // Open by default (touch); collapsed only where a pointer can hover.
  const reveal = [
    'grid-rows-[1fr] opacity-100',
    '[@media(hover:hover)]:grid-rows-[0fr] [@media(hover:hover)]:opacity-0',
    '[@media(hover:hover)]:group-hover:grid-rows-[1fr] [@media(hover:hover)]:group-hover:opacity-100',
    '[@media(hover:hover)]:group-focus-visible:grid-rows-[1fr] [@media(hover:hover)]:group-focus-visible:opacity-100',
  ].join(' ');

  return (
    <figure
      tabIndex={0}
      className="group relative hidden h-[440px] overflow-hidden rounded-card-round bg-cool-800 tablet:block desktop:h-[560px]"
    >
      <Image
        src={image}
        alt=""
        fill
        sizes="(max-width: 767px) 1px, (max-width: 1023px) 344px, 400px"
        className={`object-cover transition-transform duration-700 ${EASE} group-hover:scale-[1.04]`}
      />

      {/* Top scrim keeps the name legible on bright photographs. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-black/45 to-transparent"
      />
      <p className="absolute left-lg top-lg font-mono text-sm uppercase tracking-label text-white">
        {name}
      </p>

      <figcaption
        className={`absolute inset-x-0 bottom-0 border-t border-white/15 bg-black/35 p-lg backdrop-blur-md transition-colors duration-500 ${EASE} group-hover:bg-black/45`}
      >
        <div className={`grid transition-[grid-template-rows,opacity] duration-500 ${EASE} ${reveal}`}>
          <div className="overflow-hidden">
            <blockquote className="pb-md text-base text-white">
              &ldquo;{quote}&rdquo;
            </blockquote>
          </div>
        </div>
        <div className="flex items-center justify-between gap-md">
          <p className="font-mono text-xs uppercase tracking-label text-white/80">
            {role}
          </p>
          <span
            aria-hidden
            className={`hidden size-[28px] shrink-0 items-center justify-center rounded-pill border border-white/40 text-white transition-[transform,opacity] duration-500 ${EASE} group-hover:rotate-45 group-hover:opacity-0 [@media(hover:hover)]:flex`}
          >
            <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
        </div>
      </figcaption>
    </figure>
  );
}
