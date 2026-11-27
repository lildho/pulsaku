"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Option = { id: number; label: string; href: string };

// FR-DASH-01: the selection lives in the query string (?nomor=<id>); each
// option carries its own href so the page can keep its other query params.
export function NumberSwitcher({ options, selectedId }: { options: Option[]; selectedId: number }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.id === selectedId) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !ref.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  if (!selected) return null;

  return (
    <div className="relative inline-block w-full text-left sm:w-auto" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Nomor terpilih ${selected.label}. Ganti nomor`}
        className="flex w-full items-center justify-between gap-space-md rounded-xl bg-surface-container-lowest/80 px-space-md py-space-sm shadow-sm backdrop-blur-md transition-all hover:bg-surface-container-low sm:w-auto"
      >
        <span className="flex items-center gap-space-sm text-left">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-container-low text-primary-container">
            <span className="material-symbols-outlined text-[20px]" aria-hidden>
              sim_card
            </span>
          </span>
          <span className="flex flex-col">
            <span className="tnum text-label-lg font-semibold text-on-surface">{selected.label}</span>
            <span className="text-body-sm text-on-surface-variant">
              {options.length > 1 ? `${options.length} nomor tersimpan` : "Prabayar"}
            </span>
          </span>
        </span>
        <span
          className={`material-symbols-outlined text-[20px] text-on-surface-variant transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          aria-hidden
        >
          expand_more
        </span>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Daftar nomor saya"
          className="absolute right-0 z-30 mt-2 w-72 rounded-xl bg-surface-container-lowest py-space-xs shadow-modal"
        >
          <p className="px-space-md py-space-xs text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">
            Daftar Nomor Saya
          </p>
          {options.map((option) => {
            const active = option.id === selected.id;
            return (
              <Link
                key={option.id}
                href={option.href}
                role="option"
                aria-selected={active}
                onClick={() => setOpen(false)}
                className="flex w-full items-center justify-between px-space-md py-space-sm transition-colors hover:bg-surface-container-low"
              >
                <span className="tnum text-body-md font-semibold text-on-surface">{option.label}</span>
                {active ? (
                  <span className="material-symbols-outlined icon-filled text-[18px] text-primary" aria-hidden>
                    check_circle
                  </span>
                ) : (
                  <span className="text-label-sm text-primary-container">Pilih</span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
