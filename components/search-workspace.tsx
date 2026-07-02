"use client";

import clsx from "clsx";
import { ArrowUpRight, Search } from "lucide-react";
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
    <section className="rounded-md border border-line bg-white/90">
      <div className="border-b border-line p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
          <label className="relative flex min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-11 w-full rounded-md border border-line bg-paper pl-9 pr-3 text-sm outline-none transition placeholder:text-muted/70 focus:border-accent focus:bg-white focus:shadow-focus"
              placeholder="搜索电力公司 / 电厂资产 / 燃料 / 州别，例如 杜克、solar、PJM"
            />
          </label>
          <div className="flex h-10 shrink-0 rounded-md border border-line bg-paper p-1">
            {typeOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setType(option.value)}
                className={clsx(
                  "min-w-[84px] rounded px-3 text-sm transition",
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

      <div className="border-b border-line px-4 py-2 text-xs leading-5 text-muted">
        电力公司代表经营主体，电厂资产代表具体发电设施。
      </div>

      <div className="flex items-center justify-between border-b border-line px-4 py-2 text-xs text-muted sm:hidden">
        <span>结果 {results.length} 条</span>
        <span>左右滑动查看更多列</span>
      </div>

      <div className="relative">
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
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white to-transparent sm:hidden" />
      </div>
    </section>
  );
}
