'use client';

import { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart, formatPrice } from '@/components/providers/CartProvider';
import { CHECKOUT_ACKNOWLEDGEMENT } from '@/lib/data';
import BottomBar from '@/components/ui/BottomBar';
import { Trash } from '@/components/ui/Icons';

export default function CartView() {
  const { items, subtotal, count, updateQty, removeItem, clear } = useCart();
  const checkoutRef = useRef<HTMLAnchorElement>(null);

  if (count === 0) {
    return (
      <div className="container-ag flex min-h-[60vh] flex-col items-center justify-center py-24 text-center max-tablet:py-2xl">
        <svg
          viewBox="0 0 24 24"
          className="h-14 w-14 text-black/20 max-tablet:size-[88px] max-tablet:rounded-pill max-tablet:bg-sand max-tablet:p-lg max-tablet:text-green"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M5 8h14l-1 12H6L5 8Z" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </svg>
        <h1 className="mt-8 text-h2 tracking-tighter text-black">
          Your cart is empty
        </h1>
        <p className="mt-4 max-w-sm text-base text-grey-500">
          Explore our catalogue of high-purity research compounds, each supplied
          with full documentation.
        </p>
        <Link
          href="/#products"
          className="mt-9 rounded-pill bg-green px-8 py-4 text-sm font-medium text-white transition-colors duration-200 hover:bg-green-hover max-tablet:mt-xl max-tablet:w-full max-tablet:max-w-sm max-tablet:text-base max-tablet:font-normal"
        >
          Browse the catalogue
        </Link>
      </div>
    );
  }

  return (
    <div className="container-ag section-y max-tablet:pt-xl">
      <div className="mb-md flex items-end justify-between gap-md tablet:mb-xl">
        <h1 className="text-h2 text-black">Your cart</h1>
        <button
          onClick={clear}
          className="-mb-sm min-h-[44px] shrink-0 font-mono text-xs uppercase tracking-label text-grey-500 transition-colors duration-200 ease-ag hover:text-green max-tablet:font-sans max-tablet:text-sm max-tablet:normal-case max-tablet:tracking-normal max-tablet:underline max-tablet:underline-offset-4"
        >
          Clear cart
        </button>
      </div>

      <div className="grid grid-cols-1 gap-10 max-tablet:gap-lg lg:grid-cols-12 lg:gap-16">
        {/* Items */}
        <div className="lg:col-span-7">
          <div className="border-[color:var(--border-soft)] tablet:border-t">
            <AnimatePresence initial={false}>
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="flex gap-md border-[color:var(--border-soft)] max-tablet:mb-smd max-tablet:rounded-[20px] max-tablet:border max-tablet:bg-shell max-tablet:p-smd tablet:gap-5 tablet:border-b tablet:py-6"
                >
                  {/* The thumbnail steps down below 360px: at 280px (a fold's
                      cover screen) a 96px square left the name and price
                      fighting over 130px and pushed the price off the row. */}
                  <Link
                    href={`/product/${item.slug}`}
                    className="relative h-20 w-20 shrink-0 min-[360px]:h-24 min-[360px]:w-24 sm:h-28 sm:w-28 overflow-hidden rounded-card bg-stone max-tablet:rounded-xl max-tablet:bg-sand"
                  >
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      sizes="112px"
                      className="object-contain p-sm"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    {/* Name over price on the narrowest screens, side by side
                        from 360px. `min-w-0` on the name column is what lets
                        a long compound name wrap instead of forcing the row
                        wider than the card. */}
                    <div className="flex flex-col gap-xs min-[360px]:flex-row min-[360px]:items-start min-[360px]:justify-between min-[360px]:gap-4">
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase tracking-wider text-grey-500 max-tablet:block max-tablet:text-xs max-tablet:normal-case max-tablet:tracking-normal">
                          {item.category}
                        </span>
                        <h3 className="mt-1 text-lg text-black max-tablet:mt-0 max-tablet:text-[17px] max-tablet:leading-[22px]">
                          <Link
                            href={`/product/${item.slug}`}
                            data-tap
                            className="transition-colors hover:text-green"
                          >
                            {item.name}
                          </Link>
                        </h3>
                      </div>
                      <span className="shrink-0 whitespace-nowrap text-lg text-black">
                        {formatPrice(item.price * item.qty)}
                      </span>
                    </div>

                    {/* `flex-wrap` only ever engages under ~300px, where the
                        stepper and Remove together outrun the row; at every
                        width above that the two still sit on one line. */}
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-sm pt-4 max-tablet:gap-x-0 max-tablet:pt-sm">
                      <div className="flex items-center rounded-pill border border-[color:var(--border-soft)] max-tablet:bg-white">
                        <button
                          onClick={() => updateQty(item.id, item.qty - 1)}
                          className="flex h-11 w-9 items-center min-[360px]:w-10 justify-center text-lg text-grey-700 transition-colors hover:text-black"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="w-7 text-center text-sm text-black">
                          {item.qty}
                        </span>
                        <button
                          onClick={() => updateQty(item.id, item.qty + 1)}
                          className="flex h-11 w-9 items-center min-[360px]:w-10 justify-center text-lg text-grey-700 transition-colors hover:text-black"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="min-h-[44px] underline-offset-4 hover:underline text-[12px] font-medium text-grey-500 hover:text-black max-tablet:flex max-tablet:w-11 max-tablet:items-center max-tablet:justify-center"
                      >
                        <Trash size={20} className="tablet:hidden" />
                        <span className="hidden tablet:inline">Remove</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <Link
            href="/#products"
            data-tap
            className="underline-offset-4 hover:underline mt-8 inline-block text-[13px] max-tablet:mt-xs max-tablet:text-sm font-medium text-grey-700 hover:text-black"
          >
            ← Continue shopping
          </Link>
        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <div className="rounded-smd bg-off-white p-lg max-tablet:rounded-[20px] max-tablet:border max-tablet:border-[color:var(--border-soft)] max-tablet:bg-shell max-tablet:p-mdl lg:sticky lg:top-24 md:p-10">
            <h2 className="text-[11px] uppercase tracking-label text-grey-500 max-tablet:text-lg max-tablet:normal-case max-tablet:tracking-tight max-tablet:text-black">
              Order Summary
            </h2>

            <div className="mt-7 space-y-4 max-tablet:mt-md">
              <Row label={`Subtotal (${count} item${count === 1 ? '' : 's'})`}>
                {formatPrice(subtotal)}
              </Row>
              <div className="border-t border-[color:var(--border-soft)] pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-base font-medium text-black">
                    Total
                  </span>
                  <span className="text-2xl text-black">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <p className="mt-1 text-right text-[11px] uppercase tracking-wider text-grey-500">
                  USD · tax included
                </p>
              </div>
            </div>

            <p className="mt-6 rounded-sm border-l-2 border-green bg-white px-4 py-3 text-[11.5px] leading-relaxed text-grey-700 max-tablet:rounded-xl max-tablet:border-l-0 max-tablet:text-[13px]">
              {CHECKOUT_ACKNOWLEDGEMENT}
            </p>

            <Link
              ref={checkoutRef}
              href="/checkout"
              className="mt-6 block w-full rounded-pill bg-green py-4 text-center text-sm font-medium text-white transition-colors duration-200 hover:bg-green-hover max-tablet:text-base max-tablet:font-normal"
            >
              Proceed to checkout
            </Link>

            <p className="mt-5 flex items-center justify-center gap-2 text-[12px] text-grey-500">
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 text-green"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <rect x="5" y="11" width="14" height="9" rx="1.5" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
              Secure, encrypted checkout
            </p>
          </div>
        </div>
      </div>

      <BottomBar watch={checkoutRef} label="Checkout">
        <p className="flex-1 text-sm text-grey-500">
          Total
          <span className="block text-lg leading-6 text-black">{formatPrice(subtotal)}</span>
        </p>
        <Link
          href="/checkout"
          className="flex h-12 items-center rounded-pill bg-green px-xl text-base text-white transition-colors duration-200 ease-ag hover:bg-green-hover"
        >
          Checkout
        </Link>
      </BottomBar>
    </div>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between">
      <span className="text-sm text-grey-500">{label}</span>
      <span className="text-sm font-medium text-black">{children}</span>
    </div>
  );
}
