import Link from "next/link";
import { ArrowUpRight, HandCoins } from "lucide-react";
import { DeliveryWorkspace } from "@/components/delivery-workspace";
import { MetricCard } from "@/components/metric-card";
import { SearchWorkspace } from "@/components/search-workspace";
import { TrendChart } from "@/components/trend-chart";
import {
  compactNumber,
  formatNumber,
  getDashboardMetrics,
  getPortfolioTrend,
  listPlants,
  listSearchableEntities,
  listUtilities
} from "@/lib/data";
import { listDeliveryOffers } from "@/lib/offers";

export default function HomePage() {
  const dashboard = getDashboardMetrics();
  const portfolioTrend = getPortfolioTrend();
  const entities = listSearchableEntities();
  const utilities = listUtilities();
  const plants = listPlants();
  const offers = listDeliveryOffers();

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 border-b border-line pb-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-muted">
            <HandCoins className="size-4" aria-hidden="true" />
            人工交付优先 · 今天可发询单
          </div>
          <h1 className="mt-3 text-2xl font-semibold text-ink sm:text-3xl">
            美国电力资料包与资产初筛交付台
          </h1>
          <p className="mt-2 max-w-4xl text-sm leading-6 text-muted">
            先卖中文资料包和资产清单，不先等完整数据库。客户选交付包、填写问题、生成可复制 Brief，付款和数据口径由你人工确认。
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/compare"
            className="inline-flex h-10 items-center gap-2 rounded-md border border-line bg-white px-3 text-sm font-medium text-ink hover:border-accent hover:text-accent"
          >
            打开对比
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
          <Link
            href="/report"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-3 text-sm font-medium text-white hover:bg-[#0e5a52]"
          >
            生成报告
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <DeliveryWorkspace offers={offers} />

      <section className="border-t border-line pt-5">
        <div className="flex flex-col gap-2 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
              能力演示 · mock 数据 · {dashboard.asOf}
            </div>
            <h2 className="mt-2 text-lg font-semibold text-ink">交付时可复用的搜索和报告组件</h2>
          </div>
          <p className="max-w-2xl text-sm leading-6 text-muted">
            下面仍是静态样例数据，用来展示你能交付哪些字段、图表和中文结论；真实客户单独确认范围后再人工补充数据来源。
          </p>
        </div>
      </section>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="样本装机"
          value={`${formatNumber(dashboard.totalCapacity)} MW`}
          hint={`${dashboard.utilityCount} 家 utility 聚合`}
        />
        <MetricCard
          label="样本发电量"
          value={compactNumber(dashboard.totalGeneration)}
          hint="2024 年净发电量"
          tone="good"
        />
        <MetricCard
          label="CO2 排放"
          value={`${compactNumber(dashboard.totalCo2)} 吨`}
          hint="utility 级年度排放"
          tone="risk"
        />
        <MetricCard
          label="平均热耗率"
          value={dashboard.averageHeatRate.toFixed(1)}
          hint="MMBtu / MWh"
        />
      </div>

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

      <section className="rounded-md border border-line bg-white/90">
        <div className="border-b border-line p-4">
          <h2 className="text-sm font-semibold text-ink">电力公司快照</h2>
        </div>
        <div className="grid divide-y divide-line xl:grid-cols-3 xl:divide-x xl:divide-y-0">
          {utilities.map((utility) => (
            <Link
              key={utility.id}
              href={`/utilities/${utility.id}`}
              className="block p-4 transition hover:bg-[#f8faf6]"
            >
              <div className="text-sm font-semibold text-ink">{utility.chinese_name}</div>
              <div className="mt-1 text-xs text-muted">
                {utility.ticker} · {utility.primary_state} · 风险 {utility.risk_level}
              </div>
              <p className="mt-3 text-sm leading-6 text-muted">{utility.summary}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
