"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { logout } from "@/app/(auth)/actions";

const links = [
  { href: "/dashboard", label: "Beranda", icon: "home" },
  { href: "/beli-pulsa", label: "Beli Pulsa", icon: "phone_iphone" },
  { href: "/paket-data", label: "Paket Data", icon: "data_usage" },
  { href: "/riwayat", label: "Riwayat", icon: "receipt_long" },
] as const;

type Props = { name: string; phone: string | null };

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

export function CustomerNavbar({ name, phone }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !menuRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <header className="fixed top-0 left-0 z-50 w-full print:hidden bg-surface-container-lowest/90 shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-margin-mobile md:px-margin">
        <div className="flex items-center gap-space-lg">
          <Link href="/dashboard" className="flex items-center gap-space-xs" aria-label="PulsaKu, ke Beranda">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-container text-on-primary shadow-sm">
              <span className="material-symbols-outlined icon-filled text-[20px]" aria-hidden>
                bolt
              </span>
            </span>
            <span className="flex items-baseline">
              <span className="text-headline-md font-bold tracking-tight text-primary-container">PulsaKu</span>
              <span className="mb-1 ml-0.5 h-2 w-2 rounded-full bg-secondary-container" aria-hidden />
            </span>
          </Link>
          <nav className="ml-space-md hidden items-center gap-space-xs md:flex" aria-label="Menu utama">
            {links.map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-xl px-space-md py-space-sm text-label-lg transition-all ${
                    active
                      ? "bg-primary-container text-on-primary shadow-sm"
                      : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={open}
            className="flex items-center gap-space-sm rounded-full bg-surface-container-low p-space-xs pl-space-sm transition-colors hover:bg-surface-container"
          >
            <span className="hidden text-label-md font-medium text-on-surface lg:inline-block">{name}</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary">
              <span className="material-symbols-outlined text-[18px] text-on-primary" aria-hidden>
                person
              </span>
            </span>
            <span className="material-symbols-outlined hidden pr-1 text-[18px] text-on-surface-variant lg:block" aria-hidden>
              expand_more
            </span>
            <span className="sr-only">Menu akun</span>
          </button>

          {open && (
            <div
              role="menu"
              className="absolute right-0 z-50 mt-2 w-56 rounded-xl bg-surface-container-lowest py-space-xs shadow-[0_4px_12px_rgba(0,0,0,0.08)]"
            >
              <div className="border-b border-surface-container px-space-md py-space-sm">
                <p className="text-label-md font-semibold text-on-surface">{name}</p>
                {phone && <p className="tnum text-body-sm text-on-surface-variant">{phone}</p>}
              </div>
              <Link
                href="/profil"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-space-sm px-space-md py-space-sm text-label-md text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden>
                  account_circle
                </span>
                Profil
              </Link>
              <form action={logout}>
                <button
                  type="submit"
                  role="menuitem"
                  className="flex w-full items-center gap-space-sm px-space-md py-space-sm text-left text-label-md text-error transition-colors hover:bg-error-container"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden>
                    logout
                  </span>
                  Keluar
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Mobile: the mockup hides the menu below md, so show it as a row under the bar. */}
      <nav
        className="flex gap-space-xs no-scrollbar overflow-x-auto border-t border-surface-container px-margin-mobile py-space-xs md:hidden"
        aria-label="Menu utama"
      >
        {links.map((link) => {
          const active = isActive(pathname, link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={`flex shrink-0 items-center gap-1 rounded-xl px-space-sm py-space-xs text-label-md ${
                active ? "bg-primary-container text-on-primary" : "text-on-surface-variant"
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden>
                {link.icon}
              </span>
              {link.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
