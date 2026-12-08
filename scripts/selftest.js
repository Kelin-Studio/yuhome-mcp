// Calls the handler directly with fake requests. Run: node scripts/selftest.js
const handler = require("../api/mcp.js");
const call = (body, method = "POST") => new Promise((resolve) => {
  const res = { code: 200, headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(c) { this.code = c; return this; }, json(o) { resolve({ code: this.code, body: o }); }, end() { resolve({ code: this.code, body: null }); } };
  handler({ method, body }, res);
});
const ok = (c, m) => { if (!c) { console.error("FAIL", m); process.exit(1); } console.log("ok  ", m); };
(async () => {
  let r = await call({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } });
  ok(r.body.result.serverInfo.name === "com.yuhome-sg/mcp", "initialize");
  r = await call({ jsonrpc: "2.0", id: 2, method: "tools/list" });
  ok(r.body.result.tools.length === 8 && r.body.result.tools.every((t) => t.annotations.readOnlyHint), "tools/list: 8 read-only tools");
  r = await call({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "list_products", arguments: { query: "water" } } });
  ok(r.body.result.structuredContent.count >= 1, "list_products water");
  r = await call({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "how_to_enquire", arguments: { topic: "site_survey" } } });
  ok(r.body.result.structuredContent.contactPage.startsWith("https://yuhome.com.sg/"), "how_to_enquire returns the public link only");
  r = await call({ jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "nope" } });
  ok(r.body.error, "unknown tool errors");
  r = await call(null, "GET");
  ok(r.code === 405, "GET is 405");
})();
