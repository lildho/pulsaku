import Link from "next/link";

/** Server-side pagination links (PRD section 9): every page is a URL. */
export function Pagination({
  page,
  pageCount,
  hrefFor,
}: {
  page: number;
  pageCount: number;
  hrefFor: (page: number) => string;
}) {
  if (pageCount <= 1) return null;
  return (
    <nav aria-label="Halaman" className="flex flex-wrap items-center gap-space-xs">
      <StepLink href={hrefFor(page - 1)} disabled={page <= 1} label="Sebelumnya" icon="chevron_left" />
      {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
        <Link
          key={n}
          href={hrefFor(n)}
          aria-current={n === page ? "page" : undefined}
          className={`tnum flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-label-md shadow-sm ${
            n === page
              ? "bg-primary-container text-on-primary"
              : "bg-surface-container-lowest text-on-surface hover:bg-surface-container-low"
          }`}
        >
          {n}
        </Link>
      ))}
      <StepLink href={hrefFor(page + 1)} disabled={page >= pageCount} label="Berikutnya" icon="chevron_right" />
    </nav>
  );
}

function StepLink({ href, disabled, label, icon }: { href: string; disabled: boolean; label: string; icon: string }) {
  const className = "flex h-9 items-center gap-1 rounded-lg bg-surface-container-lowest px-space-sm text-label-md shadow-sm";
  const arrow = (
    <span className="material-symbols-outlined text-[18px]" aria-hidden>
      {icon}
    </span>
  );
  const content = icon === "chevron_left" ? <>{arrow}{label}</> : <>{label}{arrow}</>;
  if (disabled) {
    return (
      <span className={`${className} cursor-not-allowed text-outline`} aria-disabled>
        {content}
      </span>
    );
  }
  return (
    <Link href={href} className={`${className} text-on-surface hover:bg-surface-container-low`}>
      {content}
    </Link>
  );
}
