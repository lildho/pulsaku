"use client";

import { useEffect, useId, useRef } from "react";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  icon?: string;
  children: React.ReactNode;
};

// Native <dialog> gives focus trapping, Escape to close and a backdrop for free.
export function Modal({ open, onClose, title, icon, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => {
        // Clicking the backdrop (the dialog element itself) closes it.
        if (event.target === event.currentTarget) onClose();
      }}
      aria-labelledby={titleId}
      className="m-auto w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-xl bg-surface-container-lowest p-0 text-on-surface shadow-modal backdrop:bg-[rgba(15,23,42,0.45)]"
    >
      <div className="flex items-center justify-between bg-primary-container px-space-lg py-space-md text-on-primary">
        <h2 id={titleId} className="flex items-center gap-space-sm text-headline-sm">
          {icon && (
            <span className="material-symbols-outlined text-[22px]" aria-hidden>
              {icon}
            </span>
          )}
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup dialog"
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 transition-colors hover:bg-white/30"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden>
            close
          </span>
        </button>
      </div>
      <div className="p-space-lg">{open && children}</div>
    </dialog>
  );
}
