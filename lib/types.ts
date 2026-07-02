export type AnnualMetric = {
  year: number;
  capacity_mw: number;
  net_generation_mwh: number;
  co2_tons: number;
  so2_tons: number;
  nox_tons: number;
  heat_rate_mmbtu_per_mwh: number;
};

export type FuelMixItem = {
  fuel: string;
  zh: string;
  share: number;
  capacity_mw: number;
};

export type UtilityRecord = {
  id: string;
  utility_id_pudl: number;
  utility_id_eia: number;
  name: string;
  chinese_name: string;
  ticker: string;
  primary_state: string;
  region: string;
  service_territory: string;
  ownership: string;
  risk_level: string;
  capacity_mw: number;
  net_generation_mwh: number;
  co2_tons: number;
  so2_tons: number;
  nox_tons: number;
  heat_rate_mmbtu_per_mwh: number;
  summary: string;
  trend_summary: string;
  investment_view: string;
  fuel_mix: FuelMixItem[];
  annual_metrics: AnnualMetric[];
  data_notes: string[];
  risks: string[];
  opportunities: string[];
};

export type PlantRecord = {
  id: string;
  plant_id_pudl: number;
  plant_id_eia: number;
  utility_id_pudl: number;
  utility_id_eia: number;
  utility_name: string;
  name: string;
  chinese_name: string;
  state: string;
  balancing_authority_code_eia: string;
  primary_fuel: string;
  energy_source_code_1: string;
  fuel_mix_summary: string;
  technology_description: string;
  capacity_mw: number;
  net_generation_mwh: number;
  co2_tons: number;
  so2_tons: number;
  nox_tons: number;
  heat_rate_mmbtu_per_mwh: number;
  risk_level: string;
  summary: string;
  trend_summary: string;
  annual_metrics: AnnualMetric[];
  data_notes: string[];
  risks: string[];
  opportunities: string[];
};

export type PowerDataset = {
  dataset: {
    as_of: string;
    currency: string;
    sources: string[];
    note: string;
  };
  utilities: UtilityRecord[];
  plants: PlantRecord[];
};

export type EntityType = "utility" | "plant";

export type TypedEntityId = `${EntityType}:${string}`;

export type SearchResult = {
  id: string;
  typed_id: TypedEntityId;
  type: EntityType;
  name: string;
  chinese_name: string;
  subtitle: string;
  href: string;
  capacity_mw: number;
  net_generation_mwh: number;
  co2_tons: number;
  heat_rate_mmbtu_per_mwh: number;
  risk_level: string;
  fuel_mix_summary: string;
  trend_summary: string;
};

export type CompareRow = SearchResult & {
  so2_tons: number;
  nox_tons: number;
  co2_intensity_ton_per_mwh: number;
  latest_year: number;
};

export type CompareSummary = {
  count: number;
  totalCapacityMw: number;
  totalGenerationMwh: number;
  totalCo2Tons: number;
  averageCo2IntensityTonPerMwh: number;
};

export type ChineseReport = {
  title: string;
  generated_at: string;
  scope: string;
  bullets: string[];
  sections: string[];
  follow_up_questions: string[];
  data_disclaimer: string;
  entities: CompareRow[];
};
