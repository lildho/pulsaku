"use client";

/** FR-HIS-01: "Cetak" uses the browser print dialog with the print stylesheet. */
export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="flex h-12 items-center justify-center gap-space-xs rounded-xl bg-surface-container-lowest text-label-lg text-on-surface shadow-sm transition-colors hover:bg-surface-container-low"
    >
      <span className="material-symbols-outlined text-[20px]" aria-hidden>
        print
      </span>
      Cetak Invoice
    </button>
  );
}
