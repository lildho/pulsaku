import Link from "next/link";

type Crumb = { label: string; href?: string };

/** Breadcrumb, title and subtitle used at the top of the customer purchase pages. */
export function PageHeading({
  crumbs,
  title,
  description,
  aside,
}: {
  crumbs: Crumb[];
  title?: string;
  description?: string;
  aside?: React.ReactNode;
}) {
  return (
    <div className="mb-space-lg flex flex-col gap-space-sm print:hidden">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-space-xs text-label-md text-on-surface-variant">
        <Link href="/dashboard" className="flex items-center gap-1 transition-colors hover:text-primary">
          <span className="material-symbols-outlined text-[16px]" aria-hidden>
            home
          </span>
          Beranda
        </Link>
        {crumbs.map((crumb) => (
          <span key={crumb.label} className="flex items-center gap-space-xs">
            <span className="text-outline-variant" aria-hidden>
              /
            </span>
            {crumb.href ? (
              <Link href={crumb.href} className="transition-colors hover:text-primary">
                {crumb.label}
              </Link>
            ) : (
              <span className="font-semibold text-primary" aria-current="page">
                {crumb.label}
              </span>
            )}
          </span>
        ))}
      </nav>
      {title && (
        <div className="flex flex-col justify-between gap-space-md lg:flex-row lg:items-end">
          <div>
            <h1 className="text-headline-lg font-bold tracking-tight text-on-surface">{title}</h1>
            {description && <p className="mt-1 text-body-md text-on-surface-variant">{description}</p>}
          </div>
          {aside}
        </div>
      )}
    </div>
  );
}
