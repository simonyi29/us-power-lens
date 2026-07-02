import sample from "../data/power-sample.json";
import type {
  AnnualMetric,
  ChineseReport,
  CompareRow,
  CompareSummary,
  EntityType,
  PlantRecord,
  PowerDataset,
  SearchResult,
  TypedEntityId,
  UtilityRecord
} from "./types";

export const dataset = sample as PowerDataset;

export function listUtilities(): UtilityRecord[] {
  return dataset.utilities;
}

export function listPlants(): PlantRecord[] {
  return dataset.plants;
}

export function getUtilityById(id: string): UtilityRecord | undefined {
  return dataset.utilities.find((utility) => utility.id === id);
}

export function getPlantById(id: string): PlantRecord | undefined {
  return dataset.plants.find((plant) => plant.id === id);
}

export function latestMetric(metrics: AnnualMetric[]): AnnualMetric {
  return metrics[metrics.length - 1];
}

export function previousMetric(metrics: AnnualMetric[]): AnnualMetric | undefined {
  return metrics.length > 1 ? metrics[metrics.length - 2] : undefined;
}

export function percentChange(current: number, previous?: number): number {
  if (!previous) return 0;
  return ((current - previous) / previous) * 100;
}

export function formatNumber(value: number, digits = 0): string {
  return new Intl.NumberFormat("zh-CN", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits
  }).format(value);
}

export function compactNumber(value: number): string {
  return new Intl.NumberFormat("zh-CN", {
    notation: "compact",
    maximumFractionDigits: 1
  }).format(value);
}

export function entityTypeLabel(type: EntityType, variant: "full" | "short" = "full"): string {
  if (type === "utility") return "电力公司";
  return variant === "short" ? "电厂" : "电厂资产";
}

export function getUtilityFuelMixSummary(utility: UtilityRecord): string {
  return utility.fuel_mix
    .slice(0, 3)
    .map((item) => item.zh)
    .join(" / ");
}

export function toSearchResult(entity: UtilityRecord | PlantRecord, type: EntityType): SearchResult {
  if (type === "utility") {
    const utility = entity as UtilityRecord;
    return {
      id: utility.id,
      typed_id: `utility:${utility.id}`,
      type,
      name: utility.name,
      chinese_name: utility.chinese_name,
      subtitle: `${utility.ticker} · ${utility.primary_state} · ${utility.ownership}`,
      href: `/utilities/${utility.id}`,
      capacity_mw: utility.capacity_mw,
      net_generation_mwh: utility.net_generation_mwh,
      co2_tons: utility.co2_tons,
      heat_rate_mmbtu_per_mwh: utility.heat_rate_mmbtu_per_mwh,
      risk_level: utility.risk_level,
      fuel_mix_summary: getUtilityFuelMixSummary(utility),
      trend_summary: utility.trend_summary
    };
  }

  const plant = entity as PlantRecord;
  return {
    id: plant.id,
    typed_id: `plant:${plant.id}`,
    type,
    name: plant.name,
    chinese_name: plant.chinese_name,
    subtitle: `${plant.utility_name} · ${plant.state} · ${plant.energy_source_code_1}`,
    href: `/plants/${plant.id}`,
    capacity_mw: plant.capacity_mw,
    net_generation_mwh: plant.net_generation_mwh,
    co2_tons: plant.co2_tons,
    heat_rate_mmbtu_per_mwh: plant.heat_rate_mmbtu_per_mwh,
    risk_level: plant.risk_level,
    fuel_mix_summary: plant.fuel_mix_summary,
    trend_summary: plant.trend_summary
  };
}

export function listSearchableEntities(): SearchResult[] {
  return [
    ...dataset.utilities.map((utility) => toSearchResult(utility, "utility")),
    ...dataset.plants.map((plant) => toSearchResult(plant, "plant"))
  ];
}

export function getFeaturedSearchResults(): SearchResult[] {
  const featuredIds: TypedEntityId[] = [
    "utility:nextera-energy",
    "utility:duke-energy",
    "plant:turkey-point",
    "plant:edwardsport",
    "plant:greensville"
  ];
  const byId = new Map(listSearchableEntities().map((entity) => [entity.typed_id, entity]));

  return featuredIds
    .map((typedId) => byId.get(typedId))
    .filter((entity): entity is SearchResult => Boolean(entity));
}

