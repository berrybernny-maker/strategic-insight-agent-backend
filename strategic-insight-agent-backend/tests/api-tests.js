const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");

const PORT = 8799;
const server = spawn(process.execPath, ["server.js"], {
  cwd: process.cwd(),
  env: { ...process.env, PORT: String(PORT) },
  stdio: ["ignore", "pipe", "pipe"],
});

function waitForServer() {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("server did not start in time")), 5000);
    server.stdout.on("data", (chunk) => {
      if (String(chunk).includes("Strategic Insight Agent API listening")) {
        clearTimeout(timeout);
        resolve();
      }
    });
    server.stderr.on("data", (chunk) => {
      reject(new Error(String(chunk)));
    });
  });
}

async function request(path, options) {
  const response = await fetch(`http://127.0.0.1:${PORT}${path}`, options);
  const json = await response.json();
  return { response, json };
}

(async () => {
  try {
    await waitForServer();

    const health = await request("/health");
    assert.equal(health.response.status, 200);
    assert.equal(health.json.ok, true);

    const analyze = await request("/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        strategy_keywords: ["年轻人消费", "ESG", "实验室钻石", "海外零售渠道"],
      }),
    });

    assert.equal(analyze.response.status, 200);
    assert.equal(analyze.json.metrics.card_count, 10);
    assert.ok(analyze.json.insights.length > 0);
    assert.ok(analyze.json.briefs.B[0].source_cards.length > 0);
    assert.ok(analyze.json.strategy_map.length > 0);

    console.log("All strategic insight API tests passed.");
  } finally {
    server.kill();
  }
})().catch((error) => {
  server.kill();
  console.error(error);
  process.exit(1);
});
