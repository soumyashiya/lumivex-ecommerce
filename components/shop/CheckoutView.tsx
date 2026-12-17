'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { useCart, formatPrice } from '@/components/providers/CartProvider';
import { CHECKOUT_ACKNOWLEDGEMENT } from '@/lib/data';
import { orders, promos, ApiError } from '@/lib/api';

type Status = 'idle' | 'processing' | 'done';


export default function CheckoutView() {
  const { items, subtotal, count, clear } = useCart();
  const router = useRouter();
  const [status, setStatus] = useState<Status>('idle');
  // Research-use attestation — blocks submission until acknowledged.
  const [attested, setAttested] = useState(false);
  const [orderRef, setOrderRef] = useState('');
  // Snapshot of the total at time of order, so the success popup keeps
  // showing the right amount after we clear the cart.
  const [orderTotal, setOrderTotal] = useState(0);
  const [submitError, setSubmitError] = useState('');

  // Promo code — now resolved against the microservice.
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    percent: number;
  } | null>(null);
  const [promoError, setPromoError] = useState('');
  const [promoValidating, setPromoValidating] = useState(false);

  const discount = appliedPromo
    ? Math.round(subtotal * (appliedPromo.percent / 100))
    : 0;
  const total = Math.max(0, subtotal - discount);

  const applyPromo = async () => {
    const code = promoInput.trim().toUpperCase();
    if (!code || promoValidating) return;
    setPromoValidating(true);
    setPromoError('');
    try {
      const res = await promos.validate(code);
      setAppliedPromo({ code, percent: res.percent });
    } catch (err) {
      setAppliedPromo(null);
      const msg =
        err instanceof ApiError && err.status === 404
          ? "That code isn’t valid."
          : err instanceof Error
            ? err.message
            : 'Could not validate code.';
      setPromoError(msg);
    } finally {
      setPromoValidating(false);
    }
  };

  const removePromo = () => {
    setAppliedPromo(null);
    setPromoInput('');
    setPromoError('');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (count === 0 || status === 'processing') return;

    const fd = new FormData(e.currentTarget);
    const email = String(fd.get('email') ?? '').trim();
    if (!email.includes('@')) {
      setSubmitError('Please enter a valid email address.');
      return;
    }
    if (!attested) {
      setSubmitError(
        'Please confirm the research-use acknowledgement before placing your order.'
      );
      return;
    }

    setStatus('processing');
    setSubmitError('');

    try {
      const res = await orders.create({
        email,
        firstName: String(fd.get('firstName') ?? '').trim(),
        lastName: String(fd.get('lastName') ?? '').trim(),
        phone: String(fd.get('mobile') ?? '').trim(),
        address: [fd.get('line1'), fd.get('line2')]
          .filter(Boolean)
          .join(', '),
        city: String(fd.get('city') ?? '').trim(),
        postcode: String(fd.get('postcode') ?? '').trim(),
        country: String(fd.get('country') ?? '').trim(),
        subtotal,
        total,
        discountAmount: discount,
        promoCode: appliedPromo?.code ?? null,
        promoDiscount: appliedPromo?.percent,
        itemsArray: items.map((i) => ({
          name: i.name,
          quantity: i.qty,
          unitPrice: i.price,
          productId: i.id,
          sku: i.slug || i.id,
        })),
        payment_method: 'manual',
      });
      // Fire the shared-email order confirmation using the order the backend
      // actually persisted — not the raw form fields — so the email always
      // reflects what was saved. Best-effort: never blocks the checkout flow.
      void (async () => {
        try {
          const { order, items: orderItems } = await orders.byNumber(res.orderNumber);
          const o = order as Record<string, unknown>;
          await fetch('/api/send-order-confirmation', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              customer: {
                name: String(o.customer_name ?? ''),
                email: String(o.customer_email ?? email),
              },
              order: {
                orderNumber: String(o.order_number ?? res.orderNumber),
                currency: String(o.currency ?? 'USD'),
                items: orderItems.map((it) => {
                  const row = it as Record<string, unknown>;
                  return {
                    name: String(row.name ?? ''),
                    quantity: Number(row.quantity ?? 1),
                    price: Number(row.unit_price ?? 0),
                  };
                }),
                subtotal: Number(o.subtotal ?? subtotal),
                shipping: 0,
                tax: 0,
                discount: Number(o.discount_amount ?? discount),
                total: Number(o.total ?? total),
                shippingAddress: [
                  o.shipping_address,
                  o.shipping_city,
                  o.shipping_zip ?? o.shipping_postcode,
                  o.shipping_country,
                ]
                  .filter(Boolean)
                  .join(', '),
              },
            }),
          });
        } catch (err) {
          console.error('[checkout] order confirmation email failed:', err);
        }
      })();

      setOrderRef(res.orderNumber);
      setOrderTotal(total);
      setStatus('done');
      clear();
    } catch (err) {
      setStatus('idle');
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Something went wrong placing your order. Please try again.'
      );
    }
  };

  if (count === 0 && status !== 'done') {
    return (
      <div className="container-ag flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
        <h1 className="text-h2 tracking-tighter text-black">
          Nothing to check out
        </h1>
        <p className="mt-4 max-w-sm text-base text-grey-500">
          Your cart is empty. Add a research compound to continue.
        </p>
        <Link
          href="/#products"
          className="mt-9 rounded-pill bg-green px-8 py-4 text-sm font-medium text-white transition-colors duration-200 hover:bg-green-hover"
        >
          Browse the catalogue
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="container-ag section-y">
      <div className="mb-lg tablet:mb-xl">
        <button
          type="button"
          onClick={() => router.push('/cart')}
          className="-my-smd block py-smd font-mono text-xs uppercase tracking-label text-grey-500 transition-colors duration-200 ease-ag hover:text-green"
        >
          ← Back to cart
        </button>
        <h1 className="mt-smd text-h2 text-black">Checkout</h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16"
      >
        {/* Form fields */}
        <div className="lg:col-span-7">
          <Fieldset title="Contact">
            <Field label="First name" name="firstName" placeholder="Jordan" />
            <Field label="Last name" name="lastName" placeholder="Avery" />
            <Field
              label="Email address"
              name="email"
              type="email"
              placeholder="jordan@lab.com"
              full
            />
            <Field
              label="Mobile"
              name="mobile"
              type="tel"
              placeholder="+44 7700 900123"
              full
            />
          </Fieldset>

          <Fieldset title="Billing address">
            <Field
              label="Address line 1"
              name="line1"
              placeholder="123 Research Park"
              full
            />
            <Field
              label="Address line 2"
              name="line2"
              placeholder="Unit 4B"
              full
              optional
            />
            <Field label="City" name="city" placeholder="London" />
            <Field label="Postcode" name="postcode" placeholder="SW1A 1AA" />
            <Field
              label="Country"
              name="country"
              placeholder="United Kingdom"
              full
            />
          </Fieldset>

        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <div className="rounded-smd bg-off-white p-lg md:p-10 lg:sticky lg:top-24">
            <h2 className="text-[11px] uppercase tracking-label text-grey-500">
              Order Summary
            </h2>

            <ul className="mt-6 space-y-4 border-b border-[color:var(--border-soft)] pb-6">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-4">
                  {/* The count badge sits proud of the thumbnail's top-right
                      corner, so it cannot live inside the box that clips the
                      image to its radius — it was being sliced on every
                      screen. The clip now wraps only the image; the badge is
                      a sibling positioned against the same outer box. */}
                  <div className="relative h-14 w-14 shrink-0">
                    <span className="absolute inset-0 overflow-hidden rounded-sm bg-[#eef1f4]">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="56px"
                        className="object-contain p-xxs"
                      />
                    </span>
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-pill bg-green px-1 text-[10px] font-semibold text-white">
                      {item.qty}
                    </span>
                  </div>
                  <span className="min-w-0 flex-1 text-[13px] text-grey-700">
                    {item.name}
                  </span>
                  <span className="shrink-0 whitespace-nowrap text-[13px] font-medium text-black">
                    {formatPrice(item.price * item.qty)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Promo code */}
            <div className="mt-6 border-b border-[color:var(--border-soft)] pb-6">
              {appliedPromo ? (
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-sm border border-green bg-mint px-4 py-3">
                  <span className="flex min-w-0 items-center gap-2 text-[13px] font-medium text-black">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4 text-green"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden
                    >
                      <path d="m5 13 4 4L19 7" />
                    </svg>
                    {appliedPromo.code} applied · {appliedPromo.percent}% off
                  </span>
                  <button
                    type="button"
                    onClick={removePromo}
                    data-tap
                    className="underline-offset-4 hover:underline text-[12px] font-medium text-grey-500 hover:text-black"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex gap-2">
                    <input
                      value={promoInput}
                      onChange={(e) => {
                        setPromoInput(e.target.value);
                        setPromoError('');
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          applyPromo();
                        }
                      }}
                      placeholder="Promo code"
                      aria-label="Promo code"
                      className="min-w-0 flex-1 rounded-sm border border-[color:var(--border-soft)] bg-white px-4 py-3 text-base uppercase tracking-wide text-black outline-none transition-colors placeholder:normal-case placeholder:tracking-normal placeholder:text-grey-500 focus:border-green"
                    />
                    <button
                      type="button"
                      onClick={applyPromo}
                      disabled={promoValidating}
                      className="shrink-0 rounded-sm border border-grey-100 px-5 text-[13px] font-medium text-black transition-colors hover:border-grey-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {promoValidating ? 'Checking…' : 'Apply'}
                    </button>
                  </div>
                  {promoError && (
                    <p className="mt-2 text-[12px] text-red-600/80">
                      {promoError}
                    </p>
                  )}
                </>
              )}
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex justify-between text-sm text-grey-500">
                <span>Subtotal</span>
                <span className="font-medium text-black">
                  {formatPrice(subtotal)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sm text-green">
                  <span>Discount ({appliedPromo?.code})</span>
                  <span className="font-medium">−{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t border-[color:var(--border-soft)] pt-4">
                <span className="text-base font-medium text-black">
                  Total
                </span>
                <span className="text-2xl text-black">
                  {formatPrice(total)}
                </span>
              </div>
            </div>

            {/* Research-use compliance notice + blocking attestation */}
            <div className="mt-7 rounded-sm border-l-2 border-green bg-white px-4 py-4">
              <p className="text-[11.5px] leading-relaxed text-grey-700">
                {CHECKOUT_ACKNOWLEDGEMENT}
              </p>
              <label className="mt-3 flex items-start gap-2.5 text-[12px] leading-relaxed text-grey-700">
                <input
                  type="checkbox"
                  checked={attested}
                  onChange={(e) => setAttested(e.target.checked)}
                  className="mt-0.5 shrink-0 accent-green"
                />
                <span>
                  I confirm I am 18 or older, am acquiring these materials for
                  laboratory research purposes only, will not administer them to
                  humans or animals, and accept sole responsibility for lawful
                  handling, storage and disposal.
                </span>
              </label>
            </div>

            {submitError && (
              <p className="mt-5 rounded-sm border border-red-600/20 bg-red-600/5 px-4 py-3 text-[13px] text-red-600/90">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              data-touch-target
              disabled={status === 'processing' || !attested}
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-pill bg-green py-4 text-sm font-medium text-white transition-colors duration-200 hover:bg-green-hover disabled:cursor-not-allowed disabled:opacity-70"
            >
              {status === 'processing' ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-pill border-2 border-white/20 border-t-white" />
                  Processing…
                </>
              ) : (
                `Place order · ${formatPrice(total)}`
              )}
            </button>

            <p className="mt-5 text-center text-[12px] text-grey-500">
              Payment by bank transfer. We’ll email you secure payment
              instructions and a capture link for your screenshot.
            </p>
          </div>
        </div>
      </form>
      </div>

      {/* Order-placed popup */}
      <AnimatePresence>
        {status === 'done' && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center p-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-placed-title"
          >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-green-deep backdrop-blur-sm" />

            {/* Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative max-h-[calc(100dvh-40px)] w-full max-w-md overflow-y-auto rounded-[14px] bg-white p-6 text-center shadow-[0_40px_120px_-30px_rgba(28,26,23,0.6)] sm:p-8 md:p-10"
            >
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.15, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-pill bg-mint text-green"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-8 w-8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="m5 13 4 4L19 7" />
                </svg>
              </motion.div>

              <h2
                id="order-placed-title"
                className="mt-6 text-3xl tracking-tighter text-black"
              >
                Order placed
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-grey-700">
                Thank you. Check your inbox  we’ve sent payment instructions
                and a secure capture link for you to upload your bank-transfer
                screenshot.
              </p>

              {/* An order reference is a long unbroken token; beside the
                  total it outran the card on a 320px screen. It wraps to its
                  own line there and sits back alongside from 360px. */}
              <div className="mt-6 flex flex-col gap-2 rounded-card bg-off-white px-5 py-4 text-left min-[360px]:flex-row min-[360px]:items-center min-[360px]:justify-between min-[360px]:gap-4">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-grey-500">
                    Order reference
                  </p>
                  <p className="mt-0.5 break-words font-medium tracking-wide text-black">
                    {orderRef}
                  </p>
                </div>
                <div className="shrink-0 text-left min-[360px]:text-right">
                  <p className="text-[10px] uppercase tracking-wider text-grey-500">
                    Total
                  </p>
                  <p className="mt-0.5 text-lg text-black">
                    {formatPrice(orderTotal)}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/#products"
                  className="flex-1 rounded-pill bg-green px-6 py-3.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-green-hover"
                >
                  Continue shopping
                </Link>
                <Link
                  href="/"
                  className="flex-1 rounded-pill border border-[color:var(--border-soft)] px-6 py-3.5 text-sm font-medium text-black transition-colors duration-200 hover:border-grey-100"
                >
                  Back to home
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Fieldset({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="mb-10">
      <legend className="mb-5 text-[11px] uppercase tracking-label text-grey-500">
        {title}
      </legend>
      <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
        {children}
      </div>
    </fieldset>
  );
}

function Field({
  label,
  name,
  type = 'text',
  placeholder,
  full = false,
  optional = false,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  full?: boolean;
  optional?: boolean;
}) {
  return (
    <label className={`flex flex-col gap-2 ${full ? 'sm:col-span-2' : ''}`}>
      <span className="text-[12px] font-medium text-grey-500">
        {label}
        {optional && (
          <span className="ml-1 text-grey-500">(optional)</span>
        )}
      </span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        required={!optional}
        className="rounded-sm border border-[color:var(--border-soft)] bg-white px-4 py-3 text-base text-black outline-none transition-colors placeholder:text-grey-500 focus:border-green"
      />
    </label>
  );
}
