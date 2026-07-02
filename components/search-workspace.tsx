"use client";

import clsx from "clsx";
import { ArrowUpRight, FileText, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { compactNumber, entityTypeLabel, formatNumber } from "@/lib/data";
import type { EntityType, SearchResult } from "@/lib/types";

type SearchWorkspaceProps = {
  entities: SearchResult[];
};

const typeOptions: Array<{ value: "all" | EntityType; label: string }> = [
  { value: "all", label: "全部" },
  { value: "utility", label: "电力公司" },
  { value: "plant", label: "电厂资产" }
];

export function SearchWorkspace({ entities }: SearchWorkspaceProps) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState<"all" | EntityType>("all");

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return entities
      .filter((entity) => type === "all" || entity.type === type)
      .filter((entity) => {
        if (!normalized) return true;
        return [
          entity.name,
          entity.chinese_name,
          entity.subtitle,
          entity.fuel_mix_summary,
          entity.trend_summary,
          entity.type
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalized);
      })
      .sort((a, b) => b.capacity_mw - a.capacity_mw);
  }, [entities, query, type]);

  return (
    <section id="search-workspace" className="rounded-md border border-line bg-white/90">
      <div className="border-b border-line p-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-ink">筛选样例对象</h2>
            <p className="mt-1 text-xs leading-5 text-muted">
              搜索公司、电厂、燃料或区域，先看样例字段。
            </p>
          </div>
          <div className="text-xs font-medium text-muted">结果 {results.length} 条</div>
        </div>

        <div className="mt-3 grid gap-2 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <label className="relative flex min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-10 w-full rounded-md border border-line bg-paper pl-9 pr-3 text-sm outline-none transition placeholder:text-muted/70 focus:border-accent focus:bg-white focus:shadow-focus"
              placeholder="搜索公司 / 电厂 / 燃料 / 州别，例如 杜克、solar、PJM"
            />
          </label>
          <div className="grid h-10 shrink-0 grid-cols-3 rounded-md border border-line bg-paper p-1">
            {typeOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setType(option.value)}
                className={clsx(
                  "min-w-0 rounded px-3 text-sm transition",
                  type === option.value
                    ? "bg-white font-medium text-accent shadow-focus"
                    : "text-muted hover:text-ink"
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-3 p-3 md:hidden">
        {results.map((entity) => (
          <article key={entity.typed_id} className="rounded-md border border-line bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-sm border border-line bg-paper px-2 py-1 text-xs text-muted">
                    {entityTypeLabel(entity.type, "short")}
                  </span>
                  <span
                    className={clsx(
                      "rounded-sm px-2 py-1 text-xs font-medium",
                      entity.risk_level.includes("高")
                        ? "bg-[#f6e7e2] text-risk"
                        : "bg-[#edf4ee] text-accent"
                    )}
                  >
                    风险 {entity.risk_level}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold text-ink">{entity.chinese_name}</h3>
                <p className="mt-1 text-xs leading-5 text-muted">
                  {entity.name} · {entity.fuel_mix_summary}
                </p>
              </div>
              <div className="tabular shrink-0 text-right text-sm font-semibold text-ink">
                {formatNumber(entity.capacity_mw)}
                <div className="text-xs font-normal text-muted">MW</div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-muted">
              <div className="rounded-sm bg-paper px-3 py-2">
                发电量
                <div className="tabular mt-1 text-sm font-semibold text-ink">
                  {compactNumber(entity.net_generation_mwh)}
                </div>
              </div>
              <div className="rounded-sm bg-paper px-3 py-2">
                CO2
                <div className="tabular mt-1 text-sm font-semibold text-ink">
                  {compactNumber(entity.co2_tons)} 吨
                </div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Link
                href={entity.href}
                className="inline-flex h-9 items-center justify-center gap-1 rounded-md border border-line bg-white px-2 text-xs font-medium text-ink hover:border-accent hover:text-accent"
              >
                详情
                <ArrowUpRight className="size-3" aria-hidden="true" />
              </Link>
              <Link
                href={`/report?ids=${encodeURIComponent(entity.typed_id)}`}
                className="inline-flex h-9 items-center justify-center gap-1 rounded-md bg-accent px-2 text-xs font-medium text-white hover:bg-[#0e5a52]"
              >
                <FileText className="size-3" aria-hidden="true" />
                生成报告
              </Link>
            </div>
          </article>
        ))}
      </div>

      <div className="relative hidden md:block">
        <div className="scrollbar-thin overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-sm">
            <thead className="bg-[#f0f3ed] text-xs uppercase tracking-[0.08em] text-muted">
              <tr>
                <th className="w-[110px] px-4 py-3 text-left font-medium">类型</th>
                <th className="px-4 py-3 text-left font-medium">对象</th>
                <th className="px-4 py-3 text-right font-medium">装机 MW</th>
                <th className="px-4 py-3 text-right font-medium">发电 MWh</th>
                <th className="px-4 py-3 text-right font-medium">CO2</th>
                <th className="px-4 py-3 text-right font-medium">热耗率</th>
                <th className="px-4 py-3 text-left font-medium">风险</th>
                <th className="w-[112px] px-4 py-3 text-right font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {results.map((entity) => (
                <tr key={entity.typed_id} className="border-t border-line/80 hover:bg-[#f8faf6]">
                  <td className="px-4 py-3">
                    <span className="rounded-sm border border-line bg-paper px-2 py-1 text-xs text-muted">
                      {entityTypeLabel(entity.type, "short")}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-ink">{entity.chinese_name}</div>
                    <div className="mt-1 text-xs text-muted">
                      {entity.name} · {entity.fuel_mix_summary}
                    </div>
                  </td>
                  <td className="tabular px-4 py-3 text-right">
                    {formatNumber(entity.capacity_mw)}
                  </td>
                  <td className="tabular px-4 py-3 text-right">
                    {compactNumber(entity.net_generation_mwh)}
                  </td>
                  <td className="tabular px-4 py-3 text-right">
                    {compactNumber(entity.co2_tons)} 吨
                  </td>
                  <td className="tabular px-4 py-3 text-right">
                    {entity.heat_rate_mmbtu_per_mwh.toFixed(1)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={clsx(
                        "rounded-sm px-2 py-1 text-xs font-medium",
                        entity.risk_level.includes("高")
                          ? "bg-[#f6e7e2] text-risk"
                          : "bg-[#edf4ee] text-accent"
                      )}
                    >
                      {entity.risk_level}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={entity.href}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-accent hover:bg-[#e7f1ee]"
                    >
                      详情
                      <ArrowUpRight className="size-3" aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white to-transparent lg:hidden" />
      </div>
    </section>
  );
}
