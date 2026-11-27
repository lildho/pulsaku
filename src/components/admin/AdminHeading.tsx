import Link from "next/link";

type Crumb = { label: string; href?: string };

/** "Admin > ..." breadcrumb, title and actions used on every admin page. */
export function AdminHeading({
  crumbs,
  title,
  description,
  actions,
}: {
  crumbs: Crumb[];
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-space-lg">
      <div className="flex flex-col">
        <nav aria-label="Breadcrumb" className="mb-space-xs flex items-center gap-space-xs text-label-md text-on-surface-variant">
          <Link href="/admin" className="hover:text-primary">
            Admin
          </Link>
          {crumbs.map((crumb, i) => (
            <span key={crumb.label} className="flex items-center gap-space-xs">
              <span className="material-symbols-outlined text-[14px] text-outline" aria-hidden>
                chevron_right
              </span>
              {crumb.href && i < crumbs.length - 1 ? (
                <Link href={crumb.href} className="hover:text-primary">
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
        <h1 className="text-display-lg font-bold tracking-tight text-on-surface">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-body-md text-on-surface-variant">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-space-sm">{actions}</div>}
    </div>
  );
}
