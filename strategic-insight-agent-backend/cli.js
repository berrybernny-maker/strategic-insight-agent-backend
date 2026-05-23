#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");
const agent = require("./agent-core.js");

function parseArgs(argv) {
  const options = {
    strategyKeywords: agent.DEFAULT_STRATEGY,
    cards: agent.MOCK_CARDS,
    output: "summary",
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--strategy" && argv[index + 1]) {
      options.strategyKeywords = argv[index + 1];
      index += 1;
    } else if (arg === "--cards" && argv[index + 1]) {
      const filePath = path.resolve(argv[index + 1]);
      options.cards = JSON.parse(fs.readFileSync(filePath, "utf8"));
      index += 1;
    } else if (arg === "--json") {
      options.output = "json";
    } else if (arg === "--help") {
      printHelp();
      process.exit(0);
    }
  }

  return options;
}

function printHelp() {
  console.log(`Strategic Insight Agent CLI

Usage:
  node cli.js
  node cli.js --strategy "年轻人消费, ESG"
  node cli.js --cards ./cards.json --json

Options:
  --strategy  Comma-separated strategic keywords.
  --cards     JSON file containing an IntelligenceCard[] array.
  --json      Print the full pipeline JSON.
  --help      Show this help.
`);
}

function printSummary(result) {
  console.log("战略洞察 Agent pipeline completed.\n");
  console.log("Metrics:");
  console.log(`- 情报卡: ${result.metrics.card_count}`);
  console.log(`- 进入深度判断: ${result.metrics.relevant_count}`);
  console.log(`- 风险: ${result.metrics.risk_count}`);
  console.log(`- 机会: ${result.metrics.opportunity_count}`);
  console.log(`- 观察: ${result.metrics.watch_count}`);

  console.log("\nTop insights:");
  result.insights.slice(0, 5).forEach((insight, index) => {
    console.log(`${index + 1}. ${insight.title}`);
    console.log(`   ${insight.impact_type} | impact ${insight.impact_score} | sources ${insight.source_ids.length}`);
    console.log(`   情报卡: ${insight.source_cards.map((card) => card.primary_source_id).join(", ")}`);
  });

  console.log("\nABC brief counts:");
  console.log(`- A层: ${result.briefs.A.length}`);
  console.log(`- B层: ${result.briefs.B.length}`);
  console.log(`- C层: ${result.briefs.C.length}`);
}

const options = parseArgs(process.argv.slice(2));
const result = agent.runPipeline(options);

if (options.output === "json") {
  console.log(JSON.stringify(result, null, 2));
} else {
  printSummary(result);
}
