"use client";

export type NumberOption = { id: number; label: string; detail: string };

/** Radio chips for choosing one of the user's own numbers (FR-BUY-03). */
export function NumberChoices({
  options,
  value,
  onChange,
  name = "phoneNumberId",
}: {
  options: NumberOption[];
  value: number | null;
  onChange: (id: number) => void;
  name?: string;
}) {
  return (
    <div role="radiogroup" aria-label="Nomor tujuan" className="flex flex-wrap gap-space-xs">
      {options.map((option) => {
        const checked = option.id === value;
        return (
          <label
            key={option.id}
            className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-label-md transition-all has-focus-visible:ring-2 has-focus-visible:ring-primary-container ${
              checked
                ? "bg-primary-fixed font-semibold text-on-primary-fixed"
                : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={option.id}
              checked={checked}
              onChange={() => onChange(option.id)}
              className="sr-only"
            />
            <span className={`material-symbols-outlined text-[16px] ${checked ? "text-primary" : ""}`} aria-hidden>
              {checked ? "check_circle" : "sim_card"}
            </span>
            <span className="tnum">{option.label}</span>
          </label>
        );
      })}
    </div>
  );
}
