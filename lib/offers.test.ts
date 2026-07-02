import { describe, expect, test } from "vitest";
import { buildIntakeBrief, listDeliveryOffers } from "./offers";

describe("paid delivery offers", () => {
  test("defines a minimal set of sellable research delivery packages", () => {
    const offers = listDeliveryOffers();

    expect(offers).toHaveLength(3);
    expect(offers[0]).toMatchObject({
      id: "starter-brief",
      name: "中文资料快包",
      price: "¥1,999 起"
    });
    expect(offers.every((offer) => offer.deliverables.length >= 3)).toBe(true);
    expect(offers.every((offer) => offer.customerInputs.length >= 2)).toBe(true);
    expect(offers.every((offer) => offer.exampleQuestions.length >= 3)).toBe(true);
  });

  test("builds a copy-ready intake brief for manual payment and delivery", () => {
    const brief = buildIntakeBrief({
      offerId: "asset-screen",
      contact: "微信 uspower",
      organization: "某储能出海团队",
      target: "PJM 数据中心负荷相关电力公司",
      question: "想知道哪些公司和燃气电厂值得优先跟踪",
      deadline: "本周五",
      budget: "¥5,000-¥10,000"
    });

    expect(brief).toContain("资产清单筛选");
    expect(brief).toContain("微信 uspower");
    expect(brief).toContain("本周五");
    expect(brief).toContain("下一步：人工确认范围、口径和付款方式。");
  });
});
