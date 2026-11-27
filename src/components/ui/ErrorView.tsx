"use client";

import Link from "next/link";
import { useEffect } from "react";

/**
 * Shared fallback for error.tsx boundaries (PRD section 9: every list has an
 * error state). Server errors only carry a digest in production, so the
 * message stays generic and the digest helps match the server log.
 */
export function ErrorView({ error, retry, homeHref }: { error: unknown; retry: () => void; homeHref: string }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : undefined;

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-space-sm px-margin py-space-xl text-center" role="alert">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-error-container text-error">
        <span className="material-symbols-outlined text-[30px]" aria-hidden>
          error
        </span>
      </span>
      <h1 className="text-headline-sm text-on-surface">Terjadi kesalahan</h1>
      <p className="text-body-md text-on-surface-variant">
        Halaman ini gagal dimuat. Coba muat ulang. Jika masih gagal, kembali ke beranda dan ulangi beberapa saat lagi.
      </p>
      {digest && <p className="tnum text-body-sm text-outline">Kode: {digest}</p>}
      <div className="mt-space-sm flex gap-space-sm">
        <button
          type="button"
          onClick={() => retry()}
          className="flex h-11 items-center gap-space-xs rounded-xl bg-primary-container px-space-lg text-label-lg text-on-primary hover:bg-primary"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden>
            refresh
          </span>
          Coba Lagi
        </button>
        <Link href={homeHref} className="flex h-11 items-center rounded-xl px-space-md text-label-lg text-on-surface hover:bg-surface-container-low">
          Ke Beranda
        </Link>
      </div>
    </div>
  );
}
