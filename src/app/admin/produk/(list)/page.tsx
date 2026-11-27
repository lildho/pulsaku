import type { Metadata } from "next";
import Link from "next/link";
import { ActiveToggle } from "@/components/admin/ActiveToggle";
import { AdminHeading } from "@/components/admin/AdminHeading";
import { ConfirmDelete } from "@/components/admin/ConfirmDelete";
import { Alert } from "@/components/ui/Alert";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import type { ProductType } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/auth";
import { formatQuota } from "@/lib/format";
import { formatRupiah } from "@/lib/money";
import { ADMIN_PRODUCTS_PER_PAGE, type AdminProductRow, getAdminProducts, getCategories } from "@/lib/queries/admin-catalog";
import { deleteProductAction, toggleProductAction } from "../actions";
import { CategoryManager } from "../CategoryManager";

export const metadata: Metadata = { title: "Kelola Produk | Admin PulsaKu" };

const TABS: { key: string; label: string; type?: ProductType; countKey: "all" | "pulsa" | "paket" }[] = [
  { key: "", label: "Semua", countKey: "all" },
  { key: "pulsa", label: "Pulsa", type: "PULSA", countKey: "pulsa" },
  { key: "paket", label: "Paket Data", type: "PAKET", countKey: "paket" },
];

const FLASH: Record<string, string> = {
  ditambahkan: "Produk baru berhasil ditambahkan.",
  diperbarui: "Perubahan produk berhasil disimpan.",
};

const one = (value: string | string[] | undefined) => (typeof value === "string" ? value : undefined);

