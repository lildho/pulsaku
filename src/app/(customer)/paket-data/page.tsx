import type { Metadata } from "next";
import Link from "next/link";
import { NumberSwitcher } from "@/components/customer/NumberSwitcher";
import { PageHeading } from "@/components/customer/PageHeading";
import { EmptyState } from "@/components/ui/EmptyState";
import { requireCustomer } from "@/lib/auth";
import { formatQuota } from "@/lib/format";
import { formatRupiah } from "@/lib/money";
import { formatPhone } from "@/lib/phone";
import {
  getBestSellerPackageIds,
  getPackageCategories,
  getPackagePage,
  PACKAGES_PER_PAGE,
} from "@/lib/queries/catalog";
import { getCustomerNumbers, pickNumber } from "@/lib/queries/customer";
import { PackageGrid } from "./PackageGrid";

export const metadata: Metadata = { title: "Paket Data | PulsaKu" };

type Query = { kategori?: number; q?: string; page?: number; nomor?: number };

const one = (value: string | string[] | undefined) => (typeof value === "string" ? value : undefined);
const positiveInt = (value: string | undefined) => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : undefined;
};

/** Catalog URL with the given filters; empty values are left out. */
function catalogHref(query: Query) {
  const params = new URLSearchParams();
  if (query.kategori) params.set("kategori", String(query.kategori));
  if (query.q) params.set("q", query.q);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  if (query.nomor) params.set("nomor", String(query.nomor));
  const qs = params.toString();
  return qs ? `/paket-data?${qs}` : "/paket-data";
}

