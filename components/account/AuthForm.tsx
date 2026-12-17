'use client';

import { useId, useState, type ComponentProps, type ReactNode } from 'react';
import Link from 'next/link';

/**
 * Shared frame for /login and /register. Phones switch between the two with a
 * segmented control and set the fields on light cards; from tablet up it is a
 * plain centred column with a text link underneath.
 */
export function AuthShell({
  active,
  next,
  title,
  intro,
  alternative,
  children,
}: {
  active: 'login' | 'register';
  /** Where to land afterwards; carried across when switching forms. */
  next: string;
  title: string;
  intro?: string;
  /** Text link to the other form, tablet and up. */
  alternative: ReactNode;
  children: ReactNode;
}) {
  const query = `?next=${encodeURIComponent(next)}`;
  const tabs = [
    { id: 'login', label: 'Sign in', href: `/login${query}` },
    { id: 'register', label: 'Create account', href: `/register${query}` },
  ];

  return (
    <div className="container-ag flex min-h-[60vh] justify-center pb-[48px] pt-xl tablet:items-center tablet:py-[96px] desktop:py-[136px]">
      <div className="w-full max-w-md">
        <h1 className="text-h2 text-black">{title}</h1>
        {intro && (
          <p className="mt-sm text-base text-grey-500 tablet:mt-3 tablet:text-sm">{intro}</p>
        )}

        <nav
          aria-label="Account"
          className="mt-lg grid grid-cols-2 rounded-round bg-sand p-xs tablet:hidden"
        >
          {tabs.map((t) => (
            <Link
              key={t.id}
              href={t.href}
              replace
              aria-current={t.id === active ? 'page' : undefined}
              className={`flex min-h-[44px] items-center justify-center rounded-round px-sm text-[15px] transition-colors duration-200 ease-ag ${
                t.id === active ? 'bg-white text-black' : 'text-grey-700'
              }`}
            >
              {t.label}
            </Link>
          ))}
        </nav>

        {children}

        <div className="hidden tablet:block">{alternative}</div>
      </div>
    </div>
  );
}

/** A set of fields: a titled card on phones, no visible grouping above that. */
export function FieldGroup({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="max-tablet:rounded-[20px] max-tablet:border max-tablet:border-[color:var(--border-soft)] max-tablet:bg-shell max-tablet:p-mdl">
      {title && <h2 className="mb-md text-lg text-black tablet:hidden">{title}</h2>}
      <div className="space-y-5">{children}</div>
    </div>
  );
}

export function AuthField({
  label,
  type = 'text',
  ...props
}: { label: string } & Omit<ComponentProps<'input'>, 'className' | 'id'>) {
  const id = useId();
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={id}
        className="label-mono max-tablet:font-sans max-tablet:text-sm max-tablet:normal-case max-tablet:tracking-normal max-tablet:text-black"
      >
        {label}
      </label>
      <div className="relative">
        <input
          {...props}
          id={id}
          type={isPassword && revealed ? 'text' : type}
          className={`field max-tablet:min-h-[52px] max-tablet:min-w-0 max-tablet:rounded-xl ${
            isPassword ? 'max-tablet:pr-[72px]' : ''
          } ${
            type === 'date'
              ? 'max-tablet:appearance-none [&::-webkit-date-and-time-value]:text-left'
              : ''
          }`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((v) => !v)}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-0 min-w-[64px] px-md text-sm text-green tablet:hidden"
          >
            {revealed ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
    </div>
  );
}

export function FormError({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-card border border-danger/30 bg-danger-bg px-md py-smd text-sm text-black max-tablet:rounded-xl"
    >
      {children}
    </p>
  );
}
