# 战略洞察 Agent Demo

这是一个零依赖后端 Demo，用于演示战略洞察 Agent 板块：

1. 接收外部信息源情报卡。
2. 计算战略相关性 `relevance_score`。
3. 判断风险 / 机会 / 观察。
4. 聚合多源事件生成洞察。
5. 输出 A/B/C 分层简报和战略地图数据。

## 后端运行

命令行测试：

```bash
node cli.js
node cli.js --strategy "年轻人消费, ESG, 实验室钻石" --json
```

启动 API 服务：

```bash
node server.js
```

接口：

- `GET /health`
- `GET /mock-cards`
- `POST /analyze`

请求示例：

```bash
curl -X POST http://127.0.0.1:8787/analyze \
  -H "Content-Type: application/json" \
  -d '{"strategy_keywords":["年轻人消费","ESG","实验室钻石","海外零售渠道"]}'
```

`index.html` 只是可选调试页面，不是你的主要交付边界。

核心逻辑在 `agent-core.js`，页面渲染在 `app.js`。后续如果外部信息源同学提供 MCP Tool，只需要把 `agent.MOCK_CARDS` 替换成 MCP Tool 返回的同构情报卡数组。

## 测试

```bash
node tests/run-tests.js
node tests/api-tests.js
```

## 分节点检查

查看单张情报卡与战略关键词的相关性：

```bash
node inspect-node.js relevance --card 0 --strategy "年轻人消费, ESG, 实验室钻石, 海外零售渠道"
```

查看同一张情报卡的风险 / 机会判断：

```bash
node inspect-node.js impact --card 0 --strategy "年轻人消费, ESG, 实验室钻石, 海外零售渠道"
```

查看聚合洞察：

```bash
node inspect-node.js insights
```

查看 ABC 分层简报：

```bash
node inspect-node.js briefs
```

## 当前输入契约

情报卡字段包含：

- `region`
- `topic`
- `strategic_vertical`
- `canonical_event_key`
- `primary_source_id`
- `supporting_source_ids`
- `source_count`
- `importance_score`
- `confidence_score`
- `title`
- `summary`
- `evidence_url`

其中 `importance_score` 和 `confidence_score` 保留为采集层分数；本模块新增 `relevance_score`、`impact_score`、`impact_type`、`urgency`、`affected_level`、`reasoning_summary` 和 `suggested_actions`。
