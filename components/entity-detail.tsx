import { ArrowLeft, FileText, GitCompareArrows } from "lucide-react";
import Link from "next/link";
import { FuelMixBar } from "@/components/fuel-mix-bar";
import { MetricCard } from "@/components/metric-card";
import { TrendChart } from "@/components/trend-chart";
import {
  compactNumber,
  entityTypeLabel,
  formatNumber,
  latestMetric,
  percentChange,
  previousMetric
} from "@/lib/data";
import type { PlantRecord, UtilityRecord } from "@/lib/types";

type EntityDetailProps =
  | { type: "utility"; entity: UtilityRecord }
  | { type: "plant"; entity: PlantRecord };

export function EntityDetail({ type, entity }: EntityDetailProps) {
  const latest = latestMetric(entity.annual_metrics);
  const previous = previousMetric(entity.annual_metrics);
  const generationDelta = percentChange(
    latest.net_generation_mwh,
    previous?.net_generation_mwh
  );
  const typedId = `${type}:${entity.id}`;
  const isUtility = type === "utility";

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 border-b border-line pb-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <Link
            href="/"
            className="mb-3 inline-flex items-center gap-2 text-sm text-muted hover:text-accent"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            返回搜索
          </Link>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className="rounded-sm border border-line bg-white px-2 py-1">
              {entityTypeLabel(type)}
            </span>
            <span className="rounded-sm border border-line bg-white px-2 py-1">
              {isUtility ? entity.primary_state : entity.state}
            </span>
            <span className="rounded-sm border border-line bg-white px-2 py-1">
              风险 {entity.risk_level}
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-semibold tracking-normal text-ink sm:text-3xl">
            {entity.chinese_name}
          </h1>
          <p className="mt-2 max-w-4xl text-sm leading-6 text-muted">{entity.summary}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/compare?ids=${encodeURIComponent(typedId)}`}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-line bg-white px-3 text-sm font-medium text-ink hover:border-accent hover:text-accent"
          >
            <GitCompareArrows className="size-4" aria-hidden="true" />
            加入对比
          </Link>
          <Link
            href={`/report?ids=${encodeURIComponent(typedId)}`}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-3 text-sm font-medium text-white hover:bg-[#0e5a52]"
          >
            <FileText className="size-4" aria-hidden="true" />
            生成报告
          </Link>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="装机容量"
          value={`${formatNumber(latest.capacity_mw)} MW`}
          hint={isUtility ? "公用事业聚合口径" : "电厂铭牌容量口径"}
        />
        <MetricCard
          label="净发电量"
          value={compactNumber(latest.net_generation_mwh)}
          delta={`${generationDelta >= 0 ? "+" : ""}${generationDelta.toFixed(1)}% YoY`}
          tone={generationDelta >= 0 ? "good" : "warn"}
          hint="年度净发电量"
        />
        <MetricCard
          label="CO2 排放"
          value={`${compactNumber(latest.co2_tons)} 吨`}
          hint="年度排放吨数，CEMS 口径"
          tone={latest.co2_tons > 30000000 ? "risk" : "neutral"}
        />
        <MetricCard
          label="热耗率"
          value={latest.heat_rate_mmbtu_per_mwh.toFixed(1)}
          hint="MMBtu / MWh，零燃料资产显示为 0"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <TrendChart
          data={entity.annual_metrics}
          title="发电量与排放趋势"
          subtitle={entity.trend_summary}
        />

        <section className="rounded-md border border-line bg-white/85 p-4">
          <h2 className="text-sm font-semibold text-ink">
            {isUtility ? "燃料结构" : "资产口径"}
          </h2>
          {isUtility ? (
            <div className="mt-4">
              <FuelMixBar items={entity.fuel_mix} />
            </div>
          ) : (
            <dl className="mt-4 grid gap-3 text-sm">
              <div className="flex justify-between gap-4 border-b border-line pb-2">
                <dt className="text-muted">所属电力公司</dt>
                <dd className="text-right font-medium text-ink">{entity.utility_name}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-line pb-2">
                <dt className="text-muted">主燃料</dt>
                <dd className="text-right font-medium text-ink">{entity.fuel_mix_summary}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-line pb-2">
                <dt className="text-muted">技术</dt>
                <dd className="text-right font-medium text-ink">
                  {entity.technology_description}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted">平衡区</dt>
                <dd className="text-right font-medium text-ink">
                  {entity.balancing_authority_code_eia}
                </dd>
              </div>
            </dl>
          )}
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <section className="rounded-md border border-line bg-white/85 p-4 xl:col-span-2">
          <h2 className="text-sm font-semibold text-ink">中文投研摘要</h2>
          <p className="mt-3 text-sm leading-7 text-ink">
            {isUtility ? entity.investment_view : entity.trend_summary}
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
                主要风险
              </h3>
              <ul className="mt-2 space-y-2 text-sm leading-6 text-ink">
                {entity.risks.map((risk) => (
                  <li key={risk}>- {risk}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
                机会点
              </h3>
              <ul className="mt-2 space-y-2 text-sm leading-6 text-ink">
                {entity.opportunities.map((item) => (
                  <li key={item}>- {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="rounded-md border border-line bg-white/85 p-4">
          <h2 className="text-sm font-semibold text-ink">数据来源提示</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">{isUtility ? "PUDL 公司 ID" : "PUDL 电厂 ID"}</dt>
              <dd className="tabular font-medium text-ink">
                {isUtility ? entity.utility_id_pudl : entity.plant_id_pudl}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">{isUtility ? "EIA 公司 ID" : "EIA 电厂 ID"}</dt>
              <dd className="tabular font-medium text-ink">
                {isUtility ? entity.utility_id_eia : entity.plant_id_eia}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">最新年份</dt>
              <dd className="tabular font-medium text-ink">{latest.year}</dd>
            </div>
          </dl>
          <div className="mt-4 space-y-2 border-t border-line pt-4 text-xs leading-5 text-muted">
            {entity.data_notes.map((note) => (
              <p key={note}>{note}</p>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
