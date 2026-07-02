"use client";

import clsx from "clsx";
import { BarChart3, FileText } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { SelectedSummaryBar } from "@/components/selected-summary-bar";
import { compactNumber, entityTypeLabel, formatNumber, getCompareSummary } from "@/lib/data";
import type { CompareRow } from "@/lib/types";

type CompareWorkspaceProps = {
  rows: CompareRow[];
  initialIds: string[];
};

export function CompareWorkspace({ rows, initialIds }: CompareWorkspaceProps) {
  const fallbackIds = rows.slice(0, 3).map((row) => row.typed_id);
  const [selectedIds, setSelectedIds] = useState<string[]>(
    initialIds.length ? initialIds : fallbackIds
  );

  const selectedRows = useMemo(
    () => rows.filter((row) => selectedIds.includes(row.typed_id)),
    [rows, selectedIds]
  );
  const selectedSummary = useMemo(() => getCompareSummary(selectedRows), [selectedRows]);
  const canGenerateReport = selectedRows.length >= 2;

  const chartData = selectedRows.map((row) => ({
    name: row.chinese_name.replace("能源", ""),
    capacity_gw: Number((row.capacity_mw / 1000).toFixed(2)),
    co2_mt: Number((row.co2_tons / 1000000).toFixed(2)),
    generation_twh: Number((row.net_generation_mwh / 1000000).toFixed(2))
  }));

  function toggle(id: string) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2 border-b border-line pb-5">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
          Compare
        </span>
        <h1 className="text-2xl font-semibold text-ink">对象对比</h1>
        <p className="max-w-3xl text-sm leading-6 text-muted">
          勾选至少两个电力公司或电厂资产，对装机、发电、排放强度、燃料结构和风险标签进行横向比较。
        </p>
      </div>

      <SelectedSummaryBar
        title="当前对比摘要"
        summary={selectedSummary}
        status={canGenerateReport ? "可生成报告" : "至少选择 2 个对象"}
      >
        {canGenerateReport ? (
          <Link
            href={`/report?ids=${encodeURIComponent(selectedIds.join(","))}`}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-white hover:bg-[#0e5a52] xl:w-auto"
          >
            <FileText className="size-4" aria-hidden="true" />
            生成报告
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="inline-flex h-10 w-full cursor-not-allowed items-center justify-center gap-2 rounded-md bg-muted/25 px-4 text-sm font-medium text-muted xl:w-auto"
          >
            <FileText className="size-4" aria-hidden="true" />
            生成报告
          </button>
        )}
      </SelectedSummaryBar>

      <section className="grid min-w-0 gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
        <div className="min-w-0 rounded-md border border-line bg-white/90">
          <div className="border-b border-line p-4">
            <h2 className="text-sm font-semibold text-ink">选择对象</h2>
            <p className="mt-1 text-xs text-muted">当前选择 {selectedRows.length} 个对象</p>
          </div>
          <div className="max-h-[520px] overflow-y-auto p-2">
            {rows.map((row) => {
              const active = selectedIds.includes(row.typed_id);
              const inputId = `compare-${row.typed_id}`;
              return (
                <label
                  key={row.typed_id}
                  htmlFor={inputId}
                  className={clsx(
                    "mb-1 flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-3 text-left text-sm transition",
                    active ? "bg-[#e7f1ee] text-accent" : "hover:bg-[#f3f6f1]"
                  )}
                >
                  <input
                    id={inputId}
                    type="checkbox"
                    checked={active}
                    onChange={() => toggle(row.typed_id)}
                    className="size-5 shrink-0 rounded border-line accent-accent"
                  />
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{row.chinese_name}</span>
                    <span className="mt-1 block truncate text-xs text-muted">
                      {entityTypeLabel(row.type)} · {row.fuel_mix_summary}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="min-w-0 space-y-5">
          <section className="min-w-0 rounded-md border border-line bg-white/90 p-4">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-ink">规模与排放</h2>
                <p className="mt-1 text-xs text-muted">单位：GW、TWh、Mt CO2</p>
              </div>
              <BarChart3 className="size-5 text-muted" aria-hidden="true" />
            </div>
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ left: 0, right: 8, top: 6, bottom: 0 }}>
                  <CartesianGrid stroke="#dfe4dc" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#66736a", fontSize: 12 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#66736a", fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{ border: "1px solid #dfe4dc", borderRadius: 6, fontSize: 12 }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="capacity_gw" name="装机 GW" fill="#126b61" radius={[3, 3, 0, 0]} />
                  <Bar
                    dataKey="generation_twh"
                    name="发电 TWh"
                    fill="#315b7d"
                    radius={[3, 3, 0, 0]}
                  />
                  <Bar dataKey="co2_mt" name="CO2 Mt" fill="#9b3d2e" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="min-w-0 rounded-md border border-line bg-white/90">
            <div className="flex flex-col gap-1 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-sm font-semibold text-ink">指标表</h2>
              <p className="text-xs text-muted sm:hidden">左右滑动查看更多列</p>
            </div>
            <div className="relative">
              <div className="scrollbar-thin overflow-x-auto">
                <table className="w-full min-w-[820px] text-sm">
                  <thead className="bg-[#f0f3ed] text-xs uppercase tracking-[0.08em] text-muted">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium">对象</th>
                      <th className="px-4 py-3 text-right font-medium">装机 MW</th>
                      <th className="px-4 py-3 text-right font-medium">发电 MWh</th>
                      <th className="px-4 py-3 text-right font-medium">CO2 强度</th>
                      <th className="px-4 py-3 text-right font-medium">SO2</th>
                      <th className="px-4 py-3 text-right font-medium">NOx</th>
                      <th className="px-4 py-3 text-left font-medium">结构</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedRows.map((row) => (
                      <tr key={row.typed_id} className="border-t border-line/80">
                        <td className="px-4 py-3">
                          <div className="font-medium text-ink">{row.chinese_name}</div>
                          <div className="mt-1 text-xs text-muted">{row.name}</div>
                        </td>
                        <td className="tabular px-4 py-3 text-right">
                          {formatNumber(row.capacity_mw)}
                        </td>
                        <td className="tabular px-4 py-3 text-right">
                          {compactNumber(row.net_generation_mwh)}
                        </td>
                        <td className="tabular px-4 py-3 text-right">
                          {row.co2_intensity_ton_per_mwh.toFixed(3)}
                        </td>
                        <td className="tabular px-4 py-3 text-right">
                          {compactNumber(row.so2_tons)}
                        </td>
                        <td className="tabular px-4 py-3 text-right">
                          {compactNumber(row.nox_tons)}
                        </td>
                        <td className="px-4 py-3 text-muted">{row.fuel_mix_summary}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white to-transparent sm:hidden" />
            </div>
          </section>
        </div>
      </section>
    </div>
  );
}
