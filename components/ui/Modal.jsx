'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import IconButton from './IconButton';

const WIDTHS = { sm: 'md:max-w-[400px]', md: 'md:max-w-[560px]', lg: 'md:max-w-[720px]' };

export default function Modal({
  open,
  onClose,
  title,
  size = 'md',
  children,
  footer,
  dismissOnBackdrop = true,
  labelledBy,
}) {
  const panelRef = useRef(null);
  const titleId = labelledBy || 'modal-title';
  const openRef = useRef(open);

  useEffect(() => {
    if (!open) return;
    openRef.current = true;

    // Body scroll lock
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus first focusable
    const t = setTimeout(() => {
      const focusable = panelRef.current?.querySelector(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      focusable?.focus();
    }, 50);

    // Esc
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose?.();
      }
      if (e.key === 'Tab') {
        // focus trap
        const focusables = panelRef.current?.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables || focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKey);

    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      openRef.current = false;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-backdrop flex items-end md:items-center md:justify-center"
      aria-hidden={!open}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-bg-overlay"
        onClick={() => dismissOnBackdrop && onClose?.()}
      />

      {/* Panel: bottom sheet on mobile, centered modal on desktop */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={`
          relative z-modal bg-bg-elevated border border-border-strong shadow-modal
          w-full md:w-auto md:mx-4
          max-h-[92dvh] md:max-h-[calc(100dvh-64px)]
          rounded-t-lg md:rounded-lg
          flex flex-col
          animate-[slideUp_260ms_cubic-bezier(0,0,0.2,1)]
          md:animate-[fadeIn_260ms_cubic-bezier(0,0,0.2,1)]
          ${WIDTHS[size]}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 md:px-6 py-4 md:py-5 border-b border-border-subtle shrink-0">
          {title && (
            <h2 id={titleId} className="text-h2 text-text-primary">
              {title}
            </h2>
          )}
          <IconButton
            icon={X}
            label="Close dialog"
            size="sm"
            onClick={onClose}
            className="ml-auto"
          />
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 md:px-6 py-5 md:py-6">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="border-t border-border-subtle px-5 md:px-6 py-4 flex flex-col-reverse md:flex-row md:justify-end gap-2 md:gap-3 shrink-0">
            {footer}
          </div>
        )}
      </div>

      <style jsx global>{`
        @keyframes slideUp {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}