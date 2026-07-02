# 美电洞察 US Power Lens

面向中文能源投研和咨询用户的美国电力最小可卖交付 MVP。当前优先验证付费：先卖中文资料包、资产清单筛选和定制研究小单，再逐步产品化为数据 SaaS。

## 启动

```bash
npm install
npm run dev
```

默认开发地址：

```text
http://localhost:3000
```

当前本地演示通常运行在：

```text
http://127.0.0.1:3001
```

验证：

```bash
npm test
npm run build
```

## 当前范围

- 首页交付台：选择交付包、填写客户需求、生成可复制 Brief。
- 询单接口：`POST /api/intake`，记录到 `data/intake-leads.jsonl`，方便人工跟进和收款。
- 首页搜索工作台：搜索 utility / plant / 燃料 / 州别。
- Utility 详情页：`/utilities/[id]`。
- Plant 详情页：`/plants/[id]`。
- 对比页：`/compare`，支持勾选多个对象并查看规模、发电、排放强度。
- 中文报告页：`/report`，根据已选对象生成投研风格摘要。
- API 预留形状：
  - `GET /api/search?q=duke`
  - `GET /api/utilities/[id]`
  - `GET /api/plants/[id]`
  - `GET /api/compare?ids=utility:nextera-energy,plant:edwardsport`
  - `POST /api/compare` with `{ "ids": ["utility:nextera-energy"] }`
  - `GET /api/report?ids=utility:nextera-energy,utility:duke-energy`
  - `POST /api/report` with `{ "ids": ["utility:nextera-energy"] }`
  - `POST /api/intake` with `{ "offerId": "asset-screen", "contact": "微信...", "target": "PJM..." }`

## 变现路径

第一版不接在线支付，先走人工收款和人工交付：

1. 把首页交付台给潜在客户看，或直接把生成的 Brief 发给客户确认。
2. 先卖三个清晰小单：`中文资料快包`、`资产清单筛选`、`定制研究小单`。
3. 客户确认范围后，通过微信/转账收款。
4. 用当前搜索、对比、报告页面作为内部交付模板，补充真实公开来源和人工判断。
5. 积累 5-10 个真实付费问题后，再决定哪些数据字段值得自动化。

## 数据说明

当前产品能力演示使用 `data/power-sample.json` 中的静态 mock 数据，字段有意贴近 PUDL / EIA / EPA CEMS 常见口径：

- `utility_id_pudl`
- `utility_id_eia`
- `plant_id_pudl`
- `plant_id_eia`
- `net_generation_mwh`
- `capacity_mw`
- `co2_tons`
- `so2_tons`
- `nox_tons`
- `heat_rate_mmbtu_per_mwh`
- `energy_source_code_1`

样例 utilities：

- NextEra Energy
- Duke Energy
- Dominion Energy

样例 plants：

- Turkey Point
- Edwardsport IGCC
- Greensville County Power Station
- Babcock Ranch Solar Energy Center
- Wheatridge Renewable Energy Facility

数值仅用于产品体验验证，不可作为真实投研结论。真实付费交付需要人工确认数据来源、时间口径和客户问题。

## 后续接 PUDL 的路径

1. 用 DuckDB 读取 PUDL Parquet / S3 数据，先建立 utility、plant、generation、emissions 的宽表视图。
2. 将 `lib/data.ts` 的静态 JSON 查询替换为服务端查询函数，保持当前返回类型不变。
3. 为 `/api/search` 增加全文索引或 DuckDB FTS 辅助表。
4. 为详情页补充 plant-generator、fuel receipts、CEMS hourly emissions 的 drill-down。
5. 将 `/api/report` 从模板摘要升级为 LLM 生成，并保留数据引用与口径说明。

## 参考项目

后续产品和数据架构参考见 [`docs/reference-projects.md`](docs/reference-projects.md)。这份文档记录了 PUDL Data Viewer、GridStatus、Electricity Maps、OWID Energy Data、Open Grid Emissions 和 Magda 对 US Power Lens 的借鉴点。
