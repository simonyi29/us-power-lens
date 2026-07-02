import { describe, expect, test } from "vitest";
import {
  buildCompareRows,
  entityTypeLabel,
  formatChineseReportText,
  generateChineseReport,
  getCompareSummary,
  getFeaturedSearchResults,
  getPlantById,
  getUtilityById,
  searchEntities
} from "./data";

describe("PUDL-like mock data access", () => {
  test("searches utilities and plants by English name, Chinese alias, and fuel", () => {
    expect(searchEntities("杜克").map((item) => item.id)).toContain("duke-energy");
    expect(searchEntities("solar").some((item) => item.type === "plant")).toBe(true);
    expect(searchEntities("NextEra")[0]).toMatchObject({
      id: "nextera-energy",
      type: "utility"
    });
  });

  test("returns detail records with PUDL/EIA-shaped identifiers and trend data", () => {
    const utility = getUtilityById("dominion-energy");
    const plant = getPlantById("turkey-point");

    expect(utility?.utility_id_pudl).toBeTypeOf("number");
    expect(utility?.annual_metrics.length).toBeGreaterThanOrEqual(4);
    expect(plant?.plant_id_eia).toBeTypeOf("number");
    expect(plant?.annual_metrics.at(-1)?.co2_tons).toBeGreaterThan(0);
  });

  test("builds comparable metric rows for mixed utilities and plants", () => {
    const rows = buildCompareRows(["utility:nextera-energy", "plant:edwardsport"]);

    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveProperty("capacity_mw");
    expect(rows[1]).toMatchObject({
      type: "plant",
      fuel_mix_summary: "煤气化 / CC"
    });
  });

  test("generates a Chinese investment-style report with risks and data notes", () => {
    const report = generateChineseReport(["utility:nextera-energy", "utility:duke-energy"]);

    expect(report.title).toContain("投研简报");
    expect(report.sections.join("\n")).toContain("数据口径");
    expect(report.bullets.some((bullet) => bullet.includes("CO2"))).toBe(true);
    expect(report.follow_up_questions).toHaveLength(4);
    expect(report.data_disclaimer).toContain("样例数据");
  });

  test("formats a copy-ready Chinese delivery sample from a report", () => {
    const report = generateChineseReport(["utility:nextera-energy"]);
    const text = formatChineseReportText(report);

    expect(text).toContain("中文交付样例");
    expect(text).toContain("核心结论");
    expect(text).toContain("后续调研问题");
    expect(text).toContain(report.data_disclaimer);
  });

  test("summarizes selected comparison rows for sticky workflow summaries", () => {
    const rows = buildCompareRows(["utility:nextera-energy", "plant:edwardsport"]);
    const summary = getCompareSummary(rows);

    expect(summary.count).toBe(2);
    expect(summary.totalCapacityMw).toBe(72698);
    expect(summary.totalGenerationMwh).toBe(235930000);
    expect(summary.totalCo2Tons).toBe(58310000);
    expect(summary.averageCo2IntensityTonPerMwh).toBeCloseTo(0.24715, 5);
  });

  test("labels entity types in Chinese for investor-facing UI", () => {
    expect(entityTypeLabel("utility")).toBe("电力公司");
    expect(entityTypeLabel("plant")).toBe("电厂资产");
    expect(entityTypeLabel("plant", "short")).toBe("电厂");
  });

  test("provides a small set of card-ready featured sample objects", () => {
    const featured = getFeaturedSearchResults();

    expect(featured.length).toBeGreaterThanOrEqual(4);
    expect(featured.length).toBeLessThanOrEqual(5);
    expect(featured.some((item) => item.type === "utility")).toBe(true);
    expect(featured.some((item) => item.type === "plant")).toBe(true);
    expect(featured.every((item) => item.href && item.typed_id)).toBe(true);
  });

  test("keeps visible risks, opportunities, and data notes readable in Chinese", () => {
    const records = [
      getUtilityById("nextera-energy"),
      getUtilityById("duke-energy"),
      getUtilityById("dominion-energy"),
      getPlantById("turkey-point"),
      getPlantById("edwardsport"),
      getPlantById("greensville"),
      getPlantById("babcock-ranch-solar"),
      getPlantById("wheatridge")
    ].filter(Boolean);

    const visibleNotes = records.flatMap((record) => [
      ...record!.data_notes,
      ...record!.risks,
      ...record!.opportunities
    ]);

    expect(visibleNotes.join("\n")).not.toMatch(/[a-z]{3,}/);
  });
});
