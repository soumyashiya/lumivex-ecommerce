import Image from 'next/image';
import { ABOUT, getProduct } from '@/lib/data';
import { ButtonLink } from '@/components/ui/Button';
import {
  Certificate,
  Check,
  CheckDisc,
  Flask,
  ShieldCheck,
  Snowflake,
} from '@/components/ui/Icons';
import Logo from '@/components/ui/Logo';

/**
 * Sections of /about, laid out on drinkag1.com/what-is-ag1: serif title and
 * intro, a stone panel (heading · product · checklist), a spec table beside
 * the kit, a "what we are not" band, a comparison table with the brand column
 * filled green, and a split closing panel.
 *
 * Phones (below `tablet`) get their own arrangement on rounded light cards;
 * from tablet up the reference layout applies.
 */

/** One per entry in ABOUT.documented.checks, in order. Phones only. */
const CHECK_ICONS = [Flask, ShieldCheck, Certificate, Snowflake];

/** One per entry in ABOUT.start.included, in order. Phones only. */
const INCLUDED_ICONS = [Certificate, Flask, Snowflake];

export function AboutIntro() {
  return (
    <section className="container-ag pb-xl pt-2xl tablet:py-3xl desktop:pb-8xl desktop:pt-8xl">
      <h1 className="font-serif text-[44px] font-normal leading-[0.95] text-black tablet:text-[56px] desktop:text-[72px]">
        {ABOUT.title}
      </h1>
      <p className="mt-md max-w-[62ch] text-base text-grey-700 tablet:mt-lg tablet:text-md tablet:text-black desktop:text-lg">{ABOUT.intro}</p>
    </section>
  );
}

