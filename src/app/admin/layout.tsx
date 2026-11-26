import type { Metadata } from "next";
import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin | PulsaKu" };

// Admin is desktop-first (PRD section 9). The mockup header's global search,
// system status and notifications are out of scope, so only the admin name remains.
export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const admin = await requireAdmin();

  return (
    <>
      <AdminSidebar name={admin.name} />
      <div className="min-w-[1024px] pl-64">
        <header className="fixed top-0 right-0 left-64 z-40 flex h-16 items-center justify-end bg-surface-container-lowest/80 px-margin shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur-xl">
          <div className="flex items-center gap-space-sm">
            <span className="text-label-md text-on-surface">{admin.name}</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary">
              <span className="material-symbols-outlined text-[18px] text-on-primary" aria-hidden>
                person
              </span>
            </span>
          </div>
        </header>
        <main className="relative min-h-screen bg-background pt-16">{children}</main>
      </div>
    </>
  );
}
