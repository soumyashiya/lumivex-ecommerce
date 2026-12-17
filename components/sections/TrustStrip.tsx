import { TRUST_POINTS } from '@/lib/data';
import {
  Certificate,
  Check,
  ShieldCheck,
  Snowflake,
  Users,
} from '@/components/ui/Icons';
import { revealDelay } from '@/components/ui/reveal';

const ICONS = {
  cold: Snowflake,
  tested: ShieldCheck,
  certificate: Certificate,
  support: Users,
};

/**
 * Four reassurance points directly under the hero. Hairline dividers run
 * between cells rather than around them, so the strip reads as one
 * continuous band rather than four competing boxes.
 *
 * Phones: a single rounded panel, four across, icon over title. The
 * supporting lines and the plain ticks return from tablet.
 */
export default function TrustStrip() {
  return (
    <section
      aria-label="Why laboratories order from Lumivex"
      className="border-[color:var(--border-soft)] bg-shell tablet:border-b tablet:bg-white"
    >
      <div className="px-smd pt-smd tablet:px-[56px] tablet:pt-0 min-[1680px]:px-[120px]">
        <ul className="grid grid-cols-4 rounded-xl bg-sand/60 py-md tablet:grid-cols-2 tablet:rounded-none tablet:bg-transparent tablet:py-0 desktop:grid-cols-4">
          {TRUST_POINTS.map((point, i) => {
            const Icon = ICONS[point.icon];
            return (
              <li
                key={point.title}
                data-reveal
                className={`flex flex-col items-center gap-sm border-[color:var(--border-hair)] px-xs text-center tablet:flex-row tablet:items-start tablet:gap-smd tablet:border-[color:var(--border-soft)] tablet:px-0 tablet:py-mdl tablet:text-left desktop:border-t-0 desktop:py-lg ${
                  i > 0 ? 'border-l' : ''
                } ${i % 2 ? 'tablet:pl-lg' : 'tablet:border-l-0 tablet:pr-lg'} ${
                  i > 1 ? 'tablet:border-t' : ''
                } ${i === 2 ? 'desktop:border-l desktop:pl-lg' : ''} ${
                  i === 1 ? 'desktop:pr-lg' : ''
                } ${revealDelay(i)}`}
              >
                <Icon size={26} className="shrink-0 text-green tablet:hidden" />
                <Check size={20} className="mt-xxs hidden shrink-0 text-green tablet:block" />
                <div>
                  <h3 className="text-balance text-xs tracking-normal text-green-deep tablet:text-base tablet:font-medium tablet:tracking-tight tablet:text-black">
                    {/* Hyphenated words stay whole in the narrow phone columns. */}
                    {point.title.split(/(\S+-\S+)/).map((part) =>
                      part.includes('-') ? (
                        <span key={part} className="whitespace-nowrap">
                          {part}
                        </span>
                      ) : (
                        part
                      ),
                    )}
                  </h3>
                  <p className="mt-xxs hidden max-w-[36ch] text-sm text-grey-500 tablet:block">
                    {point.text}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
