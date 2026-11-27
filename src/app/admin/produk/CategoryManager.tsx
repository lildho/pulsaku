"use client";

import { useActionState, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Modal } from "@/components/ui/Modal";
import type { CategoryRow } from "@/lib/queries/admin-catalog";
import { type AdminFormState, deleteCategoryAction, saveCategoryAction } from "./actions";

/** FR-PRD-04: add, rename and delete (only when empty) categories in a dialog. */
export function CategoryManager({ categories }: { categories: CategoryRow[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-space-xs rounded-xl bg-surface-container-lowest px-space-lg py-space-sm text-label-lg text-on-surface shadow-card transition-colors hover:bg-surface-container-low"
      >
        <span className="material-symbols-outlined text-[20px]" aria-hidden>
          category
        </span>
        Kelola Kategori
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Kelola Kategori" icon="category">
        <div className="flex flex-col gap-space-md">
          <ul className="flex max-h-80 flex-col divide-y divide-surface-container overflow-y-auto">
            {categories.map((c) => (
              <CategoryItem key={c.id} category={c} />
            ))}
          </ul>
          <div className="border-t border-surface-container pt-space-md">
            <p className="mb-space-xs text-label-md text-on-surface-variant">Tambah kategori baru</p>
            <CategoryForm />
          </div>
        </div>
      </Modal>
    </>
  );
}

function CategoryItem({ category }: { category: CategoryRow }) {
  const [editing, setEditing] = useState(false);
  const [deleteState, deleteAction, deleting] = useActionState<AdminFormState, FormData>(deleteCategoryAction, {});

  if (editing) {
    return (
      <li className="py-space-sm">
        <CategoryForm category={category} onDone={() => setEditing(false)} />
      </li>
    );
  }

  return (
    <li className="py-space-sm">
      <div className="flex items-center justify-between gap-space-sm">
        <div>
          <p className="text-body-md font-semibold text-on-surface">{category.name}</p>
          <p className="text-body-sm text-on-surface-variant">{category.productCount} produk</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setEditing(true)}
            aria-label={`Ubah nama ${category.name}`}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container hover:text-primary"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden>
              edit
            </span>
          </button>
          <form action={deleteAction}>
            <input type="hidden" name="id" value={category.id} />
            <button
              type="submit"
              disabled={deleting}
              aria-label={`Hapus ${category.name}`}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-on-surface-variant hover:bg-error-container hover:text-error disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden>
                delete
              </span>
            </button>
          </form>
        </div>
      </div>
      {deleteState.message && !deleteState.ok && (
        <div className="mt-space-xs">
          <Alert tone="error">{deleteState.message}</Alert>
        </div>
      )}
    </li>
  );
}

function CategoryForm({ category, onDone }: { category?: CategoryRow; onDone?: () => void }) {
  const [state, formAction, pending] = useActionState<AdminFormState, FormData>(async (prev, formData) => {
    const result = await saveCategoryAction(prev, formData);
    if (result.ok) onDone?.();
    return result;
  }, {});
  const inputId = category ? `kategori-${category.id}` : "kategori-baru";

  return (
    <form action={formAction} className="flex flex-col gap-space-xs">
      {category && <input type="hidden" name="id" value={category.id} />}
      <div className="flex items-center gap-space-xs">
        <label htmlFor={inputId} className="sr-only">
          Nama kategori
        </label>
        <input
          id={inputId}
          name="name"
          defaultValue={state.ok ? "" : (state.values?.name ?? category?.name ?? "")}
          maxLength={50}
          placeholder="Nama kategori"
          aria-invalid={state.errors?.name ? true : undefined}
          className={`h-10 flex-1 rounded-lg border bg-surface-container-low px-space-sm text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary-container ${
            state.errors?.name ? "border-error" : "border-transparent"
          }`}
        />
        <button
          type="submit"
          disabled={pending}
          className="h-10 rounded-lg bg-primary-container px-space-md text-label-md text-on-primary hover:bg-primary disabled:opacity-60"
        >
          {category ? "Simpan" : "Tambah"}
        </button>
        {onDone && (
          <button type="button" onClick={onDone} className="h-10 rounded-lg px-space-sm text-label-md text-on-surface-variant hover:bg-surface-container-low">
            Batal
          </button>
        )}
      </div>
      {state.errors?.name && <p className="text-body-sm text-error">{state.errors.name}</p>}
      {state.ok && !category && <p className="text-body-sm text-tertiary">{state.message}</p>}
    </form>
  );
}
