type LogoProps = { subtitle?: string; size?: "md" | "lg" };

export function Logo({ subtitle, size = "md" }: LogoProps) {
  const badge = size === "lg" ? "h-10 w-10 rounded-xl" : "h-9 w-9 rounded-full";
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`${badge} flex items-center justify-center bg-primary-container text-on-primary shadow-md shadow-primary-container/20`}
      >
        <span className="material-symbols-outlined icon-filled text-[20px]" aria-hidden>
          bolt
        </span>
      </div>
      <div className="flex flex-col">
        <span className="flex items-center text-headline-sm font-bold tracking-tight leading-none">
          <span className="text-[#0F172A]">Pulsa</span>
          <span className="text-primary-container">Ku</span>
          <span className="ml-1 mt-1.5 h-2 w-2 rounded-full bg-secondary-container" aria-hidden />
        </span>
        {subtitle && (
          <span className="mt-space-xs text-label-sm uppercase tracking-wider text-outline">{subtitle}</span>
        )}
      </div>
    </div>
  );
}
