'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { PRODUCTS, PRODUCT_LINES, PRODUCT_LINE_MAP } from '@/lib/data';
import ProductCard from '@/components/ui/ProductCard';
import Button from '@/components/ui/Button';
import { Search, Sort } from '@/components/ui/Icons';

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name';

const SORT_LABELS: Record<SortKey, string> = {
  featured: 'Featured',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  name: 'Name: A–Z',
};

/**
 * Catalogue listing. Lines run as pill filters above a four-up grid at the
 * widest breakpoint, with a 16px gutter — the same metrics as the reference
 * site's ingredient grid.
 *
 * Phones: search and a round sort button share the first row; the filters sit
 * under them and stay pinned below the header while the grid scrolls. Each
 * filter carries its own count, so the results line only appears once a search
 * or sort is in play.
 *
 * The `category` query parameter seeds the active line so the header and
 * footer links land on a pre-filtered view.
 */
export default function ShopGrid() {
  const params = useSearchParams();
  const initialLine = params.get('category') ?? 'all';
  const initialSort = params.get('sort') === 'new' ? 'featured' : 'featured';

  const [line, setLine] = useState(initialLine);
  const [sort, setSort] = useState<SortKey>(initialSort);
  const [query, setQuery] = useState('');

  // The header's search icon lands here with `?search=1`.
  const searchRef = useRef<HTMLInputElement>(null);
  const wantsSearch = params.has('search');
  useEffect(() => {
    if (wantsSearch) searchRef.current?.focus();
  }, [wantsSearch]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = PRODUCTS.filter((p) => {
      const inLine =
        line === 'all' || (PRODUCT_LINE_MAP[p.slug] ?? []).includes(line);
      const matches =
        q.length === 0 ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return inLine && matches;
    });

    list = [...list];
    if (sort === 'price-asc') list.sort((a, b) => a.priceValue - b.priceValue);
    if (sort === 'price-desc') list.sort((a, b) => b.priceValue - a.priceValue);
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [line, sort, query]);

  const lines = [{ label: 'All compounds', slug: 'all' }, ...PRODUCT_LINES].map(
    ({ label, slug }) => ({
      label,
      slug,
      count:
        slug === 'all'
          ? PRODUCTS.length
          : PRODUCTS.filter((p) => PRODUCT_LINE_MAP[p.slug]?.includes(slug)).length,
    }),
  );

  // The pinned filters can be used from halfway down the list; bring the new
  // results back to their start when they are.
  const rootRef = useRef<HTMLDivElement>(null);
  const pickLine = (slug: string) => {
    setLine(slug);
    const root = rootRef.current;
    if (!root || !window.matchMedia('(max-width: 767px)').matches) return;
    // The page's scroll padding is the height of the fixed header.
    const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    if (root.getBoundingClientRect().top < offset) root.scrollIntoView({ block: 'start' });
  };

  return (
    <div
      ref={rootRef}
      className="max-tablet:grid max-tablet:grid-cols-[minmax(0,1fr)_auto] max-tablet:items-center max-tablet:gap-x-sm"
    >
      {/* Line filters */}
      <div className="rail sticky top-[calc(var(--chrome-h)+env(safe-area-inset-top))] z-20 order-3 col-span-2 -mx-lg scroll-pl-lg gap-sm bg-shell px-lg py-smd tablet:order-none tablet:static tablet:z-auto tablet:bg-transparent tablet:py-0 tablet:-mx-[56px] tablet:scroll-pl-[56px] tablet:px-[56px] min-[1680px]:-mx-[120px] min-[1680px]:scroll-pl-[120px] min-[1680px]:px-[120px]">
        {lines.map((l) => (
          <button
            key={l.slug}
            type="button"
            onClick={() => pickLine(l.slug)}
            aria-pressed={line === l.slug}
            className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-round border px-md py-sm text-base transition-colors duration-200 ease-ag ${
              line === l.slug
                ? 'border-green bg-green text-white'
                : 'border-grey-100 bg-white text-grey-700 hover:border-green hover:text-green'
            }`}
          >
            {l.label}
            <span
              aria-hidden
              className={`ml-sm text-sm tablet:hidden ${
                line === l.slug ? 'text-white/70' : 'text-grey-500'
              }`}
            >
              {l.count}
            </span>
          </button>
        ))}
      </div>

      {/* Search + sort */}
      <div className="contents tablet:mt-lg tablet:flex tablet:items-center tablet:justify-between tablet:gap-smd">
        <div className="relative order-1 w-full tablet:order-none tablet:max-w-[320px]">
          <label htmlFor="shop-search" className="sr-only">
            Search the catalogue
          </label>
          <Search
            size={20}
            className="pointer-events-none absolute left-md top-1/2 -translate-y-1/2 text-grey-500 tablet:hidden"
          />
          <input
            id="shop-search"
            ref={searchRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            type="search"
            placeholder="Search the catalogue"
            className="field max-tablet:h-12 max-tablet:rounded-round max-tablet:border-[color:var(--border-soft)] max-tablet:py-0 max-tablet:pl-[44px] max-tablet:pr-sm max-[359px]:placeholder:text-sm"
          />
        </div>

        {/* Phones: the native select lies invisibly over a round icon button,
            so it still opens the system picker. */}
        <div className="relative order-2 flex items-center tablet:order-none tablet:gap-smd">
          <label htmlFor="shop-sort" className="label-mono shrink-0 max-tablet:sr-only">
            Sort
          </label>
          <select
            id="shop-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="field peer min-w-0 max-tablet:absolute max-tablet:inset-0 max-tablet:z-10 max-tablet:h-full max-tablet:cursor-pointer max-tablet:opacity-0 tablet:w-auto"
          >
            {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
              <option key={key} value={key}>
                {SORT_LABELS[key]}
              </option>
            ))}
          </select>
          <span
            aria-hidden
            className={`flex size-[48px] items-center justify-center rounded-pill border transition-colors duration-200 ease-ag peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-green tablet:hidden ${
              sort === 'featured'
                ? 'border-[color:var(--border-soft)] bg-white text-green'
                : 'border-green bg-green text-white'
            }`}
          >
            <Sort size={20} />
          </span>
        </div>
      </div>

      <p
        aria-live="polite"
        className={`label-mono mt-smd max-tablet:order-4 max-tablet:col-span-2 max-tablet:mt-0 max-tablet:font-sans max-tablet:text-sm max-tablet:normal-case max-tablet:tracking-normal ${
          query.trim() || sort !== 'featured' ? '' : 'max-tablet:sr-only'
        }`}
      >
        {filtered.length} {filtered.length === 1 ? 'compound' : 'compounds'}
        {sort !== 'featured' && (
          <span className="tablet:hidden"> · {SORT_LABELS[sort]}</span>
        )}
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="order-5 col-span-2 mt-sm rounded-card border max-tablet:rounded-[20px] max-tablet:bg-white tablet:mt-lg border-[color:var(--border-soft)] bg-grey-25 px-md py-2xl text-center">
          <p className="text-md text-black">
            Nothing in the catalogue matches that.
          </p>
          <p className="mt-xs text-base text-grey-500">
            Try a different line, or clear the search to see all {PRODUCTS.length} compounds.
          </p>
          <Button
            variant="outline"
            className="mt-md"
            onClick={() => {
              setQuery('');
              setLine('all');
            }}
          >
            Show all compounds
          </Button>
        </div>
      ) : (
        <ul className="order-5 col-span-2 mt-xs grid grid-cols-2 gap-smd min-[600px]:grid-cols-3 tablet:mt-lg tablet:grid-cols-2 tablet:gap-md desktop:grid-cols-4">
          {filtered.map((product, i) => (
            // Two-up, an odd last card takes the full row with a shallower well.
            <li
              key={product.id}
              className="max-[599px]:[&:last-child:nth-child(odd)]:col-span-2 max-[599px]:[&:last-child:nth-child(odd)_[data-well]]:aspect-[16/9] max-[599px]:[&:last-child:nth-child(odd)_[data-well]_img]:pt-2xl"
            >
              <ProductCard
                product={product}
                compact
                priority={i < 4}
                sizes={
                  i === filtered.length - 1 && i % 2 === 0
                    ? '(max-width: 599px) 100vw, (max-width: 1023px) 50vw, 25vw'
                    : '(max-width: 1023px) 50vw, 25vw'
                }
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
