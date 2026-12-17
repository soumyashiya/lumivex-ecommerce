'use client';

import Image from 'next/image';
import Link from 'next/link';
import { BESTSELLERS, PRODUCTS, getProduct } from '@/lib/data';
import Rail from '@/components/ui/Rail';
import ProductCard from '@/components/ui/ProductCard';
import { ButtonLink } from '@/components/ui/Button';
import { ArrowRight, ShieldCheck } from '@/components/ui/Icons';
import Spotlight from './Spotlight';
import Story from './Story';

export default function Products() {
  return (
    <section id="products" className="section-y bg-white">
      <div className="container-ag">
        <Rail
          label="Best-selling compounds"
          reveal
          controls="header"
          itemClassName="w-[min(300px,80vw)] tablet:w-[320px] desktop:w-[calc((100vw-208px)/4.2)] min-[1680px]:w-[calc((100vw-336px)/4.2)]"
          header={
            <div>
              <p className="label-mono">{BESTSELLERS.eyebrow}</p>
              <h2 className="mt-smd max-w-[16ch] text-h2 text-black">
                {BESTSELLERS.heading}
              </h2>
              {/* Phones get the full-width button under the rail instead. The
                  wrapper does the hiding: `data-tap` sets its own display on
                  touch screens, which would override `hidden` on the link. */}
              <div className="hidden tablet:block">
                <Link
                  href="/shop"
                  data-tap
                  className="mt-md inline-flex items-center gap-sm text-base text-black underline decoration-cool-300 underline-offset-4 transition-colors duration-200 ease-ag hover:decoration-black"
                >
                  {BESTSELLERS.cta}
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          }
        >
          {PRODUCTS.map((product, i) => (
            <ProductCard
              key={product.id}
              product={product}
              badge={BESTSELLERS.badges[product.slug]}
              priority={i < 2}
            />
          ))}
        </Rail>

        <div className="mt-lg tablet:hidden">
          <ButtonLink href="/shop" variant="outline" arrow className="w-full">
            {BESTSELLERS.cta}
          </ButtonLink>
        </div>

        <Spotlight className="pt-4xl tablet:pt-9xl" />

        <Story className="pt-4xl tablet:pt-9xl" />

        <FeaturePanel />
      </div>
    </section>
  );
}

/**
 * The two metabolic kits as one linked panel. Phones: a light card, the photo
 * fading into the page colour, figures in a ruled box and a pill bar to shop.
 * Tablet and up: the dark panel with the photograph behind the copy.
 */
