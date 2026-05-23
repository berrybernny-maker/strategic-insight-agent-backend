const http = require("node:http");
const agent = require("./agent-core.js");

const PORT = Number(process.env.PORT || 8787);

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  response.end(JSON.stringify(payload, null, 2));
}

function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 2_000_000) {
        request.destroy();
        reject(new Error("Request body too large"));
      }
    });
    request.on("end", () => {
      if (!body.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(error);
      }
    });
    request.on("error", reject);
  });
}

function normalizeAnalyzePayload(payload) {
  return {
    strategyKeywords: payload.strategy_keywords || payload.strategyKeywords || agent.DEFAULT_STRATEGY,
    cards: payload.cards || agent.MOCK_CARDS,
  };
}

const server = http.createServer(async (request, response) => {
  if (request.method === "OPTIONS") {
    sendJson(response, 204, {});
    return;
  }

  if (request.method === "GET" && request.url === "/health") {
    sendJson(response, 200, { ok: true, service: "strategic-insight-agent" });
    return;
  }

  if (request.method === "GET" && request.url === "/mock-cards") {
    sendJson(response, 200, { cards: agent.MOCK_CARDS });
    return;
  }

  if (request.method === "POST" && request.url === "/analyze") {
    try {
      const payload = await readJsonBody(request);
      const result = agent.runPipeline(normalizeAnalyzePayload(payload));
      sendJson(response, 200, result);
    } catch (error) {
      sendJson(response, 400, { error: "Invalid analyze request", detail: error.message });
    }
    return;
  }

  sendJson(response, 404, {
    error: "Not found",
    routes: ["GET /health", "GET /mock-cards", "POST /analyze"],
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Strategic Insight Agent API listening on http://127.0.0.1:${PORT}`);
});