export function searchEntities(query: string): SearchResult[] {
  const normalized = query.trim().toLowerCase();
  const entities = listSearchableEntities();

  if (!normalized) {
    return entities.sort((a, b) => b.capacity_mw - a.capacity_mw);
  }

  return entities
    .filter((entity) => {
      const haystack = [
        entity.name,
        entity.chinese_name,
        entity.subtitle,
        entity.fuel_mix_summary,
        entity.trend_summary,
        entity.type
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(normalized);
    })
    .sort((a, b) => b.capacity_mw - a.capacity_mw);
}

export function parseTypedEntityId(typedId: string): { type: EntityType; id: string } | undefined {
  const [type, id] = typedId.split(":");
  if ((type === "utility" || type === "plant") && id) {
    return { type, id };
  }
  return undefined;
}

export function getEntityByTypedId(typedId: string): UtilityRecord | PlantRecord | undefined {
  const parsed = parseTypedEntityId(typedId);
  if (!parsed) return undefined;
  return parsed.type === "utility" ? getUtilityById(parsed.id) : getPlantById(parsed.id);
}

export function buildCompareRows(ids: string[]): CompareRow[] {
  const seen = new Set<string>();

  return ids
    .filter((id): id is TypedEntityId => {
      if (seen.has(id)) return false;
      seen.add(id);
      return Boolean(parseTypedEntityId(id));
    })
    .map((typedId) => {
      const parsed = parseTypedEntityId(typedId);
      const entity = parsed ? getEntityByTypedId(typedId) : undefined;
      if (!parsed || !entity) return undefined;

      const base = toSearchResult(entity, parsed.type);
      const metrics = entity.annual_metrics;
      const latest = latestMetric(metrics);

      return {
        ...base,
        so2_tons: latest.so2_tons,
        nox_tons: latest.nox_tons,
        co2_intensity_ton_per_mwh: latest.net_generation_mwh
          ? latest.co2_tons / latest.net_generation_mwh
          : 0,
        latest_year: latest.year
      };
    })
    .filter((row): row is CompareRow => Boolean(row));
}

export function getCompareSummary(rows: CompareRow[]): CompareSummary {
  const totalCapacityMw = rows.reduce((sum, item) => sum + item.capacity_mw, 0);
  const totalGenerationMwh = rows.reduce((sum, item) => sum + item.net_generation_mwh, 0);
  const totalCo2Tons = rows.reduce((sum, item) => sum + item.co2_tons, 0);

  return {
    count: rows.length,
    totalCapacityMw,
    totalGenerationMwh,
    totalCo2Tons,
    averageCo2IntensityTonPerMwh: totalGenerationMwh ? totalCo2Tons / totalGenerationMwh : 0
  };
}

export function getDashboardMetrics() {
  const utilities = listUtilities();
  const plants = listPlants();
  const totalCapacity = utilities.reduce((sum, item) => sum + item.capacity_mw, 0);
  const totalGeneration = utilities.reduce((sum, item) => sum + item.net_generation_mwh, 0);
  const totalCo2 = utilities.reduce((sum, item) => sum + item.co2_tons, 0);
  const averageHeatRate =
    utilities.reduce((sum, item) => sum + item.heat_rate_mmbtu_per_mwh, 0) / utilities.length;

  return {
    totalCapacity,
    totalGeneration,
    totalCo2,
    averageHeatRate,
    utilityCount: utilities.length,
    plantCount: plants.length,
    asOf: dataset.dataset.as_of
  };
}

export function getPortfolioTrend() {
  const yearMap = new Map<number, AnnualMetric>();

  for (const utility of dataset.utilities) {
    for (const metric of utility.annual_metrics) {
      const existing = yearMap.get(metric.year);
      if (!existing) {
        yearMap.set(metric.year, { ...metric });
        continue;
      }

      existing.capacity_mw += metric.capacity_mw;
      existing.net_generation_mwh += metric.net_generation_mwh;
      existing.co2_tons += metric.co2_tons;
      existing.so2_tons += metric.so2_tons;
      existing.nox_tons += metric.nox_tons;
      existing.heat_rate_mmbtu_per_mwh =
        (existing.heat_rate_mmbtu_per_mwh + metric.heat_rate_mmbtu_per_mwh) / 2;
    }
  }

  return Array.from(yearMap.values()).sort((a, b) => a.year - b.year);
}

export function generateChineseReport(ids: string[]): ChineseReport {
  const fallbackIds = ["utility:nextera-energy", "utility:duke-energy"];
  const entities = buildCompareRows(ids.length ? ids : fallbackIds);
  const rows = entities.length >= 1 ? entities : buildCompareRows(fallbackIds);
  const totalCapacity = rows.reduce((sum, item) => sum + item.capacity_mw, 0);
  const totalGeneration = rows.reduce((sum, item) => sum + item.net_generation_mwh, 0);
  const totalCo2 = rows.reduce((sum, item) => sum + item.co2_tons, 0);
  const averageIntensity = totalGeneration ? totalCo2 / totalGeneration : 0;
  const highestEmitter = rows.reduce((leader, item) =>
    item.co2_tons > leader.co2_tons ? item : leader
  );
  const lowestIntensity = rows.reduce((leader, item) =>
    item.co2_intensity_ton_per_mwh < leader.co2_intensity_ton_per_mwh ? item : leader
  );
  const dataDisclaimer =
    "当前为样例数据，用于展示产品格式和交付方式；正式交付会按客户问题人工核验公开来源，包括 PUDL、EIA、EPA 等数据源，不构成投资建议。";

  return {
    title: "美电洞察投研简报",
    generated_at: new Date().toISOString(),
    scope: rows.map((row) => row.chinese_name).join("、"),
    bullets: [
      `组合装机约 ${formatNumber(totalCapacity)} MW，2024 年净发电量约 ${compactNumber(totalGeneration)} MWh。`,
      `组合 CO2 排放约 ${compactNumber(totalCo2)} 吨，平均强度 ${averageIntensity.toFixed(3)} 吨/MWh。`,
      `${highestEmitter.chinese_name} 是样本内绝对排放主要来源，需优先跟踪燃料成本、退役计划和环保支出。`,
      `${lowestIntensity.chinese_name} 的排放强度最低，低碳容量价值在高负荷和高可再生渗透场景下更突出。`
    ],
    sections: [
      `结论：当前样本显示，美国大型公用事业的核心分化来自燃料结构、负荷增长区域和受监管资本开支回收能力。${rows
        .map((row) => `${row.chinese_name}（${row.fuel_mix_summary}）`)
        .join("；")}。`,
      "催化剂：数据中心负荷、容量市场价格、核电延寿、太阳能加储能项目投运、煤电退役审批，是未来 12-24 个月需要持续跟踪的变量。",
      "风险：利率维持高位会抬升项目融资成本；燃料价格波动和极端天气会影响客户账单；环保与退役负债可能改变自由现金流节奏。",
      "数据口径：本页为样例数据演示，用于说明交付格式；正式交付会核验 PUDL、EIA、EPA 等公开来源，并补充来源链接、时间口径和计算说明。"
    ],
    follow_up_questions: [
      `需要核验 ${highestEmitter.chinese_name} 近三年的燃料成本、退役计划和环保支出节奏。`,
      `需要确认 ${lowestIntensity.chinese_name} 的低碳容量在目标市场中的收益来源和约束条件。`,
      "需要补充所在州监管机制、容量市场规则和数据中心负荷增长证据。",
      "需要把样例指标替换为正式公开来源，并保留来源链接、时间口径和计算说明。"
    ],
    data_disclaimer: dataDisclaimer,
    entities: rows
  };
}

export function formatChineseReportText(report: ChineseReport): string {
  return [
    `【中文交付样例】${report.title}`,
    `生成时间：${new Date(report.generated_at).toLocaleString("zh-CN")}`,
    `范围：${report.scope}`,
    "",
    "核心结论：",
    ...report.bullets.map((bullet, index) => `${index + 1}. ${bullet}`),
    "",
    "对象对比：",
    ...report.entities.map(
      (entity) =>
        `- ${entity.chinese_name}：${entity.fuel_mix_summary}，装机 ${formatNumber(
          entity.capacity_mw
        )} MW，CO2 强度 ${entity.co2_intensity_ton_per_mwh.toFixed(3)} 吨/MWh，风险 ${entity.risk_level}`
    ),
    "",
    "分析段落：",
    ...report.sections,
    "",
    "后续调研问题：",
    ...report.follow_up_questions.map((question, index) => `${index + 1}. ${question}`),
    "",
    "数据口径说明：",
    report.data_disclaimer
  ].join("\n");
}
