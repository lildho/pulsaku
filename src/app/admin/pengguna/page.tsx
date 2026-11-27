import type { Metadata } from "next";
import Link from "next/link";
import { ActiveToggle } from "@/components/admin/ActiveToggle";
import { AdminHeading } from "@/components/admin/AdminHeading";
import { DetailRow, Drawer } from "@/components/admin/Drawer";
import { Alert } from "@/components/ui/Alert";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { requireAdmin } from "@/lib/auth";
import { formatDate, formatDateTime, initials } from "@/lib/format";
import { formatRupiah } from "@/lib/money";
import { formatPhone } from "@/lib/phone";
import { type CustomerDetail, getCustomerDetail, getCustomers } from "@/lib/queries/admin";
import { ADMIN_PAGE_SIZE, type AdminUserFilter, adminTransactionsHref, adminUsersHref, parseAdminUserFilter } from "@/lib/validation/admin";
import { one } from "@/lib/validation/history";
import { idSchema } from "@/lib/validation/payment-method";
import { toggleUserAction } from "./actions";

export const metadata: Metadata = { title: "Kelola Pengguna | Admin PulsaKu" };

export default async function AdminUsersPage({ searchParams }: PageProps<"/admin/pengguna">) {
  await requireAdmin();
  const params = await searchParams;
  const filter = parseAdminUserFilter(params);
  const detailId = idSchema.safeParse(one(params.detail));
  const invalid = one(params.pesan) === "tidak-valid";

  const [{ rows, total, page, pageCount }, detail] = await Promise.all([
    getCustomers(filter),
    detailId.success ? getCustomerDetail(detailId.data) : Promise.resolve(null),
  ]);
  const current: AdminUserFilter = { ...filter, page };
  const firstShown = (page - 1) * ADMIN_PAGE_SIZE + 1;

  return (
    <div className="flex flex-col gap-space-lg p-margin">
      <AdminHeading
        crumbs={[{ label: "Pengguna" }]}
        title="Manajemen Pengguna"
        description="Kelola akun pelanggan terdaftar, nomor tersimpan, dan status keaktifan akun. Akun nonaktif tidak dapat login."
      />

      {invalid && <Alert tone="error">Permintaan tidak valid atau pengguna tidak ditemukan.</Alert>}

      <section className="card overflow-hidden" aria-label="Daftar pelanggan">
        <form action="/admin/pengguna" role="search" className="flex items-center gap-space-sm border-b border-surface-container p-space-md">
          <div className="relative flex-1">
            <span className="material-symbols-outlined pointer-events-none absolute inset-y-0 left-3 flex items-center text-[20px] text-on-surface-variant" aria-hidden>
              search
            </span>
            <label htmlFor="cari-pengguna" className="sr-only">
              Cari nama atau email
            </label>
            <input
              id="cari-pengguna"
              name="q"
              type="search"
              defaultValue={filter.search}
              maxLength={50}
              placeholder="Cari nama atau email pelanggan..."
              className="h-11 w-full rounded-xl bg-surface-container-low pl-10 pr-space-md text-body-md text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary-container"
            />
          </div>
          <button type="submit" className="h-11 rounded-xl bg-primary-container px-space-lg text-label-lg text-on-primary hover:bg-primary">
            Cari
          </button>
          {filter.search && (
            <Link href="/admin/pengguna" className="text-label-md font-semibold text-primary-container hover:underline">
              Reset
            </Link>
          )}
        </form>

        {rows.length === 0 ? (
          <div className="p-space-lg">
            <EmptyState
              icon="group_off"
              title={filter.search ? "Pelanggan tidak ditemukan" : "Belum ada pelanggan"}
              description={filter.search ? `Tidak ada pelanggan yang cocok dengan "${filter.search}".` : undefined}
            />
          </div>
        ) : (
          <>
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-surface-container-low text-label-md uppercase tracking-wider text-on-surface-variant">
                  <th scope="col" className="px-space-md py-3 font-semibold">Pengguna</th>
                  <th scope="col" className="px-space-md py-3 font-semibold">Email</th>
                  <th scope="col" className="px-space-md py-3 font-semibold">Nomor Tersimpan</th>
                  <th scope="col" className="px-space-md py-3 font-semibold">Tanggal Daftar</th>
                  <th scope="col" className="px-space-md py-3 font-semibold">Status Akun</th>
                  <th scope="col" className="px-space-md py-3 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container-low text-body-md text-on-surface">
                {rows.map((u) => (
                  <tr
                    key={u.id}
                    className={`transition-colors hover:bg-surface-container-low/50 ${u.isActive ? "" : "bg-surface-container-low/40 text-on-surface-variant"} ${
                      u.id === detail?.id ? "bg-primary-fixed/30" : ""
                    }`}
                  >
                    <td className="px-space-md py-space-md">
                      <div className="flex items-center gap-space-sm">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-label-md font-bold ${
                            u.isActive ? "bg-primary-container text-on-primary" : "bg-surface-container-high text-on-surface-variant"
                          }`}
                        >
                          {initials(u.name)}
                        </span>
                        <div>
                          <p className="font-semibold">{u.name}</p>
                          <p className="text-body-sm text-on-surface-variant">{u._count.transactions} transaksi</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-space-md py-space-md">{u.email}</td>
                    <td className="px-space-md py-space-md">
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary-fixed px-2.5 py-1 text-label-sm font-semibold text-on-primary-fixed-variant">
                        <span className="material-symbols-outlined text-[16px]" aria-hidden>
                          sim_card
                        </span>
                        {u._count.phoneNumbers} Nomor
                      </span>
                    </td>
                    <td className="px-space-md py-space-md">{formatDate(u.createdAt)}</td>
                    <td className="px-space-md py-space-md">
                      <ActiveToggle id={u.id} isActive={u.isActive} action={toggleUserAction} label={u.name} />
                    </td>
                    <td className="px-space-md py-space-md text-right">
                      <Link
                        href={adminUsersHref(current, { detail: u.id })}
                        scroll={false}
                        aria-label={`Detail ${u.name}`}
                        className="rounded-lg bg-surface-container px-space-sm py-1.5 text-label-md font-semibold text-primary-container hover:bg-surface-container-high"
                      >
                        Detail
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex items-center justify-between gap-space-sm border-t border-surface-container px-space-md py-space-sm">
              <p className="text-body-sm text-on-surface-variant">
                Menampilkan{" "}
                <span className="tnum font-semibold text-on-surface">
                  {firstShown} - {firstShown + rows.length - 1}
                </span>{" "}
                dari <span className="tnum font-semibold text-on-surface">{total}</span> pelanggan
              </p>
              <Pagination page={page} pageCount={pageCount} hrefFor={(n) => adminUsersHref(current, { page: n })} />
            </div>
          </>
        )}
      </section>

      {detail && <UserDrawer user={detail} closeHref={adminUsersHref(current)} />}
    </div>
  );
}

function UserDrawer({ user, closeHref }: { user: CustomerDetail; closeHref: string }) {
  return (
    <Drawer title="Detail Pengguna" closeHref={closeHref}>
      <div className="flex items-center gap-space-md">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-container text-headline-sm font-bold text-on-primary">
          {initials(user.name)}
        </span>
        <div>
          <p className="text-headline-sm font-bold text-on-surface">{user.name}</p>
          <p className="text-body-md text-on-surface-variant">{user.email}</p>
        </div>
      </div>
      <dl className="divide-y divide-surface-container">
        <DetailRow label="Status Akun">
          <span className={`font-semibold ${user.isActive ? "text-tertiary" : "text-error"}`}>{user.isActive ? "Aktif" : "Nonaktif"}</span>
        </DetailRow>
        <DetailRow label="Tanggal Daftar">{formatDateTime(user.createdAt)} WIB</DetailRow>
        <DetailRow label="Total Transaksi">
          <span className="tnum">{user._count.transactions}</span>
        </DetailRow>
      </dl>

      <section aria-labelledby="nomor-title">
        <h3 id="nomor-title" className="mb-space-sm text-label-lg text-on-surface">
          Nomor Tersimpan ({user.phoneNumbers.length})
        </h3>
        {user.phoneNumbers.length === 0 ? (
          <p className="text-body-sm text-on-surface-variant">Belum ada nomor.</p>
        ) : (
          <ul className="flex flex-col gap-space-xs">
            {user.phoneNumbers.map((n) => (
              <li key={n.id} className="flex items-center justify-between rounded-lg bg-surface-container-low px-space-md py-space-sm">
                <span className="tnum font-semibold text-on-surface">{formatPhone(n.number)}</span>
                <span className="text-right text-body-sm text-on-surface-variant">
                  <span className="tnum block font-semibold text-on-surface">{formatRupiah(n.balance)}</span>
                  {n.activeUntil ? `Aktif s.d. ${formatDate(n.activeUntil)}` : "Belum ada masa aktif"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="trx-title">
        <div className="mb-space-sm flex items-center justify-between">
          <h3 id="trx-title" className="text-label-lg text-on-surface">
            Transaksi Terakhir
          </h3>
          {user._count.transactions > 0 && (
            <Link
              href={adminTransactionsHref({ search: user.name, page: 1 })}
              className="text-label-md font-semibold text-primary-container hover:underline"
            >
              Lihat semua
            </Link>
          )}
        </div>
        {user.transactions.length === 0 ? (
          <p className="text-body-sm text-on-surface-variant">Belum ada transaksi.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-surface-container">
            {user.transactions.map((t) => (
              <li key={t.invoiceNo} className="flex items-center justify-between gap-space-sm py-space-sm">
                <div className="min-w-0">
                  <Link
                    href={adminTransactionsHref({ page: 1 }, { detail: t.invoiceNo })}
                    className="tnum text-body-md font-semibold text-primary-container hover:underline"
                  >
                    {t.invoiceNo}
                  </Link>
                  <p className="truncate text-body-sm text-on-surface-variant">
                    {t.product.name} • {formatDate(t.createdAt)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="tnum text-body-md font-bold text-on-surface">{formatRupiah(t.amount)}</span>
                  <StatusBadge status={t.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Drawer>
  );
}
