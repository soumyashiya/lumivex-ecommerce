'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  PROGRAMME,
  RESEARCH_DISCLAIMER,
  type Product,
} from '@/lib/data';
import { useCart } from '@/components/providers/CartProvider';
import ProductGallery from '@/components/shop/ProductGallery';
import CertificateModal from '@/components/shop/CertificateModal';
import LabAnalysisModal from '@/components/shop/LabAnalysisModal';
import ProductCard from '@/components/ui/ProductCard';
import Button, { ButtonLink } from '@/components/ui/Button';
import Accordion from '@/components/ui/Accordion';
import BottomBar from '@/components/ui/BottomBar';
import {
  ArrowRight,
  Certificate,
  Check,
  Flask,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  Snowflake,
} from '@/components/ui/Icons';

export default function ProductDetail({
  product,
  related,
}: {
  product: Product;
  related: Product[];
}) {
  const { addItem } = useCart();
  const buyRef = useRef<HTMLDivElement>(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [certOpen, setCertOpen] = useState(false);
  const [labOpen, setLabOpen] = useState(false);
  const closeLab = useCallback(() => setLabOpen(false), []);

  const handleAdd = () => {
    addItem(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const hasCertificate =
    !!product.janoshik &&
    ((product.janoshik.certificateImages?.length ?? 0) > 0 ||
      !!product.janoshik.verifyUrl);

  const assay: AssayProps = {
    purity: product.janoshik?.purity ?? product.purity,
    batchNumber: product.janoshik?.batchNumber,
    fillVolume: product.janoshik?.fillVolume,
    compounds: product.janoshik?.compounds,
    onOpen: () => setCertOpen(true),
  };

  const perDelivery =
    product.priceValue * (1 - PROGRAMME.discountPercent / 100);

  // Show the product's lab analysis every time its page is opened.
  useEffect(() => {
    if (!hasCertificate) return;
    const t = setTimeout(() => setLabOpen(true), 700);
    return () => {
      clearTimeout(t);
      setLabOpen(false);
    };
  }, [hasCertificate, product.slug]);

  const detailItems = [
    product.details?.contents && {
      title: 'What is in the kit',
      icon: <Flask size={20} />,
      body: (
        <p className="whitespace-pre-line">{product.details.contents}</p>
      ),
    },
    product.details?.storage && {
      title: 'Storage and handling',
      icon: <Snowflake size={20} />,
      body: <p className="whitespace-pre-line">{product.details.storage}</p>,
    },
    {
      title: 'Research specifications',
      icon: <Certificate size={20} />,
      body: (
        <dl className="grid grid-cols-1 gap-x-lg gap-y-sm sm:grid-cols-2">
          {product.specs.map((s) => (
            <div key={s.label} className="flex justify-between gap-sm">
              <dt className="label-mono">{s.label}</dt>
              <dd className="text-right text-base text-black">{s.value}</dd>
            </div>
          ))}
        </dl>
      ),
    },
    {
      title: 'Shipping and cold chain',
      icon: <Package size={20} />,
      body: (
        <p>
          Dispatched at 2–8°C in validated insulated packaging rated for 48
          hours in transit. Refrigerate on arrival and do not freeze. Shipped
          across the UK and EU with customs documentation where required.
        </p>
      ),
    },
  ].filter(Boolean) as { title: string; body: React.ReactNode; icon: React.ReactNode }[];

  return (
    <div className="bg-white">
      <div className="container-ag section-y max-tablet:pt-mdl">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="-my-smd">
          <ol className="flex flex-wrap items-center gap-xs font-mono text-xs uppercase tracking-label text-grey-500 max-tablet:font-sans max-tablet:text-sm max-tablet:normal-case max-tablet:tracking-normal">
            <li>
              <Link
                href="/"
                className="inline-block py-smd transition-colors duration-200 ease-ag hover:text-green"
              >
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link
                href="/shop"
                className="inline-block py-smd transition-colors duration-200 ease-ag hover:text-green"
              >
                Catalogue
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li className="text-black">{product.name}</li>
          </ol>
        </nav>

        <div className="mt-md grid grid-cols-1 gap-lg tablet:mt-lg tablet:gap-xl desktop:mt-xl desktop:grid-cols-2 desktop:gap-4xl">
          {/* Gallery */}
          <div className="desktop:sticky desktop:top-[calc(var(--bar-h)+var(--header-h)+24px)] desktop:self-start">
            <ProductGallery
              image={product.image}
              alt={product.name}
              gallery={product.gallery}
              badge={
                product.janoshik?.batchNumber
                  ? `Batch ${product.janoshik.batchNumber}`
                  : undefined
              }
            />
          </div>

          {/* Buy column */}
          <div>
            <p className="label-mono max-tablet:font-sans max-tablet:text-sm max-tablet:normal-case max-tablet:tracking-normal">{product.category}</p>
            <h1 className="mt-xs tablet:mt-sm text-h2 text-black">{product.name}</h1>

            <div className="mt-md flex flex-wrap items-baseline gap-smd">
              <span className="text-[clamp(1.75rem,3vw,2.25rem)] leading-none tracking-tighter text-black">
                {product.price}
              </span>
              {!product.enquiryOnly && <span className="label-mono">USD</span>}
              {product.purity && (
                <span className="rounded-sm bg-success-bg px-sm py-xxs font-mono text-xxs uppercase tracking-label text-success max-tablet:flex max-tablet:items-center max-tablet:gap-xs max-tablet:self-center max-tablet:rounded-pill max-tablet:px-smd max-tablet:py-xs max-tablet:font-sans max-tablet:text-sm max-tablet:normal-case max-tablet:tracking-normal">
                  <ShieldCheck size={16} className="tablet:hidden" />
                  {product.purity} assayed
                </span>
              )}
            </div>

            <p className="mt-md max-w-prose text-base text-grey-700 tablet:mt-lg">
              {product.longDescription}
            </p>

            {/* Quantity + add. A compound with no price has no cart line
                either, so it offers the enquiry form instead. */}
            {product.enquiryOnly ? (
              <div ref={buyRef} className="mt-lg">
                <ButtonLink href="/contact" size="lg" arrow className="max-tablet:w-full">
                  Enquire about this compound
                </ButtonLink>
                <p className="mt-smd max-w-prose text-sm text-grey-700">
                  Pricing and availability for this line are quoted per
                  order. We reply within one working day.
                </p>
              </div>
            ) : (
            <div ref={buyRef} className="mt-lg flex flex-wrap items-center gap-smd">
              <div className="flex items-center rounded-round border border-grey-100">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-11 w-11 items-center justify-center rounded-l-round text-green transition-colors duration-200 ease-ag hover:bg-grey-25 disabled:text-grey-100"
                  disabled={qty <= 1}
                  aria-label="Decrease quantity"
                >
                  <Minus size={18} />
                </button>
                <span
                  aria-live="polite"
                  className="w-10 text-center text-base text-black"
                >
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="flex h-11 w-11 items-center justify-center rounded-r-round text-green transition-colors duration-200 ease-ag hover:bg-grey-25"
                  aria-label="Increase quantity"
                >
                  <Plus size={18} />
                </button>
              </div>

              <Button size="lg" onClick={handleAdd} arrow={!added} className="flex-1 tablet:flex-none">
                {added ? (
                  <>
                    <Check size={18} /> Added to cart
                  </>
                ) : (
                  'Add to cart'
                )}
              </Button>
            </div>
            )}

            {/* Standing order offer — priced lines only; the saving is
                derived from the price, so it says nothing without one. */}
            {!product.enquiryOnly && (
            <div className="mt-lg rounded-card bg-mint p-md max-tablet:rounded-[20px] max-tablet:p-mdl">
              <p className="text-base font-medium text-green-deep">
                ${perDelivery.toFixed(2)} per delivery on a standing order
              </p>
              <p className="mt-xxs text-sm text-grey-700">
                {PROGRAMME.discountPercent}% off each of{' '}
                {PROGRAMME.deliveries} monthly deliveries, cold-chain shipping
                included, cancel any time.
              </p>
              <Link
                href="/#programme"
                className="-mb-smd inline-flex min-h-[44px] items-center gap-xs font-mono text-xs uppercase tracking-label text-green transition-colors duration-200 ease-ag hover:text-green-light"
              >
                How the programme works
                <ArrowRight size={16} />
              </Link>
            </div>
            )}

            <p className="mt-md font-mono text-xs uppercase tracking-label text-grey-500 max-tablet:mt-smd max-tablet:rounded-xl max-tablet:bg-off-white max-tablet:px-md max-tablet:py-smd max-tablet:text-center max-tablet:font-sans max-tablet:text-[13px] max-tablet:normal-case max-tablet:leading-[18px] max-tablet:tracking-normal max-tablet:text-grey-700">
              Research use only — not for human or veterinary use
            </p>

            {/* Assay summary */}
            {hasCertificate && (
              <>
                <AssayPanelPhone {...assay} />
                <AssayPanel {...assay} />
              </>
            )}

            <Accordion items={detailItems} className="mt-lg tablet:mt-xl" />
          </div>
        </div>

        {hasCertificate && product.janoshik && (
          <>
            <LabAnalysisModal
              open={labOpen}
              onClose={closeLab}
              productName={product.name}
              onViewReport={() => {
                setLabOpen(false);
                setCertOpen(true);
              }}
              data={{
                purity: product.janoshik.purity,
                batchNumber: product.janoshik.batchNumber,
                fillVolume: product.janoshik.fillVolume,
                compounds: product.janoshik.compounds,
              }}
            />
            <CertificateModal
              open={certOpen}
              onClose={() => setCertOpen(false)}
              data={{
                productName: product.name,
                verifyUrl: product.janoshik.verifyUrl,
                certificateImages: product.janoshik.certificateImages,
              }}
            />
          </>
        )}

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-2xl border-t border-[color:var(--border-hair)] pt-xl desktop:mt-5xl">
            <div className="flex flex-wrap items-end justify-between gap-md">
              <h2 className="text-h2 text-black">Related compounds</h2>
              <Link
                href="/shop"
                className="hidden min-h-[44px] items-center gap-xs font-mono text-xs uppercase tracking-label text-green transition-colors duration-200 ease-ag hover:text-green-light tablet:inline-flex"
              >
                View all
                <ArrowRight size={16} />
              </Link>
            </div>

            {/* Phones swipe through the cards; wider screens lay them out. */}
            <ul className="rail -mx-lg mt-md scroll-pl-lg gap-md px-lg sm:mx-0 sm:mt-lg sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 desktop:grid-cols-3">
              {related.map((p) => (
                <li key={p.id} className="w-[272px] sm:w-auto">
                  <ProductCard
                    product={p}
                    sizes="(max-width: 479px) 272px, (max-width: 1023px) 50vw, 33vw"
                  />
                </li>
              ))}
            </ul>
            <div className="mt-mdl tablet:hidden">
              <ButtonLink href="/shop" variant="outline" full>
                View all compounds
              </ButtonLink>
            </div>
          </section>
        )}

        <section className="mt-2xl border-t border-[color:var(--border-hair)] pt-xl">
          <p className="max-w-prose font-mono text-xs uppercase leading-5 tracking-label text-grey-500">
            {RESEARCH_DISCLAIMER}
          </p>
        </section>
      </div>

      <BottomBar watch={buyRef} label="Buy this compound">
        <p className="min-w-0 flex-1 text-black">
          <span className="block truncate text-sm text-grey-500">{product.name}</span>
          <span className={`block leading-6 ${product.enquiryOnly ? 'text-base' : 'text-lg'}`}>
            {product.price}
          </span>
        </p>
        {product.enquiryOnly ? (
          <ButtonLink href="/contact" className="shrink-0">
            Enquire
          </ButtonLink>
        ) : (
          <Button onClick={handleAdd} className="shrink-0">
            {added ? <Check size={18} /> : <Plus size={18} />}
            {added ? 'Added' : 'Add to cart'}
          </Button>
        )}
      </BottomBar>
    </div>
  );
}

type AssayProps = {
  purity?: string;
  batchNumber?: string;
  fillVolume?: string;
  compounds?: { name: string; concentration: string; content: string }[];
  onOpen: () => void;
};

function AssayPanel({ purity, batchNumber, fillVolume, compounds, onOpen }: AssayProps) {
  const facts = [
    { label: 'Batch number', value: batchNumber },
    { label: 'Fill volume', value: fillVolume },
    { label: 'Purity', value: purity },
  ].filter((f) => !!f.value);

  if (facts.length === 0 && !compounds?.length) return null;

  return (
    <section className="mt-lg hidden rounded-card border border-[color:var(--border-soft)] p-md tablet:block">
      <h2 className="text-base font-medium text-black">
        Third-party assay, this batch
      </h2>
      <p className="mt-xxs text-sm text-grey-500">
        Measured by Janoshik Analytical and published as issued.
      </p>

      {facts.length > 0 && (
        <dl className="mt-md grid grid-cols-1 gap-sm sm:grid-cols-3">
          {facts.map((f) => (
            <div
              key={f.label}
              className="rounded-sm bg-grey-25 px-smd py-sm"
            >
              <dt className="label-mono">{f.label}</dt>
              <dd className="mt-xxs text-base font-medium text-black">
                {f.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {compounds && compounds.length > 0 && (
        <div className="table-scroll-inset mt-md">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[color:var(--border-hair)]">
              <th scope="col" className="py-sm pr-sm label-mono">
                Compound
              </th>
              <th scope="col" className="py-sm pr-sm label-mono">
                Concentration
              </th>
              <th scope="col" className="py-sm text-right label-mono">
                Measured content
              </th>
            </tr>
          </thead>
          <tbody>
            {compounds.map((c) => (
              <tr key={c.name}>
                <td className="py-sm pr-sm text-sm font-medium text-black">
                  {c.name}
                </td>
                <td className="py-sm pr-sm text-sm text-grey-700">
                  {c.concentration}
                </td>
                <td className="py-sm text-right text-sm text-grey-700">
                  {c.content}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}

      <button
        type="button"
        onClick={onOpen}
        className="-mb-smd mt-xs inline-flex min-h-[44px] items-center gap-xs font-mono text-xs uppercase tracking-label text-green transition-colors duration-200 ease-ag hover:text-green-light"
      >
        Open the full report
        <ArrowRight size={16} />
      </button>
    </section>
  );
}

/** Phone assay card: headline figures, then one row per compound. */
function AssayPanelPhone({ purity, batchNumber, fillVolume, compounds, onOpen }: AssayProps) {
  const headline = [
    { label: 'Purity', value: purity },
    { label: 'Fill volume', value: fillVolume },
  ].filter((f) => !!f.value);

  if (headline.length === 0 && !batchNumber && !compounds?.length) return null;

  return (
    <section className="mt-lg rounded-[20px] border border-[color:var(--border-soft)] bg-shell p-mdl tablet:hidden">
      <div className="flex gap-smd">
        <span
          aria-hidden
          className="flex size-[40px] shrink-0 items-center justify-center rounded-pill bg-green text-white"
        >
          <ShieldCheck size={20} />
        </span>
        <div>
          <h2 className="text-md leading-6 text-black">Third-party assay, this batch</h2>
          <p className="mt-xxs text-sm text-grey-500">
            Measured by Janoshik Analytical and published as issued.
          </p>
        </div>
      </div>

      <dl className="mt-md border-t border-[color:var(--border-soft)]">
        {headline.length > 0 && (
          <div className="grid grid-cols-2 gap-md border-b border-[color:var(--border-soft)] py-md">
            {headline.map((f) => (
              <div key={f.label} className="flex flex-col-reverse">
                <dt className="mt-xs text-sm text-grey-500">{f.label}</dt>
                <dd className="whitespace-nowrap text-[24px] leading-none tracking-tight text-green min-[360px]:text-[28px]">
                  {f.value}
                </dd>
              </div>
            ))}
          </div>
        )}
        {batchNumber && (
          <div className="flex justify-between gap-md border-b border-[color:var(--border-soft)] py-smd text-sm">
            <dt className="text-grey-500">Batch number</dt>
            <dd className="text-right text-black">{batchNumber}</dd>
          </div>
        )}
        {compounds?.map((c) => (
          <div
            key={c.name}
            className="flex justify-between gap-md border-b border-[color:var(--border-soft)] py-smd text-sm"
          >
            <dt className="text-grey-500">{c.name}</dt>
            <dd className="text-right text-black">
              {c.content}
              <span className="block text-xs text-grey-500">{c.concentration}</span>
            </dd>
          </div>
        ))}
      </dl>

      <Button variant="outline" full onClick={onOpen} className="mt-md bg-white">
        Open the full report
      </Button>
    </section>
  );
}
