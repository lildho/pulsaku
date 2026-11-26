type EmptyStateProps = {
  icon: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
};

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-space-sm rounded-xl border border-dashed border-outline-variant bg-surface-container-low/50 px-space-lg py-space-xl text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-container text-primary-container">
        <span className="material-symbols-outlined text-[26px]" aria-hidden>
          {icon}
        </span>
      </span>
      <p className="text-label-lg text-on-surface">{title}</p>
      {description && <p className="max-w-sm text-body-sm text-on-surface-variant">{description}</p>}
      {action && <div className="mt-space-xs">{action}</div>}
    </div>
  );
}
