'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { type Product } from '@/lib/data';
import { useCart } from '@/components/providers/CartProvider';
import { ArrowRight, Check, Plus, ShieldCheck } from './Icons';

type Props = {
  product: Product;
  /** Corner flag — 'Bestseller', 'New', 'Limited'. */
  badge?: string;
  sizes?: string;
  priority?: boolean;
  /** Tighter type and padding on phones, for two-up grids. */
  compact?: boolean;
};

/**
 * Catalogue card. A soft tinted well holds a transparent product cut-out
 * (with the pen shot fading in on hover where one exists); beneath it sit
 * the name, research line and price — nothing else competes with the product.
 *
 * On phones the product sits on a tinted well over a white foot, with the add
 * button beside the price rather than over the picture. It is labelled on the
 * full-size card; `compact` cards only have room for a round plus, carry the
 * purity as a tag on the picture.
 *
 * Purity comes from `product.janoshik`, the published third-party assay.
 */
export default function ProductCard({
  product,
  badge,
  sizes = '(max-width: 767px) 72vw, (max-width: 1023px) 40vw, 25vw',
  priority = false,
  compact = false,
}: Props) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const front = product.tile?.src ?? product.image;
  const hover = product.tile?.hover;
  const isCutout = Boolean(product.tile);
  const purity = product.janoshik?.purity;

  const cutoutPad = `object-contain tablet:px-lg tablet:pb-sm tablet:pt-2xl ${
    compact ? 'px-xs pb-xs pt-lg' : 'px-md pb-sm pt-2xl'
  }`;

  const quickAdd = () => {
    addItem(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <article
      className={`group relative flex h-full flex-col border border-[color:var(--border-soft)] bg-white transition-colors duration-200 ease-ag tablet:rounded-card-round tablet:border-0 tablet:bg-cool-50 tablet:hover:bg-cool-100 ${
        compact ? 'rounded-[20px]' : 'rounded-card-round'
      }`}
    >
      <div
        data-well
        className={`relative overflow-hidden tablet:aspect-[4/3] tablet:rounded-t-card-round tablet:bg-transparent ${
          compact
            ? 'm-xs aspect-square rounded-[16px] bg-sand tablet:m-0'
            : 'aspect-[4/3] rounded-t-card-round bg-cool-50'
        }`}
      >
        {/* The whole card is clickable via the title link's ::after. */}
        <Image
          src={front}
          alt=""
          fill
          sizes={sizes}
          priority={priority}
          className={[
            'transition-opacity duration-200 ease-ag',
            isCutout ? cutoutPad : 'object-cover',
            hover ? 'group-hover:opacity-0' : '',
          ].join(' ')}
        />
        {hover && (
          <Image
            src={hover}
            alt=""
            fill
            sizes={sizes}
            className={`${cutoutPad} opacity-0 transition-opacity duration-200 ease-ag group-hover:opacity-100`}
          />
        )}

        {compact && purity && (
          <span className="pointer-events-none absolute left-sm top-sm flex items-center gap-xs rounded-pill bg-white px-sm py-xs text-xs text-green tablet:hidden">
            <ShieldCheck size={14} className="shrink-0" />
            <span>
              {purity}
              <span className="max-[359px]:sr-only"> assayed</span>
            </span>
          </span>
        )}

        {badge && (
          <span className="pointer-events-none absolute left-md top-md rounded-sm bg-green px-sm py-xxs text-xs uppercase text-white">
            {badge}
          </span>
        )}

        {/* Quick add is the only control on the card, so a product with no
            price simply doesn't get one — the title link still opens it.
            It shrinks to 36px from desktop, which is a pointer size — but
            the desktop range includes every tablet from 1024px up, where it
            is still a thumb target. `data-touch-target` holds it at 48px
            square on a coarse pointer at any width, and leaves the 36px
            mouse size exactly as it is. It is absolutely positioned, so
            growing it never reflows the card. */}
        {!product.enquiryOnly && (
          <button
            type="button"
            onClick={quickAdd}
            aria-label={`Add ${product.name} to cart`}
            data-touch-target
            className={`absolute z-10 hidden size-[44px] tablet:flex desktop:size-[36px] ${
              compact ? 'right-md top-md' : 'right-smd top-smd desktop:right-md desktop:top-md'
            } items-center justify-center rounded-pill bg-white text-black transition-colors duration-200 ease-ag hover:bg-black hover:text-white`}
          >
            {added ? <Check size={16} /> : <Plus size={16} />}
          </button>
        )}
        <span aria-live="polite" className="sr-only">
          {added ? `${product.name} added to cart` : ''}
        </span>
      </div>

      <div
        className={`flex flex-1 flex-col tablet:px-lg tablet:pb-lg tablet:pt-sm ${
          compact ? 'px-smd pb-smd pt-sm' : 'p-md'
        }`}
      >
        <h3 className={compact ? 'text-base leading-5 text-black tablet:text-lg' : 'text-lg text-black'}>
          <Link
            href={`/product/${product.slug}`}
            className="after:absolute after:inset-0 after:content-['']"
          >
            {product.name}
          </Link>
        </h3>
        <p
          className={`mt-xxs text-cool-600 tablet:text-sm ${
            compact ? 'text-[13px] leading-[18px]' : 'text-sm'
          }`}
        >
          {product.category}
        </p>
        {purity && !compact && (
          <p className="mt-sm flex items-center gap-xs text-sm text-green tablet:hidden">
            <ShieldCheck size={18} className="shrink-0" />
            {purity} assayed
          </p>
        )}

        <div className="mt-auto flex min-h-[60px] items-center justify-between gap-sm pt-smd tablet:min-h-0 tablet:items-baseline">
          <span
            className={`text-black ${
              product.enquiryOnly ? 'text-sm max-tablet:leading-[18px]' : 'text-lg tablet:text-sm'
            }`}
          >
            {product.price}
          </span>
          {!product.enquiryOnly && (
            <button
              type="button"
              onClick={quickAdd}
              aria-label={`Add ${product.name} to cart`}
              data-touch-target
              className={`relative z-10 inline-flex items-center justify-center gap-xs rounded-pill bg-green text-base text-white transition-colors duration-200 ease-ag hover:bg-green-hover tablet:hidden ${
                compact ? 'size-[44px] shrink-0' : 'h-12 min-w-[104px] px-md'
              }`}
            >
              {added ? <Check size={18} /> : <Plus size={18} />}
              {!compact && (added ? 'Added' : 'Add')}
            </button>
          )}
          {/* Decorative: the title link already covers the whole card. */}
          {product.enquiryOnly && compact && (
            <span
              aria-hidden
              className="flex size-[44px] shrink-0 items-center justify-center rounded-pill border border-green text-green tablet:hidden"
            >
              <ArrowRight size={18} />
            </span>
          )}
          {purity && (
            <span className="hidden text-xs text-cool-600 tablet:inline">
              {purity} assayed
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
