"use client";

import { useFormStatus } from "react-dom";

/**
 * Switch that submits a Server Action form with the next value (works
 * without JavaScript too: it is a plain submit button).
 */
export function ActiveToggle({
  id,
  isActive,
  action,
  label,
}: {
  id: number;
  isActive: boolean;
  action: (formData: FormData) => Promise<void>;
  label: string;
}) {
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="isActive" value={String(!isActive)} />
      <ToggleButton isActive={isActive} label={label} />
    </form>
  );
}

function ToggleButton({ isActive, label }: { isActive: boolean; label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      role="switch"
      aria-checked={isActive}
      aria-label={`${isActive ? "Nonaktifkan" : "Aktifkan"} ${label}`}
      disabled={pending}
      className="group flex items-center gap-space-xs disabled:opacity-60"
    >
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
          isActive ? "bg-tertiary-container" : "bg-surface-container-highest"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${isActive ? "translate-x-5" : "translate-x-0.5"}`}
        />
      </span>
      <span className={`text-label-md ${isActive ? "text-tertiary-container" : "text-outline"}`}>
        {isActive ? "Aktif" : "Nonaktif"}
      </span>
    </button>
  );
}
