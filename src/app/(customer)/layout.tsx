import { CustomerNavbar } from "@/components/layout/CustomerNavbar";
import { requireCustomer } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatPhone } from "@/lib/phone";

export default async function CustomerLayout({ children }: LayoutProps<"/">) {
  const user = await requireCustomer();
  const firstNumber = await prisma.phoneNumber.findFirst({
    where: { userId: user.id },
    orderBy: { id: "asc" },
    select: { number: true },
  });

  return (
    <>
      <CustomerNavbar name={user.name} phone={firstNumber ? formatPhone(firstNumber.number) : null} />
      <main className="w-full flex-1 bg-surface pt-28 md:pt-16 print:bg-white print:pt-0">{children}</main>
    </>
  );
}
