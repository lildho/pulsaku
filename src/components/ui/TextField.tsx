"use client";

import { useState, type InputHTMLAttributes } from "react";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  icon?: string;
  error?: string;
};

const inputBase =
  "w-full h-12 pl-11 bg-surface-container-low text-on-surface placeholder:text-outline rounded-lg text-body-md outline-none transition-all duration-200 border focus:bg-surface-container-lowest focus:border-primary focus:shadow-md focus:shadow-primary-container/10";

function FieldShell({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-label-lg text-on-surface" htmlFor={id}>
        {label}
      </label>
      <div className="relative flex items-center">{children}</div>
      {error && (
        <p id={`${id}-error`} className="flex items-center gap-1 text-body-sm text-error">
          <span className="material-symbols-outlined text-[16px]" aria-hidden>
            error
          </span>
          {error}
        </p>
      )}
    </div>
  );
}

function LeadingIcon({ icon }: { icon: string }) {
  return (
    <span
      className="material-symbols-outlined pointer-events-none absolute left-3.5 text-[20px] text-outline"
      aria-hidden
    >
      {icon}
    </span>
  );
}

export function TextField({ label, name, icon = "edit", error, id, ...props }: TextFieldProps) {
  const inputId = id ?? name;
  return (
    <FieldShell id={inputId} label={label} error={error}>
      <LeadingIcon icon={icon} />
      <input
        id={inputId}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${inputId}-error` : undefined}
        className={`${inputBase} pr-4 ${error ? "border-error" : "border-transparent"}`}
        {...props}
      />
    </FieldShell>
  );
}

export function PasswordField({ label, name, icon = "lock", error, id, ...props }: TextFieldProps) {
  const [visible, setVisible] = useState(false);
  const inputId = id ?? name;
  return (
    <FieldShell id={inputId} label={label} error={error}>
      <LeadingIcon icon={icon} />
      <input
        id={inputId}
        name={name}
        type={visible ? "text" : "password"}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${inputId}-error` : undefined}
        className={`${inputBase} pr-11 ${error ? "border-error" : "border-transparent"}`}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
        className="absolute right-3.5 flex items-center text-outline transition-colors hover:text-on-surface"
      >
        <span className="material-symbols-outlined text-[20px]" aria-hidden>
          {visible ? "visibility_off" : "visibility"}
        </span>
      </button>
    </FieldShell>
  );
}
