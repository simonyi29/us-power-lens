"use client";

import {
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import type { AnnualMetric } from "@/lib/types";

type TrendChartProps = {
  data: AnnualMetric[];
  title: string;
  subtitle?: string;
};

export function TrendChart({ data, title, subtitle }: TrendChartProps) {
  const chartData = data.map((item) => ({
    year: item.year,
    capacity_gw: Number((item.capacity_mw / 1000).toFixed(1)),
    generation_twh: Number((item.net_generation_mwh / 1000000).toFixed(1)),
    co2_mt: Number((item.co2_tons / 1000000).toFixed(1)),
    heat_rate: Number(item.heat_rate_mmbtu_per_mwh.toFixed(1))
  }));

  return (
    <section className="rounded-md border border-line bg-white/85 p-4">
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-ink">{title}</h2>
          {subtitle ? <p className="mt-1 text-xs text-muted">{subtitle}</p> : null}
        </div>
        <div className="flex gap-3 text-xs text-muted">
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-full bg-accent" /> 发电 TWh
          </span>
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-full bg-risk" /> CO2 Mt
          </span>
        </div>
      </div>
      <div className="h-[286px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ left: 0, right: 8, top: 6, bottom: 0 }}>
            <CartesianGrid stroke="#dfe4dc" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="year"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#66736a", fontSize: 12 }}
            />
            <YAxis
              yAxisId="left"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#66736a", fontSize: 12 }}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#66736a", fontSize: 12 }}
            />
            <Tooltip
              contentStyle={{
                border: "1px solid #dfe4dc",
                borderRadius: 6,
                color: "#16201b",
                fontSize: 12
              }}
              formatter={(value, name) => {
                const labels: Record<string, string> = {
                  generation_twh: "发电 TWh",
                  co2_mt: "CO2 Mt",
                  capacity_gw: "装机 GW",
                  heat_rate: "热耗率"
                };
                return [value, labels[String(name)] ?? name];
              }}
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="generation_twh"
              stroke="#126b61"
              strokeWidth={2}
              dot={{ r: 2 }}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="co2_mt"
              stroke="#9b3d2e"
              strokeWidth={2}
              dot={{ r: 2 }}
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="capacity_gw"
              stroke="#315b7d"
              strokeDasharray="4 4"
              strokeWidth={1.8}
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
