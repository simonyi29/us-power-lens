"use client";

import clsx from "clsx";
import { Check, Clipboard, FileText, RefreshCw } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { SelectedSummaryBar } from "@/components/selected-summary-bar";
import {
  compactNumber,
  entityTypeLabel,
  formatChineseReportText,
  formatNumber,
  getCompareSummary
} from "@/lib/data";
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
  const [copyStatus, setCopyStatus] = useState("复制正文");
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
    setCopyStatus("复制正文");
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
        setCopyStatus("复制正文");
      })();
    });
  }

  async function copyReportText() {
    await navigator.clipboard.writeText(formatChineseReportText(report));
    setCopyStatus("已复制");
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
            Delivery sample
          </span>
          <h1 className="mt-2 text-2xl font-semibold text-ink">中文交付样例</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
            选择公司或电厂后，生成一版可用于投研初筛、客户沟通或内部讨论的中文摘要。当前内容为样例模板，正式交付会补充来源核验和人工判断。
          </p>
        </div>
      </div>

      <SelectedSummaryBar title="已选范围摘要" summary={selectedSummary} status={status}>
        {reportButton}
      </SelectedSummaryBar>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <article className="min-w-0 rounded-md border border-line bg-white/95 p-5">
          <div className="border-b border-line pb-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-muted">
              <span>{new Date(report.generated_at).toLocaleString("zh-CN")}</span>
              <span className="rounded-sm bg-[#e7f1ee] px-2 py-1 normal-case tracking-normal text-accent">
                {status}
              </span>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="mt-2 text-xl font-semibold text-ink">{report.title}</h2>
                <p className="mt-2 text-sm text-muted">范围：{report.scope}</p>
              </div>
              <button
                type="button"
                onClick={copyReportText}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-line bg-white px-3 text-sm font-medium text-ink hover:border-accent hover:text-accent"
              >
                {copyStatus === "已复制" ? (
                  <Check className="size-4" aria-hidden="true" />
                ) : (
                  <Clipboard className="size-4" aria-hidden="true" />
                )}
                {copyStatus}
              </button>
            </div>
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

          <section className="mt-6">
            <h3 className="text-sm font-semibold text-ink">对象对比</h3>
            <div className="mt-3 overflow-x-auto rounded-md border border-line">
              <table className="w-full min-w-[640px] border-collapse text-sm">
                <thead className="bg-[#f0f3ed] text-xs uppercase tracking-[0.08em] text-muted">
                  <tr>
                    <th className="px-3 py-3 text-left font-medium">对象</th>
                    <th className="px-3 py-3 text-left font-medium">类型</th>
                    <th className="px-3 py-3 text-right font-medium">装机 MW</th>
                    <th className="px-3 py-3 text-right font-medium">发电量</th>
                    <th className="px-3 py-3 text-right font-medium">CO2 强度</th>
                    <th className="px-3 py-3 text-left font-medium">风险</th>
                  </tr>
                </thead>
                <tbody>
                  {report.entities.map((entity) => (
                    <tr key={entity.typed_id} className="border-t border-line/80">
                      <td className="px-3 py-3">
                        <div className="font-medium text-ink">{entity.chinese_name}</div>
                        <div className="mt-1 text-xs text-muted">{entity.fuel_mix_summary}</div>
                      </td>
                      <td className="px-3 py-3 text-muted">
                        {entityTypeLabel(entity.type, "short")}
                      </td>
                      <td className="tabular px-3 py-3 text-right">
                        {formatNumber(entity.capacity_mw)}
                      </td>
                      <td className="tabular px-3 py-3 text-right">
                        {compactNumber(entity.net_generation_mwh)}
                      </td>
                      <td className="tabular px-3 py-3 text-right">
                        {entity.co2_intensity_ton_per_mwh.toFixed(3)}
                      </td>
                      <td className="px-3 py-3 text-muted">{entity.risk_level}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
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

          <section className="mt-6 rounded-md border border-line bg-paper/70 p-4">
            <h3 className="text-sm font-semibold text-ink">后续调研问题</h3>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-7 text-muted">
              {report.follow_up_questions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ol>
          </section>

          <section className="mt-4 rounded-md border border-line bg-white p-4">
            <h3 className="text-sm font-semibold text-ink">数据口径说明</h3>
            <p className="mt-2 text-sm leading-7 text-muted">{report.data_disclaimer}</p>
          </section>
        </article>

        <details
          className="rounded-md border border-line bg-white/90 xl:hidden"
          open={false}
        >
          <summary className="cursor-pointer list-none border-b border-line p-4">
            <h2 className="inline text-sm font-semibold text-ink">选择报告对象</h2>
            <span className="ml-2 text-xs text-muted">已选 {selectedIds.length} 个对象</span>
          </summary>
          <EntityCheckboxList
            rows={rows}
            selectedIds={selectedIds}
            onToggle={toggle}
            idPrefix="report-mobile"
          />
        </details>

        <aside className="hidden min-w-0 rounded-md border border-line bg-white/90 xl:block">
          <div className="border-b border-line p-4">
            <h2 className="text-sm font-semibold text-ink">调整报告范围</h2>
            <p className="mt-1 text-xs text-muted">已选 {selectedIds.length} 个对象</p>
          </div>
          <EntityCheckboxList
            rows={rows}
            selectedIds={selectedIds}
            onToggle={toggle}
            idPrefix="report-desktop"
          />
        </aside>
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
