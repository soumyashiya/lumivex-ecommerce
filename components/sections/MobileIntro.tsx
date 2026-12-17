import Image from 'next/image';
import Link from 'next/link';
import { MOBILE_INTRO } from '@/lib/data';
import { ButtonLink } from '@/components/ui/Button';

/**
 * Phone-only homepage blocks: a green feature card over a glass molecule render, then
 * a white commitment card with two photographs. Hidden from tablet up, where
 * the fuller sections below make the same points.
 */
export default function MobileIntro() {
  const { science, commitment } = MOBILE_INTRO;

  return (
    <section
      aria-label="How we work"
      className="space-y-md bg-shell px-smd pb-xl pt-md tablet:hidden"
    >
      <div
        data-reveal
        data-dark
        className="relative overflow-hidden rounded-xl bg-green px-mdl py-xl"
      >
        <Image
          src={science.image}
          alt=""
          fill
          sizes="(max-width: 767px) 100vw, 1px"
          className="object-cover object-right"
        />
        {/* Keeps the copy side dark where the molecule reaches under it. */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(90deg,rgba(2,61,61,0.85)_0%,rgba(2,61,61,0.55)_50%,rgba(2,61,61,0)_80%)]"
        />
        <div className="relative">
          <p className="flex items-center gap-smd font-mono text-xs uppercase tracking-label text-white/80">
            {science.eyebrow}
            <span aria-hidden className="h-px w-xl bg-earth-light" />
          </p>
          <h2 className="mt-sm font-serif text-[30px] leading-none tracking-normal text-white">
            {science.heading}
          </h2>
          <p className="mt-smd max-w-[200px] text-[15px] leading-[21px] text-white/90">
            {science.body}
          </p>
          <ButtonLink href={science.href} variant="light" arrow className="mt-mdl">
            {science.cta}
          </ButtonLink>
        </div>
      </div>

      <div
        data-reveal
        className="rounded-xl border border-[color:var(--border-soft)] bg-white px-smd pb-md pt-mdl"
      >
        <p className="flex items-center gap-smd px-smd font-mono text-xs uppercase tracking-label text-success">
          <span aria-hidden className="h-px flex-1 bg-earth-light/50" />
          {commitment.eyebrow}
          <span aria-hidden className="h-px flex-1 bg-earth-light/50" />
        </p>
        <h2 className="mt-sm text-center font-serif text-[28px] leading-none tracking-normal text-green">
          {commitment.heading}
        </h2>
        <ul className="mt-md grid grid-cols-2 gap-smd">
          {commitment.cards.map((card) => (
            <li key={card.title}>
              <Link href={card.href} className="block">
                <span className="relative block aspect-square overflow-hidden rounded-card-round bg-stone">
                  <Image
                    src={card.image}
                    alt=""
                    fill
                    sizes="(max-width: 767px) 50vw, 1px"
                    className="object-cover"
                  />
                </span>
                <span className="mt-smd block text-base leading-5 text-black">
                  {card.title}
                </span>
                <span className="mt-xs block text-sm text-grey-500">{card.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
