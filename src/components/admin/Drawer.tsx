import Link from "next/link";

/**
 * Right-side detail panel (FR-TRX-03) rendered by the server from a
 * `?detail=` query param, so it works without JavaScript. Closing is a link
 * back to the list URL without that param.
 */
export function Drawer({ title, closeHref, children }: { title: string; closeHref: string; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-[60] flex justify-end" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
      <Link href={closeHref} scroll={false} aria-label="Tutup panel" className="absolute inset-0 bg-[rgba(15,23,42,0.45)]" />
      <aside className="relative flex h-full w-[440px] flex-col overflow-y-auto bg-surface-container-lowest shadow-modal">
        <div className="sticky top-0 z-10 flex items-center justify-between bg-primary-container px-space-lg py-space-md text-on-primary">
          <h2 id="drawer-title" className="text-headline-sm">
            {title}
          </h2>
          <Link
            href={closeHref}
            scroll={false}
            aria-label="Tutup panel"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 transition-colors hover:bg-white/30"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden>
              close
            </span>
          </Link>
        </div>
        <div className="flex flex-col gap-space-md p-space-lg">{children}</div>
      </aside>
    </div>
  );
}

export function DetailRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-space-md py-space-sm">
      <dt className="text-body-md text-on-surface-variant">{label}</dt>
      <dd className="text-right text-body-md text-on-surface">{children}</dd>
    </div>
  );
}
