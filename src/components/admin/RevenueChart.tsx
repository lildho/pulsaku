"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatRupiah } from "@/lib/money";

export type RevenuePoint = { label: string; revenue: number; count: number };

const compact = new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 1 });

const axis = { fontSize: 12, fill: "var(--color-on-surface-variant)" };

function ChartTooltip({ active, payload }: { active?: boolean; payload?: { payload: RevenuePoint }[] }) {
  const point = active ? payload?.[0]?.payload : undefined;
  if (!point) return null;
  return (
    <div className="rounded-lg bg-inverse-surface px-space-sm py-space-xs text-body-sm text-inverse-on-surface shadow-modal">
      <p className="font-semibold">
        {point.label}: {formatRupiah(point.revenue)}
      </p>
      <p>{point.count} transaksi berhasil</p>
    </div>
  );
}

/**
 * Daily PAID revenue. `line` for the dashboard (FR-ADM-DASH-02), `bar` for
 * the report (FR-REP-01). Colours come from the design tokens.
 */
export function RevenueChart({ data, variant, height = 300 }: { data: RevenuePoint[]; variant: "line" | "bar"; height?: number }) {
  const common = (
    <>
      <CartesianGrid vertical={false} stroke="var(--color-outline-variant)" strokeDasharray="4 4" />
      <XAxis dataKey="label" tick={axis} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={16} />
      <YAxis tick={axis} tickLine={false} axisLine={false} width={56} tickFormatter={(v: number) => (v ? compact.format(v) : "0")} />
      <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--color-surface-container-low)" }} />
    </>
  );
  return (
    <div style={{ height }} role="img" aria-label={`Grafik pendapatan harian, ${data.length} hari`}>
      <ResponsiveContainer width="100%" height="100%">
        {variant === "line" ? (
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-primary-container)" stopOpacity={0.25} />
                <stop offset="100%" stopColor="var(--color-primary-container)" stopOpacity={0} />
              </linearGradient>
            </defs>
            {common}
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="var(--color-primary-container)"
              strokeWidth={3}
              fill="url(#revenueFill)"
              dot={{ r: 4, fill: "var(--color-surface-container-lowest)", strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
          </AreaChart>
        ) : (
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            {common}
            <Bar dataKey="revenue" fill="var(--color-primary-container)" radius={[6, 6, 0, 0]} maxBarSize={40} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
