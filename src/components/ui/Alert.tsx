type AlertProps = { tone: "error" | "success" | "info"; children: React.ReactNode };

const tones = {
  error: { box: "bg-error-container text-on-error-container", icon: "error" },
  success: { box: "bg-tertiary-fixed/40 text-on-tertiary-fixed-variant", icon: "check_circle" },
  info: { box: "bg-surface-container text-on-surface", icon: "info" },
};

export function Alert({ tone, children }: AlertProps) {
  const t = tones[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start gap-space-sm rounded-lg px-space-md py-space-sm text-body-md ${t.box}`}
    >
      <span className="material-symbols-outlined icon-filled mt-px text-[20px]" aria-hidden>
        {t.icon}
      </span>
      <span>{children}</span>
    </div>
  );
}
