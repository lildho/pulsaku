"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/(auth)/actions";
import { Logo } from "@/components/ui/Logo";

const links = [
  { href: "/admin", label: "Dashboard", icon: "grid_view" },
  { href: "/admin/produk", label: "Produk", icon: "inventory_2" },
  { href: "/admin/transaksi", label: "Transaksi", icon: "receipt_long" },
  { href: "/admin/pengguna", label: "Pengguna", icon: "group" },
  { href: "/admin/metode-pembayaran", label: "Metode Pembayaran", icon: "account_balance_wallet" },
  { href: "/admin/laporan", label: "Laporan", icon: "bar_chart" },
] as const;

const isActive = (pathname: string, href: string) =>
  href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);

export function AdminSidebar({ name }: { name: string }) {
  const pathname = usePathname();

  return (
    <aside className="fixed top-0 left-0 z-50 flex h-full w-64 flex-col justify-between bg-surface-container-lowest py-space-md shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="flex flex-col">
        <div className="px-space-md py-space-sm">
          <Logo subtitle="Admin Portal" size="lg" />
        </div>
        <div className="mt-space-lg mb-space-xs px-space-md">
          <span className="text-label-sm uppercase tracking-wider text-outline">Menu Utama</span>
        </div>
        <nav className="flex flex-col gap-space-xs px-space-sm" aria-label="Menu admin">
          {links.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-space-sm rounded-xl px-space-md py-space-sm text-label-lg transition-all duration-150 ${
                  active
                    ? "bg-primary-container text-on-primary shadow-card-hover"
                    : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden>
                  {link.icon}
                </span>
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col gap-space-sm px-space-md">
        <div className="flex items-center gap-space-sm rounded-xl bg-surface-container-low p-space-sm">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-container">
            <span className="material-symbols-outlined text-[18px] text-on-primary" aria-hidden>
              person
            </span>
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-label-md text-on-surface">{name}</span>
            <span className="truncate text-label-sm text-outline">Admin</span>
          </span>
        </div>
        <form action={logout}>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-space-sm rounded-xl px-space-md py-space-sm text-label-md text-error transition-colors duration-150 hover:bg-error-container"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden>
              logout
            </span>
            <span>Keluar</span>
          </button>
        </form>
      </div>
    </aside>
  );
}
