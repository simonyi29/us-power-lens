export type DeliveryOffer = {
  id: "starter-brief" | "asset-screen" | "custom-research";
  name: string;
  price: string;
  deliveryTime: string;
  audience: string;
  promise: string;
  deliverables: string[];
  goodFor: string[];
};

export type IntakeDraft = {
  offerId: DeliveryOffer["id"];
  contact: string;
  organization: string;
  target: string;
  question: string;
  deadline: string;
  budget: string;
};

const offers: DeliveryOffer[] = [
  {
    id: "starter-brief",
    name: "中文资料快包",
    price: "¥1,999 起",
    deliveryTime: "48 小时内",
    audience: "适合先验证一个公司、一个州或一类电厂",
    promise: "把英文公开资料整理成中文可读的公司/电厂资料包。",
    deliverables: [
      "1 份 5-8 页中文 PDF",
      "公司/电厂基础指标表",
      "公开来源链接和口径说明",
      "下一步待验证问题清单"
    ],
    goodFor: ["投研初筛", "客户会前准备", "公众号/内部材料素材"]
  },
  {
    id: "asset-screen",
    name: "资产清单筛选",
    price: "¥4,999 起",
    deliveryTime: "3-5 个工作日",
    audience: "适合需要一批候选公司或电厂清单的团队",
    promise: "按州别、燃料、装机、排放和主题问题筛出可跟踪对象。",
    deliverables: [
      "1 份 Excel/CSV 资产清单",
      "10-30 个候选对象中文摘要",
      "筛选逻辑和字段口径",
      "30 分钟交付解读"
    ],
    goodFor: ["出海选区", "设备商客户名单", "并购/投资初筛"]
  },
  {
    id: "custom-research",
    name: "定制研究小单",
    price: "¥12,000 起",
    deliveryTime: "5-10 个工作日",
    audience: "适合已有明确问题、需要可交付结论的机构客户",
    promise: "围绕一个具体问题交付中文研究框架、数据表和可复用图表。",
    deliverables: [
      "1 份 12-20 页中文报告",
      "核心数据表和图表",
      "风险与待验证问题清单",
      "1 次线上解读和 Q&A"
    ],
    goodFor: ["咨询项目支持", "投资主题研究", "客户定制材料"]
  }
];

export function listDeliveryOffers(): DeliveryOffer[] {
  return offers;
}

export function getDeliveryOffer(id: string): DeliveryOffer | undefined {
  return offers.find((offer) => offer.id === id);
}

export function buildIntakeBrief(draft: IntakeDraft): string {
  const offer = getDeliveryOffer(draft.offerId) ?? offers[0];

  return [
    `【美电洞察交付需求】${offer.name}`,
    "",
    `交付包：${offer.name}（${offer.price}，${offer.deliveryTime}）`,
    `联系人：${draft.contact || "待补充"}`,
    `机构/身份：${draft.organization || "待补充"}`,
    `关注对象：${draft.target || "待补充"}`,
    `核心问题：${draft.question || "待补充"}`,
    `期望时间：${draft.deadline || "待沟通"}`,
    `预算范围：${draft.budget || "待沟通"}`,
    "",
    "初步交付物：",
    ...offer.deliverables.map((item) => `- ${item}`),
    "",
    "下一步：人工确认范围、口径和付款方式。"
  ].join("\n");
}
