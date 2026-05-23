#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");
const agent = require("./agent-core.js");

function parseArgs(argv) {
  const options = {
    node: argv[0] || "help",
    strategyKeywords: agent.DEFAULT_STRATEGY,
    cards: agent.MOCK_CARDS,
    cardIndex: 0,
    json: false,
  };

  for (let index = 1; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--strategy" && argv[index + 1]) {
      options.strategyKeywords = argv[index + 1];
      index += 1;
    } else if (arg === "--cards" && argv[index + 1]) {
      options.cards = JSON.parse(fs.readFileSync(path.resolve(argv[index + 1]), "utf8"));
      index += 1;
    } else if (arg === "--card" && argv[index + 1]) {
      options.cardIndex = Number(argv[index + 1]);
      index += 1;
    } else if (arg === "--json") {
      options.json = true;
    }
  }

  return options;
}

function printHelp() {
  console.log(`Inspect one Strategic Insight Agent node at a time.

Usage:
  node inspect-node.js relevance --card 0
  node inspect-node.js impact --card 0
  node inspect-node.js insights
  node inspect-node.js briefs

Options:
  --strategy  Strategic keywords, separated by comma.
  --cards     JSON file containing an IntelligenceCard[] array.
  --card      Card index for relevance/impact checks. Default: 0.
  --json      Print raw JSON instead of readable summary.
`);
}

function getCard(options) {
  const card = options.cards[options.cardIndex];
  if (!card) {
    throw new Error(`No card found at index ${options.cardIndex}`);
  }
  return card;
}

function printRelevance(analyzed) {
  console.log("节点 1: 战略相关性");
  console.log(`情报卡: ${analyzed.title}`);
  console.log(`地区/主题/业务线: ${analyzed.region} / ${analyzed.topic} / ${analyzed.strategic_vertical}`);
  console.log(`relevance_score: ${analyzed.relevance_score}`);
  console.log(`matched_keywords: ${analyzed.matched_keywords.join(", ") || "none"}`);
  console.log(`reasoning_summary: ${analyzed.reasoning_summary}`);
  console.log(`是否进入深度判断: ${analyzed.relevance_score >= 0.42 ? "是" : "否"}`);
}

function printImpact(analyzed) {
  console.log("节点 2: 风险 / 机会判断");
  console.log(`情报卡: ${analyzed.title}`);
  console.log(`impact_type: ${analyzed.impact_type}`);
  console.log(`impact_score: ${analyzed.impact_score}`);
  console.log(`urgency: ${analyzed.urgency}`);
  console.log(`affected_level: ${analyzed.affected_level.join(", ")}`);
  console.log(`impact_paths: ${analyzed.impact_paths.join(", ")}`);
  console.log("suggested_actions:");
  analyzed.suggested_actions.forEach((action) => console.log(`- ${action}`));
}

function printInsights(result) {
  console.log("节点 3: 洞察聚合");
  result.insights.forEach((insight, index) => {
    console.log(`${index + 1}. ${insight.title}`);
    console.log(`   type=${insight.impact_type}, impact=${insight.impact_score}, urgency=${insight.urgency}`);
    console.log(`   evidence=${insight.combined_evidence}`);
    console.log(`   source_cards=${insight.source_cards.map((card) => card.primary_source_id).join(", ")}`);
    console.log(`   raw_sources=${insight.source_ids.join(", ")}`);
  });
}

function printBriefs(result) {
  console.log("节点 3: ABC 分层简报");
  ["A", "B", "C"].forEach((level) => {
    console.log(`\n${level}层:`);
    result.briefs[level].forEach((brief, index) => {
      console.log(`${index + 1}. ${brief.title}`);
      console.log(`   ${brief.focus || brief.business_impact || brief.local_signal}`);
      console.log(`   来源情报卡: ${brief.source_cards.map((card) => card.primary_source_id).join(", ")}`);
    });
  });
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.node === "help" || options.node === "--help") {
    printHelp();
    return;
  }

  if (options.node === "relevance" || options.node === "impact") {
    const analyzed = agent.analyzeCard(getCard(options), agent.parseStrategyKeywords(options.strategyKeywords));
    if (options.json) {
      console.log(JSON.stringify(analyzed, null, 2));
      return;
    }
    if (options.node === "relevance") printRelevance(analyzed);
    if (options.node === "impact") printImpact(analyzed);
    return;
  }

  const result = agent.runPipeline({
    strategyKeywords: options.strategyKeywords,
    cards: options.cards,
  });

  if (options.json) {
    const payload = options.node === "insights" ? result.insights : options.node === "briefs" ? result.briefs : result;
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  if (options.node === "insights") {
    printInsights(result);
    return;
  }
  if (options.node === "briefs") {
    printBriefs(result);
    return;
  }

  printHelp();
}

main();
