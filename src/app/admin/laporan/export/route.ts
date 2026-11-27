import { requireAdmin } from "@/lib/auth";
import { getProductSales } from "@/lib/queries/report";
import { parseReportRange, toCsv } from "@/lib/report";

/**
 * FR-REP-02: the "Penjualan per Produk" table as CSV, for the same `dari` /
 * `sampai` range as the report page. requireAdmin redirects anyone else.
 */
export async function GET(request: Request) {
  await requireAdmin();
  const range = parseReportRange(Object.fromEntries(new URL(request.url).searchParams));
  const rows = await getProductSales(range);

  const csv = toCsv([
    ["Produk", "Jenis", "Kategori", "Harga Satuan", "Jumlah Terjual", "Pendapatan"],
    ...rows.map((r) => [r.name, r.type === "PULSA" ? "Pulsa" : "Paket Data", r.category, r.price, r.sold, r.revenue]),
    ["Total", "", "", "", rows.reduce((s, r) => s + r.sold, 0), rows.reduce((s, r) => s + r.revenue, 0)],
  ]);

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="laporan-penjualan-${range.fromInput}_${range.toInput}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
