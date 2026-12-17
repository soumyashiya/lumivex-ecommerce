'use client';

import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import {
  useDragControls,
  useReducedMotion,
  type HTMLMotionProps,
  type PanInfo,
} from 'framer-motion';

const EASE = [0.22, 1, 0.36, 1] as const;

/** Past either of these, letting go of the sheet closes it. */
const CLOSE_DISTANCE = 110;
const CLOSE_VELOCITY = 550;

type MotionProps = HTMLMotionProps<'div'>;

/**
 * Shared behaviour for the site's modals.
 *
 * Every width: Escape closes, the page behind is locked, Tab stays inside,
 * and focus returns to whatever opened it.
 *
 * Phones: the panel is a bottom sheet. It slides up from the edge and can be
 * dragged down by whatever carries `handleProps` — only there, so dragging
 * never competes with scrolling the content. Wider screens use the
 * `wide` motion passed in. Reduced motion gets a plain fade at any width.
 */
export function useSheet({
  open,
  onClose,
  panelRef,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  panelRef: RefObject<HTMLDivElement | null>;
  wide: Pick<MotionProps, 'initial' | 'animate' | 'exit' | 'transition'>;
}) {
  const reduce = useReducedMotion() ?? false;
  const controls = useDragControls();
  const [phone, setPhone] = useState(false);

  // Read through a ref so an inline `onClose` doesn't re-run the effect below,
  // which would pull focus back to the panel on every parent render.
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)');
    const apply = () => setPhone(query.matches);
    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const t = window.setTimeout(() => panelRef.current?.focus({ preventScroll: true }), 50);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return closeRef.current();
      if (e.key !== 'Tab' || !panelRef.current) return;
      const items = [
        ...panelRef.current.querySelectorAll<HTMLElement>(
          'button, [href], [tabindex]:not([tabindex="-1"])',
        ),
      ].filter((el) => el.getClientRects().length > 0);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);

    return () => {
      window.clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      previous?.focus?.({ preventScroll: true });
    };
  }, [open, panelRef]);

  let panelProps: MotionProps = wide;
  if (reduce) {
    panelProps = {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: 0.15 },
    };
  } else if (phone) {
    panelProps = {
      initial: { y: '100%' },
      animate: { y: 0, transition: { duration: 0.46, ease: EASE } },
      exit: { y: '100%', transition: { duration: 0.28, ease: [0.4, 0, 1, 1] } },
      drag: 'y',
      dragControls: controls,
      dragListener: false,
      dragConstraints: { top: 0, bottom: 0 },
      dragElastic: { top: 0, bottom: 1 },
      onDragEnd: (_: unknown, info: PanInfo) => {
        if (info.offset.y > CLOSE_DISTANCE || info.velocity.y > CLOSE_VELOCITY) onClose();
      },
    };
  }

  const handleProps = {
    onPointerDown: (e: PointerEvent) => {
      // A press on the close button is a tap, not the start of a drag.
      if (!phone || reduce || (e.target as HTMLElement).closest('button, a')) return;
      controls.start(e);
    },
  };

  /** Content that follows the sheet up, one step after another. */
  const rise = (step: number): Pick<MotionProps, 'initial' | 'animate' | 'transition'> =>
    phone && !reduce
      ? {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.4, ease: EASE, delay: 0.14 + step * 0.06 },
        }
      : { initial: false };

  return { panelProps, handleProps, rise, animated: phone && !reduce };
}
