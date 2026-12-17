'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { useSheet } from '@/components/ui/useSheet';

export type CertificateData = {
  productName: string;
  verifyUrl?: string;
  certificateImages?: string[];
};

/**
 * The published report pages. A centred panel from tablet up; a bottom sheet
 * on phones, with the verify link pinned to its lower edge.
 */
export default function CertificateModal({
  open,
  onClose,
  data,
}: {
  open: boolean;
  onClose: () => void;
  data: CertificateData;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const { panelProps, handleProps, rise } = useSheet({
    open,
    onClose,
    panelRef,
    wide: {
      initial: { opacity: 0, y: 30, scale: 0.98 },
      animate: { opacity: 1, y: 0, scale: 1 },
      exit: { opacity: 0, y: 20, scale: 0.98 },
      transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
    },
  });

  const images = data.certificateImages ?? [];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50 backdrop-blur-sm tablet:items-center tablet:px-4 tablet:py-8"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Certificate of analysis"
        >
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            {...panelProps}
            /* `svh` rather than `vh`: on a phone `vh` is measured against the
               viewport with the URL bar retracted, so a 90vh sheet is taller
               than what is actually on screen and the footer actions sit
               under the browser chrome. The two are identical on desktop. */
            className="relative flex max-h-[92svh] w-full max-w-4xl flex-col overflow-hidden rounded-t-[28px] bg-white shadow-[0_40px_80px_-20px_rgba(28,26,23,0.5)] outline-none tablet:max-h-[90svh] tablet:rounded-card"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header. On phones it doubles as the grab area: dragging it
                down closes the sheet. */}
            <div
              {...handleProps}
              className="relative flex shrink-0 items-start justify-between gap-4 border-b border-[color:var(--border-soft)] bg-off-white px-mdl pb-md pt-xl max-tablet:touch-none tablet:px-8 tablet:py-5"
            >
              <span
                aria-hidden
                className="absolute left-1/2 top-smd h-[5px] w-[44px] -translate-x-1/2 rounded-pill bg-green/20 tablet:hidden"
              />
              <div>
                <span className="label-mono">Janoshik Analytical</span>
                <h2 className="mt-xs text-2xl tracking-tight text-black tablet:mt-2">
                  Certificate of Analysis
                </h2>
                <p className="mt-1 text-sm text-grey-500 tablet:text-[12px]">
                  <span className="hidden tablet:inline">Third-party independent lab report — </span>
                  {data.productName}
                </p>
              </div>
              <button
                onClick={onClose}
                aria-label="Close certificate"
                data-touch-target
                className="flex size-[36px] shrink-0 bg-white tablet:bg-transparent items-center justify-center rounded-pill border border-[color:var(--border-soft)] text-grey-700 transition-colors hover:border-grey-100 hover:text-black"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  aria-hidden
                >
                  <path
                    d="M1 1L13 13M13 1L1 13"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            {/* Scrollable body */}
            <div
              data-lenis-prevent
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-md py-md tablet:px-8 tablet:py-6"
            >
              {/* Certificate images */}
              {images.length > 0 && (
                <motion.div {...rise(1)} className="space-y-smd tablet:space-y-4">
                  {images.map((src, i) => (
                    <div
                      key={src + i}
                      className="relative w-full overflow-hidden rounded-smd border border-[color:var(--border-soft)] bg-off-white"
                    >
                      <Image
                        src={src}
                        alt={`Certificate of analysis page ${i + 1}`}
                        width={1200}
                        height={1600}
                        sizes="(max-width: 767px) 100vw, 900px"
                        className="h-auto w-full object-contain"
                      />
                    </div>
                  ))}
                </motion.div>
              )}
            </div>

            {/* Footer actions */}
            <div className="flex shrink-0 flex-col-reverse items-stretch gap-sm border-t border-[color:var(--border-soft)] bg-white px-mdl pb-[calc(16px+env(safe-area-inset-bottom))] pt-smd tablet:flex-row tablet:items-center tablet:justify-between tablet:gap-3 tablet:bg-off-white tablet:px-8 tablet:py-4">
              <p className="text-xs text-grey-500 max-tablet:text-center tablet:text-[11px]">
                Independently verified by Janoshik Analytical.
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                {data.verifyUrl && (
                  <a
                    href={data.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-touch-target
                    className="inline-flex items-center justify-center rounded-pill border border-green bg-green px-5 py-2.5 text-center text-base text-white transition-colors hover:bg-green hover:text-white tablet:border-grey-100 tablet:bg-transparent tablet:text-[12px] tablet:font-medium tablet:text-black tablet:hover:bg-green tablet:hover:text-white"
                  >
                    Verify on janoshik.com ↗
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
