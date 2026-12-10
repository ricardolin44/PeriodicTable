'use client';

import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react';

interface DetailsDialogProps {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  /** When this changes (a new element), the dialog scrolls back to the top. */
  contentKey: number;
  children: (handle: ReactNode) => ReactNode;
}

const DISMISS_DISTANCE = 96;

/**
 * A modal that slides in from the right on tablets and up from the bottom on
 * phones. It is a native <dialog>, so focus stays inside, Esc closes it, and
 * the page behind is inert.
 */
export function DetailsDialog({
  open,
  onClose,
  labelledBy,
  contentKey,
  children,
}: DetailsDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ startY: number; dy: number } | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      dialog.scrollTop = 0;
      dialog.querySelector<HTMLElement>('[aria-label="Close details"]')?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    ref.current?.scrollTo({ top: 0 });
  }, [contentKey]);

  // Keep the page behind from scrolling while the dialog is open.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = previous;
    };
  }, [open]);

  /* Drag the handle down to dismiss the bottom sheet. */
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    drag.current = { startY: event.clientY, dy: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || !ref.current) return;
    drag.current.dy = Math.max(0, event.clientY - drag.current.startY);
    ref.current.style.transform = `translateY(${drag.current.dy}px)`;
  };
  const onPointerUp = () => {
    if (!drag.current || !ref.current) return;
    const dismiss = drag.current.dy > DISMISS_DISTANCE;
    drag.current = null;
    ref.current.style.transform = '';
    if (dismiss) onClose();
  };

  const handle = (
    <div
      aria-hidden="true"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className="-mt-1 mb-2 flex touch-none justify-center py-1 md:hidden"
    >
      <span className="h-1.5 w-10 rounded-full bg-fg/20" />
    </div>
  );

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onClose={onClose}
      onClick={event => {
        // A click on the backdrop lands on the dialog element itself.
        if (event.target === ref.current) onClose();
      }}
      className={[
        'm-0 max-h-none max-w-none overflow-y-auto overscroll-contain border-line bg-surface p-0 text-fg shadow-2xl',
        'backdrop:bg-black/50 backdrop:backdrop-blur-[2px]',
        // Phones: bottom sheet.
        'inset-x-0 bottom-0 top-auto h-[min(88dvh,48rem)] w-full rounded-t-3xl border-t',
        'animate-sheet-up',
        // Tablets: drawer from the right.
        'md:inset-y-0 md:left-auto md:right-0 md:h-dvh md:w-[min(28rem,92vw)] md:rounded-none md:rounded-l-2xl md:border-l md:border-t-0',
        'md:animate-drawer-in',
      ].join(' ')}
    >
      {open && children(handle)}
    </dialog>
  );
}
