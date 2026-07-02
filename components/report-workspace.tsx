"use client";

import clsx from "clsx";
import { FileText, RefreshCw } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { SelectedSummaryBar } from "@/components/selected-summary-bar";
import { entityTypeLabel, getCompareSummary } from "@/lib/data";
import type { ChineseReport, CompareRow } from "@/lib/types";

type ReportWorkspaceProps = {
  rows: CompareRow[];
  initialIds: string[];
  initialReport: ChineseReport;
};

export function ReportWorkspace({ rows, initialIds, initialReport }: ReportWorkspaceProps) {
  const fallbackIds = rows.slice(0, 2).map((row) => row.typed_id);
  const [selectedIds, setSelectedIds] = useState<string[]>(
    initialIds.length ? initialIds : fallbackIds
  );
  const [report, setReport] = useState<ChineseReport>(initialReport);
  const [status, setStatus] = useState("已生成初稿");
  const [generatedOnce, setGeneratedOnce] = useState(false);
  const [isPending, startTransition] = useTransition();

  const selectedRows = useMemo(
    () => rows.filter((row) => selectedIds.includes(row.typed_id)),
    [rows, selectedIds]
  );
  const selectedSummary = useMemo(() => getCompareSummary(selectedRows), [selectedRows]);

  function toggle(id: string) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
    setStatus("范围已变更");
  }

  function generateReport() {
    startTransition(() => {
      void (async () => {
        const response = await fetch("/api/report", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: selectedIds })
        });
        const payload = (await response.json()) as { report: ChineseReport };
        setReport(payload.report);
        setStatus("报告已更新");
        setGeneratedOnce(true);
      })();
    });
  }

  const reportButton = (
    <button
      type="button"
      onClick={generateReport}
      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-white hover:bg-[#0e5a52] disabled:cursor-wait disabled:opacity-70 xl:w-auto"
      disabled={isPending}
    >
      {isPending ? (
        <RefreshCw className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <FileText className="size-4" aria-hidden="true" />
      )}
      生成报告
    </button>
  );

  return (
    <div className="space-y-5">
      <div className="border-b border-line pb-5">
        <div>
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
            Report
          </span>
          <h1 className="mt-2 text-2xl font-semibold text-ink">中文报告生成</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
            根据已选电力公司 / 电厂资产生成中文能源投研摘要，保留数据口径提示，便于后续接入 LLM 或模板引擎。
          </p>
        </div>
      </div>

      <SelectedSummaryBar title="已选范围摘要" summary={selectedSummary} status={status}>
        {reportButton}
      </SelectedSummaryBar>

      <section className="grid gap-5 xl:grid-cols-[360px_1fr]">
        <details
          className="rounded-md border border-line bg-white/90 xl:hidden"
          open={!generatedOnce}
        >
          <summary className="cursor-pointer list-none border-b border-line p-4">
            <h2 className="inline text-sm font-semibold text-ink">报告范围</h2>
            <span className="ml-2 text-xs text-muted">已选 {selectedIds.length} 个对象</span>
          </summary>
          <EntityCheckboxList
            rows={rows}
            selectedIds={selectedIds}
            onToggle={toggle}
            idPrefix="report-mobile"
          />
        </details>

        <div className="hidden rounded-md border border-line bg-white/90 xl:block">
          <div className="border-b border-line p-4">
            <h2 className="text-sm font-semibold text-ink">报告范围</h2>
            <p className="mt-1 text-xs text-muted">已选 {selectedIds.length} 个对象</p>
          </div>
          <EntityCheckboxList
            rows={rows}
            selectedIds={selectedIds}
            onToggle={toggle}
            idPrefix="report-desktop"
          />
        </div>

        <article className="rounded-md border border-line bg-white/95 p-5">
          <div className="border-b border-line pb-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-muted">
              <span>{new Date(report.generated_at).toLocaleString("zh-CN")}</span>
              <span className="rounded-sm bg-[#e7f1ee] px-2 py-1 normal-case tracking-normal text-accent">
                {status}
              </span>
            </div>
            <h2 className="mt-2 text-xl font-semibold text-ink">{report.title}</h2>
            <p className="mt-2 text-sm text-muted">范围：{report.scope}</p>
          </div>

          <section className="mt-5">
            <h3 className="text-sm font-semibold text-ink">核心结论</h3>
            <ul className="mt-3 space-y-2 text-sm leading-7 text-ink">
              {report.bullets.map((bullet) => (
                <li key={bullet} className="border-l-2 border-accent pl-3">
                  {bullet}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-6 space-y-4">
            {report.sections.map((section) => {
              const [heading, ...rest] = section.split("：");
              return (
                <div key={section} className="rounded-md border border-line bg-paper/70 p-4">
                  <h3 className="text-sm font-semibold text-ink">{heading}</h3>
                  <p className="mt-2 text-sm leading-7 text-muted">{rest.join("：")}</p>
                </div>
              );
            })}
          </section>
        </article>
      </section>
    </div>
  );
}

function EntityCheckboxList({
  rows,
  selectedIds,
  onToggle,
  idPrefix
}: {
  rows: CompareRow[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  idPrefix: string;
}) {
  return (
    <div className="max-h-[620px] overflow-y-auto p-2">
      {rows.map((row) => {
        const active = selectedIds.includes(row.typed_id);
        const inputId = `${idPrefix}-${row.typed_id}`;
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
              onChange={() => onToggle(row.typed_id)}
              className="size-5 shrink-0 rounded border-line accent-accent"
            />
            <span className="min-w-0">
              <span className="block truncate font-medium">{row.chinese_name}</span>
              <span className="mt-1 block truncate text-xs text-muted">
                {entityTypeLabel(row.type)} · {row.risk_level}
              </span>
            </span>
          </label>
        );
      })}
    </div>
  );
}
