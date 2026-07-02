export type DeliveryOffer = {
  id: "starter-brief" | "asset-screen" | "custom-research";
  name: string;
  price: string;
  deliveryTime: string;
  audience: string;
  promise: string;
  customerInputs: string[];
  exampleQuestions: string[];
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
    customerInputs: ["目标公司、电厂或州别", "最关心的 2-3 个问题", "希望用于会前准备、投研初筛还是客户沟通"],
    exampleQuestions: [
      "帮我快速了解 Duke Energy 的发电结构和排放风险。",
      "整理 Turkey Point 核电资产的基础资料和风险点。",
      "用中文说明 Dominion Energy 为什么值得继续跟踪。"
    ],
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
    customerInputs: ["目标区域或市场", "燃料、装机、排放等筛选偏好", "候选对象数量和用途"],
    exampleQuestions: [
      "筛选 Texas 燃气电厂，判断是否适合作为设备客户名单。",
      "找出高排放煤电资产，评估退役和环保支出压力。",
      "围绕数据中心负荷增长，筛一批值得跟踪的公用事业公司。"
    ],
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
    customerInputs: ["明确研究问题", "目标对象或区域范围", "交付格式、会议时间和预算范围"],
    exampleQuestions: [
      "比较 NextEra 和 Duke 的发电结构、排放风险和投资线索。",
      "评估美国东南部公用事业公司受益于负荷增长的路径。",
      "为储能出海团队整理一份美国电力客户开发研究框架。"
    ],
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
    "客户已提供/待确认信息：",
    ...offer.customerInputs.map((item) => `- ${item}`),
    "",
    "初步交付物：",
    ...offer.deliverables.map((item) => `- ${item}`),
    "",
    "下一步：人工确认范围、口径和付款方式。"
  ].join("\n");
}