export default async function PackageCatalogPage({ searchParams }: PageProps<"/paket-data">) {
  const user = await requireCustomer();
  const params = await searchParams;
  const search = one(params.q)?.trim().slice(0, 50) ?? "";
  const requestedPage = positiveInt(one(params.page)) ?? 1;

  const [numbers, categories, bestSellerIds] = await Promise.all([
    getCustomerNumbers(user.id),
    getPackageCategories(),
    getBestSellerPackageIds(),
  ]);
  const selected = pickNumber(numbers, one(params.nomor));
  const requestedCategory = positiveInt(one(params.kategori));
  const categoryId = categories.some((c) => c.id === requestedCategory) ? requestedCategory : undefined;
  const { products, total, page, pageCount } = await getPackagePage({ categoryId, search, page: requestedPage });

  const base: Query = { kategori: categoryId, q: search || undefined, nomor: selected?.id };
  const allCount = categories.reduce((sum, c) => sum + c.count, 0);
  const tabs = [{ id: undefined, name: "Semua", count: allCount }, ...categories];
  const firstShown = total === 0 ? 0 : (page - 1) * PACKAGES_PER_PAGE + 1;

  return (
    <div className="mx-auto w-full max-w-7xl px-margin-mobile py-space-lg md:px-margin">
      <PageHeading
        crumbs={[{ label: "Paket Data" }]}
        title="Katalog Paket Data Internet"
        description="Pilih paket kuota internet harian, mingguan, atau bulanan untuk nomor milikmu."
      />

      <section className="card-raised mb-space-lg p-space-md md:p-space-lg" aria-label="Filter paket">
        <div className="grid grid-cols-1 gap-space-md md:grid-cols-2 md:items-end">
          <div>
            <p className="mb-1.5 text-label-sm text-on-surface-variant">Nomor Tujuan Pengisian</p>
            {selected ? (
              <NumberSwitcher
                options={numbers.map((n) => ({
                  id: n.id,
                  label: formatPhone(n.number),
                  href: catalogHref({ ...base, page, nomor: n.id }),
                }))}
                selectedId={selected.id}
              />
            ) : (
              <Link href="/profil" className="text-label-lg text-primary-container hover:underline">
                Tambahkan nomor di Profil
              </Link>
            )}
          </div>
          <form action="/paket-data" role="search" className="w-full">
            <label htmlFor="cari-paket" className="mb-1.5 block text-label-sm text-on-surface-variant">
              Pencarian Cepat
            </label>
            {categoryId && <input type="hidden" name="kategori" value={categoryId} />}
            {selected && <input type="hidden" name="nomor" value={selected.id} />}
            <div className="flex items-center gap-space-xs rounded-xl bg-surface-container-low px-space-md focus-within:bg-surface-container-lowest focus-within:ring-2 focus-within:ring-primary-container">
              <span className="material-symbols-outlined text-[22px] text-on-surface-variant" aria-hidden>
                search
              </span>
              <input
                id="cari-paket"
                name="q"
                type="search"
                defaultValue={search}
                maxLength={50}
                placeholder="Cari nama paket, contoh: Bulanan 20 GB"
                className="h-12 flex-1 bg-transparent text-body-md text-on-surface placeholder:text-outline focus:outline-none"
              />
              <button type="submit" className="rounded-lg px-space-sm py-1 text-label-md font-semibold text-primary hover:bg-surface-container">
                Cari
              </button>
            </div>
          </form>
        </div>

        <nav aria-label="Kategori paket" className="mt-space-md flex flex-wrap gap-space-xs border-t border-surface-container pt-space-md">
          {tabs.map((tab) => {
            const active = tab.id === categoryId;
            return (
              <Link
                key={tab.name}
                href={catalogHref({ ...base, kategori: tab.id })}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-space-xs rounded-full px-space-md py-1.5 text-label-md transition-colors ${
                  active ? "bg-primary-container text-on-primary shadow-sm" : "bg-surface-container-low text-on-surface hover:bg-surface-container"
                }`}
              >
                {tab.name}
                <span
                  className={`tnum rounded-full px-1.5 text-label-sm ${active ? "bg-white/20" : "bg-surface-container text-on-surface-variant"}`}
                >
                  {tab.count}
                </span>
              </Link>
            );
          })}
        </nav>
      </section>

      {products.length === 0 ? (
        <EmptyState
          icon="search_off"
          title="Paket tidak ditemukan"
          description={search ? `Tidak ada paket yang cocok dengan "${search}".` : "Belum ada paket data di kategori ini."}
          action={
            <Link href={catalogHref({ nomor: selected?.id })} className="text-label-lg text-primary-container hover:underline">
              Lihat semua paket
            </Link>
          }
        />
      ) : (
        <PackageGrid
          numbers={numbers.map((n) => ({ id: n.id, label: formatPhone(n.number), detail: "" }))}
          selectedNumberId={selected?.id ?? null}
          packages={products.map((p) => ({
            id: p.id,
            name: p.name,
            quota: formatQuota(p.quotaMb ?? 0),
            category: p.category.name,
            validityDays: p.validityDays,
            price: formatRupiah(p.price),
            bestSeller: bestSellerIds.includes(p.id),
          }))}
        />
      )}

      {total > 0 && (
        <div className="mt-space-xl flex flex-col items-center justify-between gap-space-md border-t border-surface-container pt-space-lg sm:flex-row">
          <p className="text-body-md text-on-surface-variant">
            Menampilkan {firstShown} - {firstShown + products.length - 1} dari {total} paket data
          </p>
          {pageCount > 1 && (
            <nav aria-label="Halaman" className="flex items-center gap-space-xs">
              <PageLink href={catalogHref({ ...base, page: page - 1 })} disabled={page <= 1} label="Sebelumnya" icon="chevron_left" />
              {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => (
                <Link
                  key={n}
                  href={catalogHref({ ...base, page: n })}
                  aria-current={n === page ? "page" : undefined}
                  className={`tnum flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-label-md ${
                    n === page ? "bg-primary-container text-on-primary shadow-sm" : "bg-surface-container-lowest text-on-surface shadow-sm hover:bg-surface-container-low"
                  }`}
                >
                  {n}
                </Link>
              ))}
              <PageLink href={catalogHref({ ...base, page: page + 1 })} disabled={page >= pageCount} label="Berikutnya" icon="chevron_right" />
            </nav>
          )}
        </div>
      )}
    </div>
  );
}

function PageLink({ href, disabled, label, icon }: { href: string; disabled: boolean; label: string; icon: string }) {
  const className = "flex h-9 items-center gap-1 rounded-lg bg-surface-container-lowest px-space-sm text-label-md shadow-sm";
  const content = (
    <>
      {icon === "chevron_left" && <span className="material-symbols-outlined text-[18px]" aria-hidden>{icon}</span>}
      {label}
      {icon === "chevron_right" && <span className="material-symbols-outlined text-[18px]" aria-hidden>{icon}</span>}
    </>
  );
  if (disabled) {
    return (
      <span className={`${className} cursor-not-allowed text-outline`} aria-disabled>
        {content}
      </span>
    );
  }
  return (
    <Link href={href} className={`${className} text-on-surface hover:bg-surface-container-low`}>
      {content}
    </Link>
  );
}
