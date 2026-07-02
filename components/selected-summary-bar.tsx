"use client";

import type { ReactNode } from "react";
import { compactNumber, formatNumber } from "@/lib/data";
import type { CompareSummary } from "@/lib/types";

type SelectedSummaryBarProps = {
  title: string;
  summary: CompareSummary;
  status?: string;
  children?: ReactNode;
};

export function SelectedSummaryBar({
  title,
  summary,
  status,
  children
}: SelectedSummaryBarProps) {
  return (
    <section className="sticky top-3 z-10 rounded-md border border-line bg-[#f7f8f4]/95 p-3 shadow-sm backdrop-blur">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold text-ink">{title}</h2>
            {status ? (
              <span className="rounded-sm bg-[#e7f1ee] px-2 py-1 text-xs font-medium text-accent">
                {status}
              </span>
            ) : null}
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs sm:grid-cols-5">
            <SummaryItem label="对象" value={`${summary.count} 个`} />
            <SummaryItem label="装机" value={`${formatNumber(summary.totalCapacityMw)} MW`} />
            <SummaryItem label="发电" value={compactNumber(summary.totalGenerationMwh)} />
            <SummaryItem label="CO2" value={`${compactNumber(summary.totalCo2Tons)} 吨`} />
            <SummaryItem
              label="强度"
              value={summary.averageCo2IntensityTonPerMwh.toFixed(3)}
            />
          </div>
        </div>
        {children ? <div className="shrink-0">{children}</div> : null}
      </div>
    </section>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-sm border border-line bg-white/80 px-2 py-1.5">
      <div className="text-[11px] text-muted">{label}</div>
      <div className="tabular mt-0.5 truncate font-semibold text-ink">{value}</div>
    </div>
  );
}