function FeaturePanel() {
  const { slugs, badge, eyebrow, title, body, cta, href } = BESTSELLERS.feature;
  // Figures come only from each product's published report; a kit without
  // one is left out rather than shown with hand-written numbers.
  const kits = slugs
    .map((slug) => getProduct(slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p?.janoshik));
  if (!kits.length) return null;

  return (
    <Link
      href={href}
      data-reveal
      className="group relative mt-xl grid grid-cols-1 overflow-hidden rounded-xl border border-[color:var(--border-soft)] bg-shell text-black tablet:mt-xl tablet:rounded-card-round tablet:border-0 tablet:bg-[#2a2c2f] tablet:text-white desktop:grid-cols-[1.1fr_1fr]"
    >
      {/* Third-party shot (Retatrutide and Tirzepatide kits with their pens
          on a grey bench). It fills the right of the panel and fades into the
          dark ground on the left, where the copy sits; on small screens it
          sits on top and fades down instead. The kits are in the photograph,
          so no separate cut-out is layered over it. */}
      {/* Phones only: the soft curve behind the copy. */}
      <span
        aria-hidden
        className="absolute -right-[115%] top-[150px] aspect-square w-[170%] rounded-full bg-sand/50 tablet:hidden"
      />
      <div className="pointer-events-none relative aspect-[7/4] [mask-image:linear-gradient(to_bottom,black_62%,transparent)] tablet:absolute tablet:inset-x-0 tablet:top-0 tablet:aspect-auto tablet:h-[340px] tablet:[mask-image:linear-gradient(to_bottom,black_55%,transparent)] desktop:inset-y-0 desktop:left-auto desktop:right-0 desktop:h-auto desktop:w-[64%] desktop:[mask-image:linear-gradient(to_right,transparent,black_36%)]">
        <Image
          src="/images/thirdparty.png"
          alt=""
          fill
          sizes="(max-width: 1023px) 100vw, 70vw"
          className="object-cover object-[55%_center] tablet:object-center desktop:object-[60%_center]"
        />
      </div>

      <div className="relative z-10 flex flex-col justify-between gap-md px-smd pb-smd pt-xs tablet:gap-2xl tablet:p-2xl tablet:pt-0 desktop:p-2xl">
        <span className="ml-xs self-start rounded-pill bg-green/15 px-md py-xs font-mono text-xs uppercase tracking-label text-green tablet:ml-0 tablet:rounded-sm tablet:bg-cool-600/80 tablet:px-sm tablet:py-xxs tablet:font-sans tablet:tracking-normal tablet:text-white">
          {badge}
        </span>

        <div>
          <p className="hidden text-xs uppercase text-white/70 tablet:block">{eyebrow}</p>
          <h3 className="max-w-[18ch] px-xs text-h2 text-green-deep tablet:mt-smd tablet:px-0 tablet:text-2xl tablet:text-white desktop:text-3xl">
            {title}
          </h3>
          <span aria-hidden className="ml-xs mt-md block h-[3px] w-2xl rounded-pill bg-sage tablet:hidden" />
          <p className="mt-md max-w-[40ch] px-xs text-base text-grey-700 tablet:mt-smd tablet:px-0 tablet:text-white/80">
            {body}
          </p>

          {/* One row per kit: name, then purity, fill and batch from the report, then price.
              Phones are too narrow for five columns, so the batch sits under the name.
              Every cell is `whitespace-nowrap`, so the four remaining columns
              have a hard minimum the panel cannot meet at 320px — the figures
              were being clipped by the panel's own `overflow-hidden`. The
              wrapper scrolls them in place instead; it has room to spare from
              360px up, so nothing above that moves. */}
          <div className="table-scroll-inset mt-mdl rounded-xl border border-[color:var(--border-soft)] bg-white/70 px-smd pb-xs pt-smd tablet:mt-lg tablet:max-w-[440px] tablet:rounded-none tablet:border-0 tablet:bg-transparent tablet:p-0">
          <table className="w-full whitespace-nowrap text-left text-sm max-[359px]:text-xs">
            <thead>
              <tr className="text-xs uppercase text-cool-600 tablet:text-white/60">
                <th scope="col" className="pb-xs font-normal">Kit</th>
                <th scope="col" className="pb-xs font-normal">Purity</th>
                <th scope="col" className="pb-xs font-normal">Fill</th>
                <th scope="col" className="hidden pb-xs pr-sm font-normal sm:table-cell">Batch</th>
                <th scope="col" className="pb-xs text-right font-normal">Price</th>
              </tr>
            </thead>
            <tbody>
              {kits.map((k) => (
                <tr key={k.slug} className="border-t border-[color:var(--border-soft)] tablet:border-white/15">
                  <th scope="row" className="whitespace-normal py-sm pr-sm font-normal">
                    {k.name}
                    {k.janoshik?.batchNumber && (
                      <span className="block text-xs text-cool-600 sm:hidden">
                        {k.janoshik.batchNumber}
                      </span>
                    )}
                  </th>
                  <td className="py-sm pr-sm">{k.janoshik?.purity ?? '—'}</td>
                  <td className="py-sm pr-sm">{k.janoshik?.fillVolume ?? '—'}</td>
                  <td className="hidden py-sm pr-sm sm:table-cell">{k.janoshik?.batchNumber ?? '—'}</td>
                  <td className="py-sm text-right">{k.priceValue > 0 ? k.price : 'On enquiry'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>

          {/* The whole panel is the link; this bar is its visible button. */}
          <span className="mt-smd flex items-center gap-smd rounded-pill bg-green/10 p-sm pl-mdl font-mono text-xs uppercase tracking-label text-green tablet:hidden">
            <ShieldCheck size={22} className="shrink-0 max-[359px]:hidden" />
            {cta}
            <span
              aria-hidden
              className="ml-auto flex size-[44px] shrink-0 items-center justify-center rounded-pill bg-green text-white"
            >
              <ArrowRight size={20} />
            </span>
          </span>
          <span className="mt-lg hidden items-center gap-smd text-xs uppercase text-white tablet:inline-flex">
            {cta}
            <span
              aria-hidden
              className="size-[10px] rounded-pill bg-white transition-colors duration-200 ease-ag group-hover:bg-cool-300"
            />
          </span>
        </div>
      </div>

      {/* Spacer: holds the photograph's side of the grid open. */}
      <div aria-hidden className="order-first hidden tablet:block tablet:min-h-[320px] desktop:order-none desktop:min-h-[460px]" />
    </Link>
  );
}
