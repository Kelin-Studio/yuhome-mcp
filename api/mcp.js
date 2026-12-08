// YU HOME MCP server. Stateless JSON-RPC over HTTP (MCP Streamable HTTP, JSON replies).
// Read-only: it answers from data/snapshot.json, a copy of what the public yuhome.com.sg pages say.
// It calls no other server, stores nothing and accepts no personal details.
const snapshot = require("../data/snapshot.json");

const SERVER = { name: "com.yuhome-sg/mcp", title: "YU HOME Singapore", version: "1.0.0", websiteUrl: snapshot.site };
const PROTOCOLS = ["2025-06-18", "2025-03-26", "2024-11-05"];

const text = (v) => String(v ?? "").toLowerCase();
const words = (q) => text(q).split(/[^a-z0-9]+/).filter((w) => w.length > 1);
const score = (hay, ws) => ws.reduce((n, w) => n + (text(hay).includes(w) ? 1 : 0), 0);

const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const empty = { type: "object", properties: {}, additionalProperties: false };

const TOOLS = [
  {
    name: "get_company_info",
    title: "About YU HOME",
    description: "What YU HOME is, what it sells and the values it states on its About page. Prices and stock change on the website, so check the product page before buying.",
    inputSchema: empty,
    annotations: readOnly,
    run: () => ({ ...snapshot.company, website: snapshot.site, snapshotDate: snapshot.snapshotDate }),
  },
  {
    name: "list_products",
    title: "List YU HOME products",
    description: "The products on yuhome.com.sg with the price shown on the site on the snapshot date, a one line summary and the page link. Optional `query` filters by words, for example 'laundry' or 'water'.",
    inputSchema: { type: "object", properties: { query: { type: "string", description: "Words to match in the product name or summary" } }, additionalProperties: false },
    annotations: readOnly,
    run: ({ query }) => {
      const ws = words(query);
      const rows = snapshot.products
        .map((p) => ({ p, s: ws.length ? score(`${p.name} ${p.summary} ${p.category}`, ws) : 1 }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s)
        .map(({ p }) => ({ handle: p.handle, name: p.name, category: p.category, priceSGD: p.priceSGD, regularPriceSGD: p.regularPriceSGD ?? null, summary: p.summary, url: p.url }));
      return { snapshotDate: snapshot.snapshotDate, priceNote: snapshot.priceNote, count: rows.length, products: rows };
    },
  },
  {
    name: "get_product",
    title: "One YU HOME product",
    description: "One product in full as the site describes it: price on the snapshot date, key figures, features and page link. Use a `handle` from list_products.",
    inputSchema: { type: "object", properties: { handle: { type: "string" } }, required: ["handle"], additionalProperties: false },
    annotations: readOnly,
    run: ({ handle }) => {
      const h = text(handle).trim();
      const p = snapshot.products.find((x) => x.handle === h) || snapshot.products.find((x) => text(x.name).includes(h));
      if (!p) return { error: "No product with that handle. Call list_products to see them.", handles: snapshot.products.map((x) => x.handle) };
      return { ...p, snapshotDate: snapshot.snapshotDate, priceNote: snapshot.priceNote };
    },
  },
  {
    name: "list_showrooms",
    title: "Showrooms and retailers",
    description: "The YU HOME showroom and authorised retailers listed on the site, with address and opening hours.",
    inputSchema: empty,
    annotations: readOnly,
    run: () => ({ showrooms: snapshot.showrooms, page: snapshot.pages.showrooms, note: "Hours are as published on the snapshot date. Confirm with the showroom before a visit." }),
  },
  {
    name: "search_faqs",
    title: "Search YU HOME FAQs",
    description: "Search the questions and answers on the YU HOME FAQ page: installation, power, capacity, warranty, safety timers. Empty query returns them all.",
    inputSchema: { type: "object", properties: { query: { type: "string" }, limit: { type: "integer", minimum: 1, maximum: 30 } }, additionalProperties: false },
    annotations: readOnly,
    run: ({ query, limit }) => {
      const ws = words(query);
      const max = Math.min(Math.max(Number(limit) || 8, 1), 30);
      const rows = snapshot.faqs
        .map((f) => ({ f, s: ws.length ? score(`${f.q} ${f.a}`, ws) : 1 }))
        .filter((x) => x.s > 0)
        .sort((a, b) => b.s - a.s)
        .slice(0, max)
        .map(({ f }) => ({ q: f.q, a: f.a }));
      return { count: rows.length, results: rows, source: snapshot.pages.faq };
    },
  },
  {
    name: "get_warranty_insurance_policies",
    title: "Warranty, Safe Nest and policies",
    description: "The warranty (YUcare), the Safe Nest home insurance offer, delivery and refund rules as stated on the public pages. It is a summary: the linked page has the full terms.",
    inputSchema: empty,
    annotations: readOnly,
    run: () => snapshot.terms,
  },
  {
    name: "get_contact_details",
    title: "How to reach YU HOME",
    description: "The phone number, opening hours, showroom address and contact page published on yuhome.com.sg. Use it when someone wants to talk to a person, book a site survey or ask about an order.",
    inputSchema: empty,
    annotations: readOnly,
    run: () => snapshot.contact,
  },
  {
    name: "how_to_enquire",
    title: "How to enquire or book",
    description: "Returns the public YU HOME contact page and showroom visit page. It does not send anything and takes no personal details: the person opens the link and fills in YU HOME's own form, or calls.",
    inputSchema: { type: "object", properties: { topic: { type: "string", enum: ["site_survey", "showroom_visit", "technical_support", "general"], description: "What the person wants" } }, additionalProperties: false },
    annotations: readOnly,
    run: ({ topic }) => {
      const t = ["site_survey", "showroom_visit", "technical_support", "general"].includes(topic) ? topic : "general";
      const c = snapshot.contact;
      return {
        topic: t,
        message: "Nothing has been sent. Open the link and fill in YU HOME's own form, or call.",
        contactPage: c.contactPage,
        showroomVisitPage: snapshot.pages.showrooms,
        phone: c.phone,
        phoneHours: c.phoneHours,
        forms: c.formTypes,
        notes: t === "site_survey" ? "The contact page has a free site survey form." : undefined,
      };
    },
  },
];

const listing = TOOLS.map(({ run, ...t }) => t);

const reply = (id, result) => ({ jsonrpc: "2.0", id, result });
const fail = (id, code, message) => ({ jsonrpc: "2.0", id, error: { code, message } });

function handle(msg) {
  const { id, method, params } = msg || {};
  if (typeof method !== "string") return fail(id ?? null, -32600, "Invalid request");
  if (id === undefined) return null; // notification, no reply
  switch (method) {
    case "initialize": {
      const asked = params && params.protocolVersion;
      return reply(id, {
        protocolVersion: PROTOCOLS.includes(asked) ? asked : PROTOCOLS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER,
        instructions: "Read-only answers from the public YU HOME website (yuhome.com.sg) as of the snapshot date. Prices and stock change: send the person to the product page to confirm. This server takes no orders and no personal details.",
      });
    }
    case "ping":
      return reply(id, {});
    case "tools/list":
      return reply(id, { tools: listing });
    case "tools/call": {
      const tool = TOOLS.find((t) => t.name === (params && params.name));
      if (!tool) return fail(id, -32602, "Unknown tool");
      let out;
      try {
        out = tool.run((params && params.arguments) || {});
      } catch (e) {
        return reply(id, { isError: true, content: [{ type: "text", text: "The tool failed." }] });
      }
      return reply(id, { content: [{ type: "text", text: JSON.stringify(out, null, 2) }], structuredContent: out, isError: Boolean(out && out.error) });
    }
    default:
      return fail(id, -32601, "Method not found");
  }
}

module.exports = async function (req, res) {
  res.setHeader("access-control-allow-origin", "*");
  res.setHeader("access-control-allow-methods", "POST, OPTIONS");
  res.setHeader("access-control-allow-headers", "content-type, accept, mcp-protocol-version, mcp-session-id");
  res.setHeader("cache-control", "no-store");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") {
    res.setHeader("allow", "POST, OPTIONS");
    return res.status(405).json({ error: "Use POST with a JSON-RPC body. This server is stateless." });
  }
  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { return res.status(400).json(fail(null, -32700, "Parse error")); }
  }
  if (Array.isArray(body)) {
    const out = body.slice(0, 20).map(handle).filter(Boolean);
    return out.length ? res.status(200).json(out) : res.status(202).end();
  }
  const out = handle(body);
  if (!out) return res.status(202).end();
  return res.status(200).json(out);
};
