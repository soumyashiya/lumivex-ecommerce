/**
 * Line icons at the reference system's weight: 1.5px strokes on a 24px grid,
 * round caps, sized by the `size` prop and coloured by `currentColor`.
 */
type IconProps = {
  size?: number;
  className?: string;
  strokeWidth?: number;
};

const base = (size: number, className?: string) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  xmlns: 'http://www.w3.org/2000/svg',
  'aria-hidden': true as const,
  focusable: 'false' as const,
  className,
});

export function ArrowRight({ size = 20, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path
        d="M4 12h15m0 0-6-6m6 6-6 6"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChevronLeft({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path
        d="M15 5l-7 7 7 7"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChevronRight({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path
        d="M9 5l7 7-7 7"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChevronDown({ size = 20, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path
        d="M5 9l7 7 7-7"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Check({ size = 20, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path
        d="M4 12.5l5 5L20 6.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Filled check used in the comparison table — bright green disc, white tick. */
export function CheckDisc({ size = 22, className }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <circle cx="12" cy="12" r="11" fill="currentColor" />
      <path
        d="M7 12.3l3.3 3.2L17 8.8"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Plus({ size = 20, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path
        d="M12 5v14M5 12h14"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Minus({ size = 20, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="M5 12h14" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    </svg>
  );
}

export function Close({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path
        d="M6 6l12 12M18 6L6 18"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Cart({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path
        d="M3 4h2.2l2.1 10.6a1.6 1.6 0 0 0 1.6 1.3h7.9a1.6 1.6 0 0 0 1.6-1.3L20 7.5H6"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9.5" cy="19.5" r="1.4" fill="currentColor" />
      <circle cx="16.5" cy="19.5" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function User({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <circle cx="12" cy="8" r="3.6" stroke="currentColor" strokeWidth={strokeWidth} />
      <path
        d="M4.5 20a7.5 7.5 0 0 1 15 0"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Menu({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path
        d="M4 7h16M4 12h16M4 17h16"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Search({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <g stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="M15.5 15.5 21 21" />
      </g>
    </svg>
  );
}

export function Flask({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <g stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 3h6M10 3v6l-5.2 9A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-3L14 9V3" />
        <path d="M7.4 14.5h9.2" />
      </g>
    </svg>
  );
}

export function ShieldCheck({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <g stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3l7.5 2.6v5.6c0 4.6-3 8-7.5 9.8-4.5-1.8-7.5-5.2-7.5-9.8V5.6L12 3Z" />
        <path d="M8.7 12l2.4 2.4 4.3-4.6" />
      </g>
    </svg>
  );
}

export function Snowflake({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <g stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2.5v19M3.8 7.25l16.4 9.5M20.2 7.25 3.8 16.75" />
        <path d="M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5M3.9 10.7l3.5-.9-.9-3.5M20.1 13.3l-3.5.9.9 3.5M6.5 17.7l.9-3.5-3.5-.9M17.5 6.3l-.9 3.5 3.5.9" />
      </g>
    </svg>
  );
}

export function Certificate({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <g stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.5 18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3.5M7.5 7h6M7.5 10.5h2.5" />
        <circle cx="15.5" cy="13.5" r="3.5" />
        <path d="M13.3 16.3 12.5 21.5l3-1.5 3 1.5-.8-5.2" />
      </g>
    </svg>
  );
}

export function Users({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <g stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 19.5a6.5 6.5 0 0 1 13 0M15.5 4.8a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.3" />
      </g>
    </svg>
  );
}

/** Solid, so it holds up over moving footage. */
export function Play({ size = 24, className }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <path d="M7 4.5v15a.8.8 0 0 0 1.2.7l12-7.5a.8.8 0 0 0 0-1.4l-12-7.5A.8.8 0 0 0 7 4.5Z" fill="currentColor" />
    </svg>
  );
}

export function Package({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <g stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3l8 4.3v9.4L12 21l-8-4.3V7.3L12 3Z" />
        <path d="M4 7.3l8 4.4 8-4.4M12 11.7V21M8 5.2l8 4.3" />
      </g>
    </svg>
  );
}

export function Trash({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <g stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4.5 6.5h15M9.5 6.5V4h5v2.5M6.5 6.5l.8 13.5h9.4l.8-13.5M10 10.5v6M14 10.5v6" />
      </g>
    </svg>
  );
}

export function Sort({ size = 24, className, strokeWidth = 1.5 }: IconProps) {
  return (
    <svg {...base(size, className)}>
      <g stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 5v14M4.5 15.5 8 19l3.5-3.5M16 19V5M12.5 8.5 16 5l3.5 3.5" />
      </g>
    </svg>
  );
}
