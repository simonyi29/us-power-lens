import Link from "next/link";
import { ArrowUpRight, FlaskConical } from "lucide-react";
import { SearchWorkspace } from "@/components/search-workspace";
import { TrendChart } from "@/components/trend-chart";
import {
  formatNumber,
  getDashboardMetrics,
  getFeaturedSearchResults,
  getPortfolioTrend,
  listPlants
} from "@/lib/data";

export default function SamplesPage() {
  const dashboard = getDashboardMetrics();
  const portfolioTrend = getPortfolioTrend();
  const entities = getFeaturedSearchResults();
  const plants = listPlants();

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 border-b border-line pb-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-muted">
            <FlaskConical className="size-4" aria-hidden="true" />
            样例数据演示 · 正式交付人工核验 · {dashboard.asOf}
          </div>
          <h1 className="mt-3 text-2xl font-semibold text-ink sm:text-3xl">
            看看样例对象
          </h1>
          <p className="mt-2 max-w-4xl text-sm leading-6 text-muted">
            这里先放少量代表公司和电厂，帮助客户理解交付字段、图表和中文结论。正式交付会按客户问题扩展范围，并人工核验公开来源。
          </p>
        </div>
        <Link
          href="/#delivery-workspace"
          className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-3 text-sm font-medium text-white hover:bg-[#0e5a52]"
        >
          回到交付台
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      </header>

      <SearchWorkspace entities={entities} />

      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <TrendChart
          data={portfolioTrend}
          title="样本组合趋势"
          subtitle="三家 utility 聚合后的装机、发电和 CO2 排放路径。"
        />

        <section className="rounded-md border border-line bg-white/90">
          <div className="border-b border-line p-4">
            <h2 className="text-sm font-semibold text-ink">代表电厂</h2>
            <p className="mt-1 text-xs text-muted">覆盖核电、煤气化、燃气、太阳能、风光储。</p>
          </div>
          <div className="divide-y divide-line">
            {plants.map((plant) => (
              <Link
                key={plant.id}
                href={`/plants/${plant.id}`}
                className="block px-4 py-3 transition hover:bg-[#f8faf6]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-ink">
                      {plant.chinese_name}
                    </div>
                    <div className="mt-1 truncate text-xs text-muted">
                      {plant.utility_name} · {plant.fuel_mix_summary}
                    </div>
                  </div>
                  <div className="tabular shrink-0 text-right text-xs text-muted">
                    {formatNumber(plant.capacity_mw)} MW
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>

    </div>
  );
}