/** Stone panel: heading left, the pen standing upright centre, checklist right. */
export function AboutDocumented() {
  const { heading, body, checks, image } = ABOUT.documented;
  return (
    <section className="container-ag">
      <div className="grid items-center gap-lg overflow-hidden rounded-[20px] bg-sand px-mdl pb-mdl pt-xl tablet:gap-xl tablet:rounded-card tablet:bg-stone tablet:px-2xl tablet:py-2xl desktop:grid-cols-[1fr_minmax(0,1fr)_1fr] desktop:gap-lg desktop:px-7xl desktop:py-8xl">
        <div>
          <h2 className="text-h2 text-black">
            {heading.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h2>
          <p className="mt-md max-w-[34ch] text-base text-grey-700 tablet:mt-lg tablet:text-md tablet:text-black">{body}</p>
        </div>

        {/* Phones: the pen lies flat, as photographed, so it takes a third of
            the height the upright version needs. */}
        <div className="relative h-[176px] tablet:hidden">
          <div aria-hidden className="absolute inset-x-0 top-1/2 mx-auto size-[176px] -translate-y-1/2 rounded-pill bg-white/50" />
          <Image
            src={encodeURI(image)}
            alt="A sealed Lumivex research pen"
            fill
            sizes="(max-width: 767px) 100vw, 1px"
            className="mx-auto max-w-[400px] object-cover"
          />
        </div>

        <div className="relative mx-auto hidden aspect-[3/5] w-[200px] tablet:block tablet:w-[240px] desktop:w-full desktop:max-w-[300px]">
          {/* The cut-out lies diagonally; stood upright it reads like the
              reference's bottle. Multiply drops any white matte into the stone.

              Rotating the 1.65× scale-up throws this element's *box* far
              outside the panel, so an overflow audit flags it at every width
              — but the box is overwhelmingly transparent margin around a
              diagonal pen, and the pen itself clears the panel edges at
              every width from 360px up. Scaling it back across the phone
              range would only shrink the product for no gain, so 1.65 is
              kept everywhere it fits; below 360px the cap does catch the
              panel edge, and only that range steps down. */}
          <Image
            src={encodeURI(image)}
            alt="A sealed Lumivex research pen"
            fill
            sizes="(max-width: 1023px) 240px, 300px"
            className="rotate-[-62deg] scale-[1.45] object-contain mix-blend-multiply min-[360px]:scale-[1.65]"
          />
        </div>

        <ul className="grid grid-cols-2 gap-sm tablet:hidden">
          {checks.map((c, i) => {
            const Icon = CHECK_ICONS[i] ?? Check;
            return (
              <li key={c} className="rounded-xl bg-white p-md">
                <span aria-hidden className="flex size-[36px] items-center justify-center rounded-pill bg-green text-white">
                  <Icon size={18} />
                </span>
                <span className="mt-smd block text-[15px] leading-[20px] text-black">{c}</span>
              </li>
            );
          })}
        </ul>

        <ul className="hidden tablet:block desktop:justify-self-end">
          {checks.map((c) => (
            <li
              key={c}
              className="flex items-center gap-smd border-b border-[color:var(--border-soft)] py-lg desktop:min-w-[300px]"
            >
              <CheckDisc size={24} className="shrink-0 text-bright" />
              <span className="label-mono text-black">{c}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** "What's in a kit?" — every value read from the product's Janoshik report. */
export function AboutKit() {
  const product = getProduct(ABOUT.kit.slug);
  if (!product?.janoshik) return null;
  const report = product.janoshik;
  const compound = report.compounds?.[0];
  const storage = product.specs.find((s) => s.label === 'Storage')?.value;

  const rows = [
    { label: 'Compound', value: compound?.name },
    { label: 'Assayed content', value: compound?.content },
    { label: 'Concentration', value: compound?.concentration },
    { label: 'Fill volume', value: report.fillVolume },
    { label: 'Purity', value: report.purity },
    { label: 'Batch number', value: report.batchNumber },
    { label: 'Tested by', value: 'Janoshik Analytical' },
    { label: 'Storage', value: storage },
  ].filter((r): r is { label: string; value: string } => Boolean(r.value));

  // Phones lead with these two and list the rest underneath.
  const isHeadline = (label: string) => label === 'Purity' || label === 'Assayed content';
  const headline = rows.filter((r) => isHeadline(r.label));
  const details = rows.filter((r) => !isHeadline(r.label));

  return (
    <section className="container-ag py-[48px] tablet:py-3xl desktop:py-8xl">
      <div className="grid items-center gap-2xl desktop:grid-cols-2 desktop:gap-4xl">
        <div>
          <h2 className="text-h2 text-black">{ABOUT.kit.heading}</h2>
          <p className="mt-md max-w-[46ch] text-base text-grey-700 tablet:mt-lg tablet:text-md tablet:text-black">
            {ABOUT.kit.body}{' '}
            <span className="text-grey-500">{product.name}.</span>
          </p>

          {/* Phones: kit, headline figures and the rest of the report as one
              card, so the photograph isn't left trailing the table. */}
          <div className="mt-lg overflow-hidden rounded-[20px] border border-[color:var(--border-soft)] bg-shell tablet:hidden">
            {product.tile && (
              <div className="relative aspect-[16/9] bg-sand">
                <Image
                  src={product.tile.src}
                  alt={`${product.name} kit`}
                  fill
                  sizes="(max-width: 767px) 100vw, 1px"
                  className="object-contain p-lg"
                />
              </div>
            )}
            <dl className="px-mdl pb-xs">
              <div className="grid grid-cols-2 gap-md border-b border-[color:var(--border-soft)] py-mdl">
                {headline.map((r) => (
                  <div key={r.label} className="flex flex-col-reverse">
                    <dt className="mt-xs text-sm text-grey-500">{r.label}</dt>
                    <dd className="whitespace-nowrap text-[24px] leading-none tracking-tight text-green min-[360px]:text-[28px]">{r.value}</dd>
                  </div>
                ))}
              </div>
              {details.map((r) => (
                <div
                  key={r.label}
                  className="flex items-baseline justify-between gap-md border-b border-[color:var(--border-soft)] py-smd last:border-b-0"
                >
                  <dt className="shrink-0 text-sm text-grey-500">{r.label}</dt>
                  <dd className="text-right text-sm text-black">{r.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <dl className="mt-xl hidden tablet:block desktop:mt-2xl">
            {rows.map((r) => (
              <div
                key={r.label}
                className="flex items-baseline justify-between gap-lg border-b border-[color:var(--border-soft)] py-md"
              >
                <dt className="text-sm uppercase text-black">{r.label}</dt>
                <dd className="text-right text-sm text-black">{r.value}</dd>
              </div>
            ))}
          </dl>

          {report.verifyUrl && (
            <a
              href={report.verifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-tap
              className="mt-lg inline-block text-sm text-black underline decoration-cool-300 underline-offset-4 transition-colors duration-200 ease-ag hover:decoration-black max-tablet:mt-md max-tablet:flex max-tablet:min-h-[48px] max-tablet:w-full max-tablet:items-center max-tablet:justify-center max-tablet:gap-sm max-tablet:rounded-pill max-tablet:border max-tablet:border-green max-tablet:px-smd max-tablet:text-center min-[360px]:max-tablet:text-base max-tablet:text-green max-tablet:no-underline"
            >
              <ShieldCheck size={20} className="shrink-0 tablet:hidden" />
              Verify this report on janoshik.com
            </a>
          )}
        </div>

        {product.tile && (
          <div className="relative hidden aspect-[4/3] w-full tablet:block">
            <Image
              src={product.tile.src}
              alt={`${product.name} kit`}
              fill
              sizes="(max-width: 1023px) 100vw, 50vw"
              className="object-contain"
            />
          </div>
        )}
      </div>
    </section>
  );
}

/** Three "not" statements on an off-white band, each under a struck circle. */
export function AboutNot() {
  return (
    <section className="bg-off-white py-[48px] tablet:py-3xl desktop:py-8xl">
      <div className="container-ag">
        <h2 className="text-h2 text-black">{ABOUT.not.heading}</h2>
        <ul className="mt-lg grid gap-smd tablet:mt-xl tablet:grid-cols-3 tablet:gap-xl desktop:mt-3xl desktop:gap-4xl">
          {ABOUT.not.items.map((item) => (
            <li
              key={item.title}
              className="flex gap-md rounded-[20px] border border-[color:var(--border-soft)] bg-white p-mdl tablet:block tablet:rounded-none tablet:border-0 tablet:bg-transparent tablet:p-0"
            >
              <NotIcon />
              <div>
                <h3 className="text-lg text-black tablet:mt-lg tablet:text-xl">{item.title}</h3>
                <p className="mt-xs max-w-[38ch] text-[15px] leading-[22px] text-grey-700 tablet:mt-sm tablet:text-base">
                  {item.text}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function NotIcon() {
  return (
    <svg width="46" height="46" viewBox="0 0 46 46" fill="none" aria-hidden className="size-[32px] shrink-0 text-green tablet:size-[46px]">
      <circle cx="23" cy="23" r="21.5" stroke="currentColor" strokeWidth="2" />
      <path d="M8 38 38 8" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

/** Comparison table — the Lumivex column is a solid green band, rounded on top. */
export function AboutCompare() {
  const { heading, columns, rows, note } = ABOUT.compare;
  return (
    <section className="container-ag py-[48px] tablet:py-3xl desktop:py-8xl">
      <h2 className="text-h2 text-black">{heading}</h2>

      {/* Phones size the three mark columns to fit, so every column is in view
          without scrolling the table sideways. */}
      <div className="relative mt-lg tablet:mt-xl tablet:overflow-x-auto desktop:mt-3xl">
        <table className="w-full table-fixed border-collapse text-left tablet:min-w-[640px] tablet:table-auto">
          <caption className="sr-only">
            What Lumivex documents for every batch, against other kinds of listing
          </caption>
          <thead>
            <tr>
              <th scope="col" className="tablet:w-[28%]">
                <span className="sr-only">Item</span>
              </th>
              <th scope="col" className="w-[56px] rounded-t-xl min-[360px]:w-[68px] bg-green py-md text-center tablet:w-[18%] tablet:py-xl">
                <Logo size="sm" className="text-white max-tablet:text-[13px] min-[360px]:max-tablet:text-[15px]" />
              </th>
              {columns.map((c) => (
                <th key={c} scope="col" className="w-[56px] py-md text-center text-[11px] leading-[16px] min-[360px]:w-[68px] min-[360px]:text-xs font-normal text-black tablet:w-[18%] tablet:px-0 tablet:py-xl tablet:text-base">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={row.label} className="border-t border-[color:var(--border-soft)]">
                <th scope="row" className="py-md pr-sm text-[13px] leading-[18px] font-normal min-[360px]:pr-smd min-[360px]:text-sm text-black tablet:py-lg tablet:pr-md tablet:text-base">
                  {row.label}
                </th>
                <td
                  className={`border-t border-white/15 bg-green py-md text-center tablet:py-lg ${
                    i === rows.length - 1 ? 'rounded-b-xl' : ''
                  }`}
                >
                  <CheckDisc size={28} className="inline-block text-bright max-tablet:size-[24px]" />
                  <span className="sr-only">Yes</span>
                </td>
                {row.marks.map((m, j) => (
                  <td key={columns[j]} className="py-md text-center tablet:py-lg">
                    {m ? (
                      <CheckDisc size={28} className="inline-block text-bright max-tablet:size-[24px]" />
                    ) : (
                      <span className="inline-block size-[24px] rounded-pill tablet:size-[28px] border border-grey-200 align-middle" />
                    )}
                    <span className="sr-only">{m ? 'Yes' : 'Not routinely documented'}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-lg max-w-[60ch] text-sm text-grey-500">{note}</p>
    </section>
  );
}

/** Split close: product still on stone left, deep-green order panel right. */
export function AboutStart() {
  const { heading, eyebrow, image, included, cta, href, ticks } = ABOUT.start;
  return (
    <>
      <AboutStartPhone />
      <section className="hidden bg-green-deep tablet:grid desktop:grid-cols-2">
        <div className="relative min-h-[320px] bg-stone tablet:min-h-[440px]">
          <Image
            src={image}
            alt="Lumivex retatrutide and tirzepatide research kits"
            fill
            sizes="(max-width: 1023px) 100vw, 50vw"
            className="object-contain p-xl [filter:drop-shadow(0_28px_32px_rgba(15,46,47,0.28))_drop-shadow(0_6px_8px_rgba(15,46,47,0.18))] desktop:p-4xl"
          />
        </div>

        <div className="flex flex-col justify-center px-lg py-3xl text-white tablet:px-[56px] desktop:px-8xl desktop:py-8xl">
          <h2 className="max-w-[14ch] text-h2">{heading}</h2>

          <p className="label-mono mt-xl border-t border-white/40 pt-lg text-white">{eyebrow}</p>
          <ul className="mt-sm">
            {included.map((item) => (
              <li key={item.title} className="flex items-baseline justify-between gap-lg py-smd">
                <span>
                  <span className="block text-lg">{item.title}</span>
                  <span className="block text-sm text-white/75">{item.text}</span>
                </span>
                <span className="shrink-0 text-lg">Included</span>
              </li>
            ))}
          </ul>

          <ButtonLink href={href} variant="light" size="lg" arrow full className="mt-xl">
            {cta}
          </ButtonLink>

          <ul className="mt-lg flex flex-wrap justify-center gap-x-lg gap-y-xs text-sm">
            {ticks.map((t) => (
              <li key={t} className="flex items-center gap-xs">
                <Check size={14} />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

/** Phone close: one light card with the kits, what ships and the order button. */
function AboutStartPhone() {
  const { heading, eyebrow, image, included, cta, href, ticks } = ABOUT.start;
  return (
    <section className="container-ag pb-md tablet:hidden">
      <div className="overflow-hidden rounded-[20px] border border-[color:var(--border-soft)] bg-shell">
        <div className="relative aspect-[3/2] bg-sand">
          <Image
            src={image}
            alt="Lumivex retatrutide and tirzepatide research kits"
            fill
            sizes="(max-width: 767px) 100vw, 1px"
            className="object-contain"
          />
        </div>

        <div className="px-mdl pb-mdl pt-lg">
          <h2 className="max-w-[14ch] text-h2 text-black">{heading}</h2>
          <p className="label-mono mt-lg text-grey-500">{eyebrow}</p>
          <ul className="mt-xs">
            {included.map((item, i) => {
              const Icon = INCLUDED_ICONS[i] ?? Check;
              return (
                <li
                  key={item.title}
                  className="flex gap-smd border-b border-[color:var(--border-soft)] py-md last:border-b-0"
                >
                  <span aria-hidden className="flex size-[40px] shrink-0 items-center justify-center rounded-pill bg-sand text-green">
                    <Icon size={20} />
                  </span>
                  <span>
                    <span className="block text-base text-black">{item.title}</span>
                    <span className="block text-sm text-grey-500">{item.text}</span>
                  </span>
                </li>
              );
            })}
          </ul>

          <ButtonLink href={href} size="lg" arrow full className="mt-sm">
            {cta}
          </ButtonLink>

          <ul className="mt-md flex flex-wrap justify-center gap-x-smd gap-y-xs text-[13px] leading-[20px] text-grey-700">
            {ticks.map((t) => (
              <li key={t} className="flex items-center gap-xs">
                <Check size={14} className="text-green" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
