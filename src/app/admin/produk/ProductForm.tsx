"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { type AdminFormState, saveProductAction } from "./actions";

export type ProductFormValues = {
  id?: number;
  type: "PULSA" | "PAKET" | "";
  categoryId: string;
  name: string;
  nominal: string;
  quota: string;
  quotaUnit: "MB" | "GB";
  validityDays: string;
  price: string;
  isActive: boolean;
};

type Category = { id: number; name: string };

const fieldClass = (error?: string) =>
  `h-12 w-full rounded-lg border bg-surface-container-low px-space-md text-body-md text-on-surface outline-none transition-all focus:bg-surface-container-lowest focus:border-primary focus:shadow-md focus:shadow-primary-container/10 ${
    error ? "border-error" : "border-transparent"
  }`;

/**
 * FR-PRD-02: one form for add and edit. Fields for the other product type
 * are not rendered, so they are never submitted; the server drops them too.
 */
export function ProductForm({ initial, categories }: { initial: ProductFormValues; categories: Category[] }) {
  const [state, formAction, pending] = useActionState<AdminFormState, FormData>(saveProductAction, {});
  const editing = initial.id !== undefined;
  const [type, setType] = useState(initial.type);
  const v = state.values;
  const e = state.errors ?? {};
  const value = (key: keyof ProductFormValues) => v?.[key] ?? String(initial[key] ?? "");

  return (
    <form action={formAction} noValidate className="card flex flex-col gap-space-lg p-space-lg">
      {editing && <input type="hidden" name="id" value={initial.id} />}
      {state.message && <Alert tone="error">{state.message}</Alert>}

      <fieldset>
        <legend className="mb-space-sm text-label-lg text-on-surface">
          Jenis Produk <span className="text-error">*</span>
        </legend>
        <div className="grid grid-cols-2 gap-space-md">
          {(
            [
              { value: "PAKET", title: "Paket Data Internet", text: "Kuota internet dengan masa berlaku", icon: "wifi" },
              { value: "PULSA", title: "Pulsa Reguler", text: "Nominal pulsa dan tambahan masa aktif", icon: "smartphone" },
            ] as const
          ).map((option) => {
            const checked = type === option.value;
            return (
              <label
                key={option.value}
                className={`flex items-center gap-space-md p-space-md transition-all has-focus-visible:ring-2 has-focus-visible:ring-primary-container ${
                  checked ? "option-tile option-tile-selected" : "option-tile"
                } ${editing ? (checked ? "" : "cursor-not-allowed opacity-50") : "cursor-pointer"}`}
              >
                <input
                  type="radio"
                  name="type"
                  value={option.value}
                  checked={checked}
                  disabled={editing}
                  onChange={() => setType(option.value)}
                  className="sr-only"
                />
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    checked ? "bg-primary-container text-on-primary" : "bg-surface-container text-primary-container"
                  }`}
                >
                  <span className="material-symbols-outlined text-[22px]" aria-hidden>
                    {option.icon}
                  </span>
                </span>
                <span className="flex-1">
                  <span className="block text-body-lg font-semibold text-on-surface">{option.title}</span>
                  <span className="block text-body-sm text-on-surface-variant">{option.text}</span>
                </span>
                {checked && (
                  <span className="material-symbols-outlined icon-filled text-[22px] text-primary-container" aria-hidden>
                    check_circle
                  </span>
                )}
              </label>
            );
          })}
        </div>
        {editing && <p className="mt-space-xs text-body-sm text-on-surface-variant">Jenis produk tidak dapat diubah saat mengedit.</p>}
        <FieldError message={e.type} />
      </fieldset>

      {type === "" ? (
        <p className="rounded-lg bg-surface-container-low p-space-md text-body-md text-on-surface-variant">
          Pilih jenis produk untuk melanjutkan.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-space-md">
            <Field id="categoryId" label="Kategori" error={e.categoryId}>
              <select id="categoryId" name="categoryId" defaultValue={value("categoryId")} className={fieldClass(e.categoryId)}>
                <option value="">Pilih kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="name" label="Nama Produk" error={e.name} hint="Nama yang tampil di katalog pelanggan">
              <input
                id="name"
                name="name"
                defaultValue={value("name")}
                maxLength={100}
                placeholder={type === "PULSA" ? "Contoh: Pulsa 15.000" : "Contoh: Internet Mingguan 7 GB"}
                className={fieldClass(e.name)}
              />
            </Field>
          </div>

          {type === "PULSA" ? (
            <Field id="nominal" label="Nominal Pulsa" error={e.nominal} hint="Jumlah pulsa yang masuk ke nomor pelanggan">
              <Affix prefix="Rp">
                <input id="nominal" name="nominal" type="number" min={1} step={1} defaultValue={value("nominal")} className={`${fieldClass(e.nominal)} pl-11`} />
              </Affix>
            </Field>
          ) : (
            <Field id="quota" label="Kuota" error={e.quota ?? e.quotaUnit}>
              <div className="flex gap-space-xs">
                <input id="quota" name="quota" type="number" min={1} step={1} defaultValue={value("quota")} className={fieldClass(e.quota)} />
                <label htmlFor="quotaUnit" className="sr-only">
                  Satuan kuota
                </label>
                <select id="quotaUnit" name="quotaUnit" defaultValue={value("quotaUnit")} className={`${fieldClass(e.quotaUnit)} w-28`}>
                  <option value="GB">GB</option>
                  <option value="MB">MB</option>
                </select>
              </div>
            </Field>
          )}

          <div className="grid grid-cols-2 gap-space-md">
            <Field
              id="validityDays"
              label="Masa Berlaku"
              error={e.validityDays}
              hint={type === "PULSA" ? "Tambahan masa aktif kartu" : "Dihitung sejak paket aktif"}
            >
              <Affix suffix="Hari">
                <input
                  id="validityDays"
                  name="validityDays"
                  type="number"
                  min={1}
                  step={1}
                  defaultValue={value("validityDays")}
                  className={`${fieldClass(e.validityDays)} pr-16`}
                />
              </Affix>
            </Field>
            <Field id="price" label="Harga Jual" error={e.price} hint="Harga yang dibayar pelanggan">
              <Affix prefix="Rp">
                <input id="price" name="price" type="number" min={1} step={1} defaultValue={value("price")} className={`${fieldClass(e.price)} pl-11`} />
              </Affix>
            </Field>
          </div>

          <label className="flex cursor-pointer items-center gap-space-md rounded-xl bg-surface-container-low p-space-md">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-tertiary-container text-on-primary">
              <span className="material-symbols-outlined text-[22px]" aria-hidden>
                visibility
              </span>
            </span>
            <span className="flex-1">
              <span className="block text-body-lg font-semibold text-on-surface">Status Produk Aktif</span>
              <span className="block text-body-sm text-on-surface-variant">Produk aktif tampil dan dapat dibeli di katalog pelanggan</span>
            </span>
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={v ? v.isActive === "on" : initial.isActive}
              className="h-6 w-6 accent-primary-container"
            />
          </label>
        </>
      )}

      <div className="flex items-center gap-space-sm border-t border-surface-container pt-space-md">
        <button
          type="submit"
          disabled={pending || type === ""}
          className="flex h-12 items-center gap-space-xs rounded-xl bg-primary px-space-lg text-label-lg text-on-primary shadow-md transition-colors hover:bg-on-primary-fixed-variant disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden>
            save
          </span>
          {pending ? "Menyimpan..." : "Simpan Produk"}
        </button>
        <Link href="/admin/produk" className="flex h-12 items-center gap-space-xs rounded-xl px-space-md text-label-lg text-on-surface hover:bg-surface-container-low">
          <span className="material-symbols-outlined text-[20px]" aria-hidden>
            arrow_back
          </span>
          Batal
        </Link>
      </div>
    </form>
  );
}

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-label-lg text-on-surface">
        {label} <span className="text-error">*</span>
      </label>
      {children}
      {error ? <FieldError message={error} /> : hint && <p className="text-body-sm text-on-surface-variant">{hint}</p>}
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="flex items-center gap-1 text-body-sm text-error">
      <span className="material-symbols-outlined text-[16px]" aria-hidden>
        error
      </span>
      {message}
    </p>
  );
}

function Affix({ prefix, suffix, children }: { prefix?: string; suffix?: string; children: React.ReactNode }) {
  return (
    <div className="relative flex items-center">
      {prefix && <span className="pointer-events-none absolute left-space-md text-body-md text-on-surface-variant">{prefix}</span>}
      {children}
      {suffix && <span className="pointer-events-none absolute right-space-md text-body-md text-on-surface-variant">{suffix}</span>}
    </div>
  );
}
