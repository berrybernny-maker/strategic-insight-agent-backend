const assert = require("node:assert/strict");
const agent = require("../agent-core.js");

const result = agent.runPipeline({
  strategyKeywords: "年轻人消费, ESG, 实验室钻石, 海外零售渠道",
  cards: agent.MOCK_CARDS,
});

assert.equal(result.metrics.card_count, 10, "should load all mock intelligence cards");
assert.ok(result.metrics.relevant_count >= 7, "should identify strategic relevance separately from collection importance");
assert.ok(result.metrics.risk_count >= 1, "should classify at least one risk");
assert.ok(result.metrics.opportunity_count >= 1, "should classify at least one opportunity");

const groupedInsight = result.insights.find((item) => item.insight_id === "me_gold_retail_expansion_2026_q2");
assert.ok(groupedInsight, "should aggregate cards by canonical_event_key");
assert.ok(groupedInsight.cards.length >= 2, "should keep linked source cards on aggregated insight");

const sampleCard = result.cards[0];
assert.equal(sampleCard.importance_score, 0.6, "should preserve collection layer importance_score");
assert.ok("relevance_score" in sampleCard, "should add strategy relevance score");
assert.ok("impact_score" in sampleCard, "should add impact score");

assert.ok(result.briefs.A.every((item) => !item.todo), "A-level brief should stay focused on strategic impact");
assert.ok(result.briefs.B.some((item) => item.todo && item.todo.length), "B-level brief should include suggested todos");
assert.ok(result.briefs.C.some((item) => item.todo && item.todo.length), "C-level brief should include local suggested todos");
assert.ok(result.briefs.B.every((item) => item.source_cards && item.source_cards.length), "brief cards should show source intelligence cards");
assert.ok(result.briefs.B.every((item) => item.source_ids && item.source_ids.length), "brief cards should show raw source ids");
assert.ok(result.insights.every((item) => !item.title.includes(" / ")), "insight title should be a conclusion, not only labels");

assert.equal(result.strategy_map.length, result.insights.length, "strategy map should expose one node per aggregated insight");
assert.ok(result.strategy_map.every((node) => ["red", "green", "gray"].includes(node.color)), "strategy map should use agreed colors");

console.log("All strategic insight agent tests passed.");
