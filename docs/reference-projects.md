# US Power Lens 参考项目

这份文档记录适合借鉴到 US Power Lens 的开源项目。重点不是复制代码，而是学习数据入口、产品表达、商业定位和后续扩展路径。

## 直接参考

### PUDL Data Viewer / eel-hole

- 仓库：https://github.com/catalyst-cooperative/eel-hole
- 价值：这是 Catalyst Cooperative 给 PUDL 数据做的 Web 查看器，最贴近 US Power Lens 的底层数据。
- 可借鉴点：表格预览、筛选、下载、数据来源说明、DuckDB/S3 查询方式。
- 用法建议：US Power Lens 不要照搬它的“数据库浏览器”形态，而是在它上面加中文投研对象页、对比页和报告页。

### PUDL

- 仓库：https://github.com/catalyst-cooperative/pudl
- 价值：美国能源数据清洗管道，提供 EIA、FERC、EPA 等分析就绪数据。
- 可借鉴点：数据字段口径、utility/plant ID 映射、Parquet/SQLite 输出、数据文档写法。
- 用法建议：MVP 阶段继续使用 mock 数据；付费验证成立后，再用 DuckDB 读取 PUDL S3 数据替换静态 JSON。

### GridStatus

- 仓库：https://github.com/gridstatus/gridstatus
- 官网：https://www.gridstatus.io/
- 价值：美国和加拿大 ISO 电力市场数据统一 API，覆盖供需、价格、燃料结构等数据。
- 可借鉴点：把复杂能源数据封装成一致 API，并围绕数据访问做商业化。
- 用法建议：US Power Lens 后续可以把 GridStatus 当作实时市场数据扩展，但第一版先不要接入。

### Electricity Maps

- 仓库：https://github.com/electricitymaps/electricitymaps-contrib
- 文档：https://app.electricitymaps.com/docs
- 价值：电力结构、碳强度、地图和时间序列表达做得非常清楚。
- 可借鉴点：电力结构颜色体系、区域碳强度指标、时间序列解释、数据可信度提示。
- 用法建议：学习它的表达层，不把 US Power Lens 做成实时全球地图；我们的重点仍是美国资产投研。

## 数据说明参考

### Our World in Data Energy Data

- 仓库：https://github.com/owid/energy-data
- 价值：能源指标整理得清楚，字段、单位、时间范围都适合非技术用户理解。
- 可借鉴点：指标命名、数据字典、下载说明、面向公众的解释方式。
- 用法建议：US Power Lens 的每个指标都应该有“中文解释、单位、来源、注意事项”。

### Open Grid Emissions

- 仓库：https://github.com/singularity-energy/open-grid-emissions
- 价值：电网排放数据和方法论，适合补强碳排分析。
- 可借鉴点：排放因子、区域电网口径、方法论说明。
- 用法建议：后续做排放报告时参考它的方法论；MVP 只展示样例排放指标，不给正式投资结论。

## 架构参考

### Magda

- 仓库：https://github.com/magda-io/magda
- 价值：开源数据目录系统，用于组织内部或开放数据门户的数据资产检索。
- 可借鉴点：元数据登记、数据源聚合、搜索、权限、质量检查。
- 用法建议：Magda 太重，不适合 MVP。等 US Power Lens 数据源扩展到 PUDL、GridStatus、EIA API、EPA、公司财报、天气数据之后，再参考它的数据目录层。

## 设计原则

US Power Lens 第一阶段要做“投研工具”，不是“数据仓库浏览器”。用户进入页面后应该先看到对象、指标、趋势和中文结论，而不是先理解表名和字段名。

优先级：

1. 先参考 eel-hole 和 PUDL，保证数据口径贴近真实来源。
2. 再参考 GridStatus，理解能源数据平台怎么做 API 和商业化。
3. 视觉表达参考 Electricity Maps，尤其是燃料结构、排放和趋势图。
4. 指标解释参考 Our World in Data，让中文用户不需要读英文数据文档也能理解。
5. Magda 只作为后期多数据源架构参考，不进入 MVP。

## 下一步

- 在 README 中链接本文档。
- 为当前 mock 数据补一列 `source_note`，让每个指标能显示“样例数据，字段贴近 PUDL/EIA/EPA 口径”。
- 将详情页的数据来源说明从静态文字升级为按指标展示。
- 等有真实付费问题后，再决定优先接 PUDL 的哪些表。