function productsHref(query: { jenis?: string; q?: string; page?: number }) {
  const params = new URLSearchParams();
  if (query.jenis) params.set("jenis", query.jenis);
  if (query.q) params.set("q", query.q);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  const qs = params.toString();
  return qs ? `/admin/produk?${qs}` : "/admin/produk";
}

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/produk">) {
  await requireAdmin();
  const params = await searchParams;
  const tab = TABS.find((t) => t.key === one(params.jenis)) ?? TABS[0]!;
  const search = one(params.q)?.trim().slice(0, 50) ?? "";
  const requestedPage = Number(one(params.page));
  const flash = FLASH[one(params.pesan) ?? ""];

  const [{ products, total, page, pageCount, counts }, categories] = await Promise.all([
    getAdminProducts({
      type: tab.type,
      search,
      page: Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1,
    }),
    getCategories(),
  ]);
  const base = { jenis: tab.key || undefined, q: search || undefined };
  const firstShown = (page - 1) * ADMIN_PRODUCTS_PER_PAGE + 1;

  return (
    <div className="flex flex-col gap-space-lg p-margin">
      <AdminHeading
        crumbs={[{ label: "Produk" }]}
        title="Katalog & Manajemen Produk"
        description="Kelola produk pulsa dan paket data, harga jual, kategori, dan status ketersediaan di katalog pelanggan."
        actions={
          <>
            <CategoryManager categories={categories} />
            <Link
              href="/admin/produk/baru"
              className="flex items-center gap-space-xs rounded-xl bg-primary-container px-space-lg py-space-sm text-label-lg text-on-primary shadow-card-hover transition-colors hover:bg-primary"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden>
                add_circle
              </span>
              Tambah Produk
            </Link>
          </>
        }
      />

      {flash && <Alert tone="success">{flash}</Alert>}

      <section className="card overflow-hidden" aria-label="Daftar produk">
        <div className="flex items-center justify-between gap-space-md border-b border-surface-container p-space-md">
          <nav aria-label="Jenis produk" className="flex rounded-xl bg-surface-container-low p-1">
            {TABS.map((t) => {
              const active = t.key === tab.key;
              return (
                <Link
                  key={t.label}
                  href={productsHref({ jenis: t.key || undefined, q: base.q })}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-space-xs rounded-lg px-space-md py-1.5 text-label-lg transition-colors ${
                    active ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {t.label}
                  <span className="tnum rounded-full bg-surface-container px-1.5 text-label-sm">{counts[t.countKey]}</span>
                </Link>
              );
            })}
          </nav>
          <form action="/admin/produk" role="search" className="flex w-96 items-center gap-space-xs rounded-xl bg-surface-container-low px-space-sm">
            {tab.key && <input type="hidden" name="jenis" value={tab.key} />}
            <span className="material-symbols-outlined text-[20px] text-on-surface-variant" aria-hidden>
              search
            </span>
            <label htmlFor="cari-produk" className="sr-only">
              Cari nama produk
            </label>
            <input
              id="cari-produk"
              name="q"
              type="search"
              defaultValue={search}
              maxLength={50}
              placeholder="Cari nama produk..."
              className="h-10 flex-1 bg-transparent text-body-md text-on-surface placeholder:text-outline focus:outline-none"
            />
            <button type="submit" className="rounded-lg px-space-sm py-1 text-label-md font-semibold text-primary hover:bg-surface-container">
              Cari
            </button>
          </form>
        </div>

        {products.length === 0 ? (
          <div className="p-space-lg">
            <EmptyState
              icon="inventory_2"
              title="Produk tidak ditemukan"
              description={search ? `Tidak ada produk yang cocok dengan "${search}".` : "Belum ada produk pada jenis ini."}
              action={
                <Link href="/admin/produk/baru" className="text-label-lg text-primary-container hover:underline">
                  Tambah produk
                </Link>
              }
            />
          </div>
        ) : (
          <>
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-surface-container-low text-label-md uppercase tracking-wider text-on-surface-variant">
                  <th scope="col" className="px-space-md py-3 font-semibold">Nama Produk</th>
                  <th scope="col" className="px-space-md py-3 font-semibold">Jenis</th>
                  <th scope="col" className="px-space-md py-3 font-semibold">Kategori</th>
                  <th scope="col" className="px-space-md py-3 font-semibold">Nominal / Kuota</th>
                  <th scope="col" className="px-space-md py-3 font-semibold">Masa Berlaku</th>
                  <th scope="col" className="px-space-md py-3 text-right font-semibold">Harga Jual</th>
                  <th scope="col" className="px-space-md py-3 font-semibold">Status</th>
                  <th scope="col" className="px-space-md py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-low text-body-md text-on-surface">
                {products.map((p) => (
                  <ProductRow key={p.id} product={p} />
                ))}
              </tbody>
            </table>
            <div className="flex items-center justify-between gap-space-sm border-t border-surface-container px-space-md py-space-sm">
              <p className="text-body-sm text-on-surface-variant">
                Menampilkan{" "}
                <span className="tnum font-semibold text-on-surface">
                  {firstShown} - {firstShown + products.length - 1}
                </span>{" "}
                dari <span className="tnum font-semibold text-on-surface">{total}</span> produk
              </p>
              <Pagination page={page} pageCount={pageCount} hrefFor={(n) => productsHref({ ...base, page: n })} />
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function ProductRow({ product: p }: { product: AdminProductRow }) {
  const isPulsa = p.type === "PULSA";
  return (
    <tr className={`transition-colors hover:bg-surface-container-low/50 ${p.isActive ? "" : "text-on-surface-variant"}`}>
      <td className="px-space-md py-space-md">
        <div className="flex items-center gap-space-sm">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-container text-primary-container">
            <span className="material-symbols-outlined text-[20px]" aria-hidden>
              {isPulsa ? "bolt" : "wifi"}
            </span>
          </span>
          <div>
            <p className="font-semibold">{p.name}</p>
            <p className="text-body-sm text-on-surface-variant">{p._count.transactions} transaksi</p>
          </div>
        </div>
      </td>
      <td className="px-space-md py-space-md">
        <span
          className={`rounded-full px-2.5 py-1 text-label-sm font-semibold ${
            isPulsa ? "bg-secondary-fixed text-on-secondary-fixed-variant" : "bg-primary-fixed text-on-primary-fixed-variant"
          }`}
        >
          {isPulsa ? "Pulsa" : "Paket Data"}
        </span>
      </td>
      <td className="px-space-md py-space-md">{p.category.name}</td>
      <td className="tnum px-space-md py-space-md">{isPulsa ? formatRupiah(p.nominal ?? 0) : formatQuota(p.quotaMb ?? 0)}</td>
      <td className="px-space-md py-space-md">
        <span className="flex items-center gap-1">
          <span className="material-symbols-outlined text-[16px] text-on-surface-variant" aria-hidden>
            schedule
          </span>
          {p.validityDays} Hari
        </span>
      </td>
      <td className="tnum px-space-md py-space-md text-right font-bold text-primary-container">{formatRupiah(p.price)}</td>
      <td className="px-space-md py-space-md">
        <ActiveToggle id={p.id} isActive={p.isActive} action={toggleProductAction} label={p.name} />
      </td>
      <td className="px-space-md py-space-md">
        <div className="flex items-center justify-end gap-1">
          <Link
            href={`/admin/produk/${p.id}/edit`}
            aria-label={`Edit ${p.name}`}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden>
              edit
            </span>
          </Link>
          <ConfirmDelete id={p.id} itemName={p.name} title="Hapus Produk" action={deleteProductAction} />
        </div>
      </td>
    </tr>
  );
}
