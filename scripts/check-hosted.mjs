#!/usr/bin/env node
// Smoke test for the hosted YU HOME MCP server. Read-only: it never sends anything.
// Usage: node scripts/check-hosted.mjs [endpoint]
const URL_ = process.argv[2] ?? "https://yuhome-mcp.vercel.app/api/mcp";
const EXPECTED = ["get_company_info", "list_products", "get_product", "list_showrooms", "search_faqs", "get_warranty_insurance_policies", "get_contact_details", "how_to_enquire"];
let failures = 0;
let id = 1;
const check = (ok, label, detail = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${!ok && detail ? `  ${detail}` : ""}`);
};
async function rpc(method, params) {
  const res = await fetch(URL_, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: id++, method, params }),
  });
  return (await res.json()).result;
}
const init = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "check", version: "1" } });
check(Boolean(init?.serverInfo?.name), "initialize answers with a server name");
const tools = (await rpc("tools/list", {}))?.tools ?? [];
const got = tools.map((t) => t.name);
check(JSON.stringify([...got].sort()) === JSON.stringify([...EXPECTED].sort()), "tools/list matches the README", got.join(", "));
const call = await rpc("tools/call", { name: "list_products", arguments: {} });
check(Boolean(call) && call.isError !== true && Boolean(call.content?.[0]?.text), "list_products returns text");
process.exit(failures ? 1 : 0);
