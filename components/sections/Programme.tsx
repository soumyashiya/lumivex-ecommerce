import Image from 'next/image';
import { PRODUCTS, PROGRAMME } from '@/lib/data';
import { ButtonLink } from '@/components/ui/Button';
import { Certificate, Check, Flask, ShieldCheck, Snowflake } from '@/components/ui/Icons';

/**
 * The offer block: a stone panel holding the product shot beside a deep
 * green panel carrying the itemised terms. This is the reference system's
 * signature layout — two full-bleed halves with no gutter between them, the
 * line items separated by hairlines, and a single full-width light button.
 *
 * Phones get their own arrangement, `ProgrammeCard`.
 *
 * Figures here are presentational. Order totals always come from the
 * checkout API.
 */
export default function Programme() {
  const { heading, body, scope, cta, href, ticks, deliveries, discountPercent } = PROGRAMME;

  return (
    <section id="programme" className="bg-shell tablet:bg-green-deep">
      <ProgrammeCard />

      <div className="hidden tablet:block desktop:grid desktop:grid-cols-2">
        {/* Product side — the studio photograph (NAD+, Glow and Retatrutide
            kits with their pens on a cream sweep), full bleed to the panel's
            edges like the reference offer block. The background colour is the
            photograph's own backdrop, so the panel never flashes a colour the
            image doesn't carry. */}
        <div
          data-reveal
          className="relative aspect-square overflow-hidden bg-[#eae5dc] desktop:aspect-auto"
        >
          {/* Tablets: a square version. Desktop: the half is taller
              than it is wide (713×1080, so 2:3), hence a tall version — the
              same photo with its flat cream backdrop grown above and below,
              so nothing is cropped and the products sit with room around them. */}
          <Image
            src="/images/subscribe-new-square.webp"
            alt="NAD+, Glow GHK-Cu and Retatrutide research kits with their pre-filled pens"
            fill
            sizes="100vw"
            className="object-cover desktop:hidden"
          />
          <Image
            src="/images/subscribe-new-tall.webp"
            alt="NAD+, Glow GHK-Cu and Retatrutide research kits with their pre-filled pens"
            fill
            sizes="50vw"
            className="hidden object-cover desktop:block"
          />
        </div>

        {/* Terms side */}
        <div
          data-reveal
          className="px-lg py-2xl [--reveal-delay:120ms] tablet:px-[56px] tablet:py-5xl desktop:px-7xl desktop:py-7xl"
        >
          <h2 className="max-w-[16ch] text-h2 text-white">{heading}</h2>
          <p className="mt-lg max-w-[52ch] text-base text-white/75">{body}</p>

          <dl className="mt-xl border-t border-white/20">
            {/* Scope first: the offer covers the catalogue, not one product. */}
            <div className="flex items-center justify-between gap-md border-b border-white/20 py-md">
              <div>
                <dt className="text-base font-medium text-white">{scope.title}</dt>
                <dd className="mt-xxs text-sm text-white/70">
                  {PRODUCTS.length} research lines eligible · {scope.text.toLowerCase()}
                </dd>
              </div>
              <dd className="shrink-0 text-xl text-white">{discountPercent}% off</dd>
            </div>

            <p className="pt-md font-mono text-xs uppercase tracking-label text-white/60">
              Every standing order includes
            </p>

            {PROGRAMME.perks.map((perk) => (
              <div key={perk.title} className="border-b border-white/20 py-smd">
                <dt className="text-base font-medium text-white">{perk.title}</dt>
                <dd className="mt-xxs max-w-[46ch] text-sm text-white/70">{perk.text}</dd>
              </div>
            ))}

            <div className="flex items-baseline justify-between gap-md py-md">
              <dt className="text-base font-medium text-white">Deliveries</dt>
              <dd className="text-base font-medium text-white">{deliveries} monthly</dd>
            </div>
          </dl>

          <ButtonLink href={href} variant="light" size="lg" full arrow className="mt-lg">
            {cta}
          </ButtonLink>

          <ul className="mt-md flex flex-wrap items-center gap-x-lg gap-y-sm">
            {ticks.map((item) => (
              <li key={item} className="flex items-center gap-xs text-sm text-white/85">
                <Check size={16} className="shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/**
 * Phones: the offer on one light card. Photo, heading and the delivery
 * schedule come first with the button straight after, then what is included.
 * The wide layout's first perk is left out, since it restates the heading.
 */
function ProgrammeCard() {
  const { heading, body, scope, cta, href, deliveries, discountPercent, reassurance, perks } =
    PROGRAMME;
  const [, coldChain, priority, certificates] = perks;

  const included = [
    {
      Icon: Flask,
      title: scope.title,
      text: `${PRODUCTS.length} research lines eligible · ${scope.text.toLowerCase()}`,
    },
    { Icon: Snowflake, ...coldChain },
    { Icon: ShieldCheck, ...priority },
    { Icon: Certificate, ...certificates },
  ];

  return (
    <div className="container-ag py-2xl tablet:hidden">
      <div
        data-reveal
        className="overflow-hidden rounded-xl border border-[color:var(--border-soft)] bg-white"
      >
        {/* The square photograph, trimmed of its empty backdrop. */}
        <div className="relative aspect-[4/3] bg-[#eae5dc]">
          <Image
            src="/images/subscribe-new-square.webp"
            alt="NAD+, Glow GHK-Cu and Retatrutide research kits with their pre-filled pens"
            fill
            sizes="(max-width: 767px) 100vw, 1px"
            className="object-cover object-[center_55%]"
          />
        </div>

        <div className="p-md pt-lg min-[360px]:p-mdl min-[360px]:pt-lg">
          <h2 className="text-balance text-h2 text-green-deep">{heading}</h2>
          <p className="mt-md text-base text-grey-700">{body}</p>

          {/* The schedule, one cell per monthly delivery. */}
          <ol
            data-dark
            className="mt-lg grid auto-cols-fr grid-flow-col divide-x divide-white/15 rounded-card-round bg-green-deep py-md text-center text-white"
          >
            {Array.from({ length: deliveries }, (_, i) => (
              <li key={i}>
                <span className="block text-sm text-white/70">Month {i + 1}</span>
                <span className="mt-xxs block text-md leading-7 min-[360px]:text-lg min-[430px]:text-xl">{discountPercent}% off</span>
              </li>
            ))}
          </ol>

          <ButtonLink href={href} full arrow className="mt-md">
            {cta}
          </ButtonLink>
          <p className="mt-smd flex items-center justify-center gap-xs text-sm text-cool-600">
            <Check size={16} className="shrink-0 text-green" />
            {reassurance}
          </p>
        </div>
      </div>

      <p data-reveal className="label-mono mt-xl">
        Every standing order includes
      </p>
      <ul data-reveal className="mt-xs">
        {included.map(({ Icon, title, text }) => (
          <li
            key={title}
            className="flex gap-md border-b border-[color:var(--border-hair)] py-md last:border-0 last:pb-0"
          >
            <span className="flex size-[40px] shrink-0 items-center justify-center rounded-pill bg-green/10 text-green">
              <Icon size={20} />
            </span>
            <div className="min-w-0">
              <h3 className="text-md leading-6 text-black">{title}</h3>
              <p className="mt-xxs text-sm text-cool-600">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
