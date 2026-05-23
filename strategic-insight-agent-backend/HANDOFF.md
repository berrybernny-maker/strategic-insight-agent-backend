# 战略洞察 Agent 后端交接说明

这份交接说明面向同组小伙伴，说明本模块负责什么、怎么运行、怎么接入、怎么测试。

## 1. 模块定位

本模块是“战略洞察 Agent”后端原型，不负责外部信息抓取，也不负责最终前端页面。

它接收外部信息源同学提供的情报卡 `IntelligenceCard[]`，完成三件事：

1. 计算外部情报与集团战略关键词的战略相关性。
2. 判断该情报是风险、机会，还是观察项。
3. 聚合同类事件，输出 A/B/C 分层简报和战略地图数据。

## 2. 交付文件

核心后端文件：

- `agent-core.js`  
  核心 Agent pipeline。包含 mock 情报卡、战略相关性评分、风险/机会判断、洞察聚合、ABC 简报、战略地图输出。

- `server.js`  
  后端 API 服务。前端同学或集成同学主要调用这里的 `POST /analyze`。

- `cli.js`  
  命令行跑完整 pipeline，用于快速确认模块能不能跑通。

- `inspect-node.js`  
  分节点测试工具。可以单独看战略相关性、风险机会判断、洞察聚合、ABC 简报。

测试文件：

- `tests/run-tests.js`  
  核心逻辑测试。

- `tests/api-tests.js`  
  API 测试。

说明文件：

- `README.md`  
  运行、接口、测试、输入契约概览。

- `SCORING_RULES.md`  
  所有评分、阈值、判断标准的详细解释。

可选调试页面：

- `index.html`
- `app.js`
- `styles.css`

这三个文件只是为了本地可视化调试，不是本模块的主要交付边界。

## 3. 运行环境

只需要 Node.js，不需要安装 npm 依赖。

建议版本：

```bash
node --version
```

Node 18+ 即可。

## 4. 快速运行

进入项目目录：

```bash
cd /Users/fuziyue/Desktop/企业agent
```

跑完整 pipeline：

```bash
node cli.js
```

输出会包含：

- 情报卡数量
- 进入深度判断数量
- 风险 / 机会 / 观察数量
- Top insights
- A/B/C 简报数量

输出完整 JSON：

```bash
node cli.js --json
```

指定战略关键词：

```bash
node cli.js --strategy "年轻人消费, ESG, 实验室钻石, 海外零售渠道"
```

## 5. API 服务

启动服务：

```bash
node server.js
```

默认地址：

```text
http://127.0.0.1:8787
```

接口列表：

| 方法 | 路径 | 用途 |
|---|---|---|
| `GET` | `/health` | 健康检查 |
| `GET` | `/mock-cards` | 查看内置 mock 情报卡 |
| `POST` | `/analyze` | 跑战略洞察分析 |

请求示例：

```bash
curl -X POST http://127.0.0.1:8787/analyze \
  -H "Content-Type: application/json" \
  -d '{"strategy_keywords":["年轻人消费","ESG","实验室钻石","海外零售渠道"]}'
```

## 6. 输入契约

`POST /analyze` 支持：

```json
{
  "strategy_keywords": ["年轻人消费", "ESG", "实验室钻石", "海外零售渠道"],
  "cards": []
}
```

如果不传 `cards`，系统会使用内置 mock 情报卡。

每张情报卡字段：

```json
{
  "region": "middle_east",
  "topic": "competition",
  "strategic_vertical": "overseas_retail_channels",
  "canonical_event_key": "me_gold_retail_expansion_2026_q2",
  "primary_source_id": "raw_me_001",
  "supporting_source_ids": ["raw_me_002", "raw_me_003"],
  "source_count": 3,
  "importance_score": 0.6,
  "confidence_score": 0.78,
  "title": "中东本地金饰零售商加速开设年轻化门店",
  "summary": "多家中东金饰零售商在购物中心和社交平台同步推出轻量化金饰系列...",
  "evidence_url": "mock://raw_me_001"
}
```

重要说明：

- `importance_score` 和 `confidence_score` 是采集层给出的分数，本模块不会覆盖。
- 本模块新增 `relevance_score`、`impact_score`、`impact_type`、`urgency`、`affected_level` 等字段。
- `canonical_event_key` 用于多情报卡聚合，建议信息源同学尽量稳定提供。
- `title` 和 `summary` 很重要，缺少它们会显著影响洞察质量。

## 7. 输出结构

`POST /analyze` 返回：

```json
{
  "strategy_keywords": [],
  "generated_at": "2026-05-23T00:00:00.000Z",
  "cards": [],
  "insights": [],
  "briefs": {
    "A": [],
    "B": [],
    "C": []
  },
  "strategy_map": [],
  "metrics": {}
}
```

前端同学主要使用：

- `cards`：每张情报卡的打分与判断结果。
- `insights`：聚合后的洞察。
- `briefs.A / briefs.B / briefs.C`：分层简报。
- `strategy_map`：战略地图节点数据。
- `metrics`：总览统计。

## 8. 分节点测试

节点 1：战略相关性

```bash
node inspect-node.js relevance --card 0 --strategy "年轻人消费, ESG, 实验室钻石, 海外零售渠道"
```

重点看：

- `relevance_score`
- `matched_keywords`
- `是否进入深度判断`

节点 2：风险 / 机会判断

```bash
node inspect-node.js impact --card 0 --strategy "年轻人消费, ESG, 实验室钻石, 海外零售渠道"
```

重点看：

- `impact_type`
- `impact_score`
- `urgency`
- `affected_level`
- `impact_paths`

节点 3：洞察聚合

```bash
node inspect-node.js insights
```

重点看：

- 洞察标题是否是结论句。
- `source_cards` 是否说明来自哪些情报卡。
- `raw_sources` 是否说明关联哪些原始来源。

ABC 分层简报：

```bash
node inspect-node.js briefs
```

## 9. 自动测试

核心逻辑测试：

```bash
node tests/run-tests.js
```

API 测试：

```bash
node tests/api-tests.js
```

如果本地环境限制端口监听，API 测试可能需要在允许本地端口的环境中运行。

## 10. 与外部信息源同学对接

当前系统内置了 10 张 mock 情报卡。真实接入时，只需要把同伴 MCP Tool 返回的情报卡数组传给 `POST /analyze` 的 `cards` 字段。

对接时请确认：

1. MCP Tool 是否稳定返回 `canonical_event_key`。
2. 是否有 `title` 和 `summary`。
3. `primary_source_id` 与 `supporting_source_ids` 是否能追溯到 raw source。
4. `confidence_score` 的取值范围是否为 `0 - 1`。
5. `importance_score` 的取值范围是否为 `0 - 1`。

## 11. 后续最值得改的地方

详细规则见 `SCORING_RULES.md`。优先改：

1. `STRATEGY_EXPANSION`：战略关键词扩展。
2. `IMPACT_PATHS`：风险 / 机会词典。
3. `relevance_score` 公式：相关性打分权重。
4. `impact_score` 公式：影响分权重。
5. `buildInsightTitle()`：洞察标题模板。
