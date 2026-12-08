#!/usr/bin/env node
// @ts-check
/**
 * redtik-tools: a local stdio MCP server. Newline-delimited JSON-RPC 2.0, no dependencies,
 * no account, no network calls. Every tool runs on the machine it is started on.
 */
import { createInterface } from "node:readline";
import { generateIcs, validateIcs } from "./ics.js";
import { generateEventJsonLd, checkEventJsonLd } from "./jsonld.js";
import { checkEventPage } from "./seo-check.js";
import { createTicketToken, verifyTicketToken, tokenToQrSvg } from "./ticket-qr.js";
import { calculateEventEconomics } from "./pricing.js";

const PROTOCOL = "2025-06-18";
const SERVER = { name: "redtik-tools", title: "RedTik free event tools", version: "1.0.0" };

/** @typedef {{ name: string, title: string, description: string, inputSchema: object, annotations: object, run: (args: any) => Promise<unknown> | unknown }} Tool */

const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

/** @type {Tool[]} */
export const TOOLS = [
  {
    name: "make_ics",
    title: "Make a calendar file",
    description: "Turn one or more events into an .ics calendar file (RFC 5545). Start and end are ISO 8601; a date-only start makes an all-day event.",
    inputSchema: {
      type: "object",
      properties: {
        calendarName: { type: "string" },
        events: {
          type: "array",
          items: {
            type: "object",
            properties: {
              uid: { type: "string" }, title: { type: "string" }, start: { type: "string" }, end: { type: "string" },
              location: { type: "string" }, description: { type: "string" }, url: { type: "string" },
            },
            required: ["uid", "title", "start"],
          },
        },
      },
      required: ["events"],
    },
    annotations: { ...readOnly, title: "Make a calendar file" },
    run: (a) => ({ ics: generateIcs(a.events, { name: a.calendarName }) }),
  },
  {
    name: "check_ics",
    title: "Check a calendar file",
    description: "Validate .ics text and list its events, errors and warnings.",
    inputSchema: { type: "object", properties: { ics: { type: "string" } }, required: ["ics"] },
    annotations: { ...readOnly, title: "Check a calendar file" },
    run: (a) => validateIcs(a.ics),
  },
  {
    name: "make_event_jsonld",
    title: "Make Event structured data",
    description: "Build schema.org Event JSON-LD for an event page, ready for Google's Event rich result.",
    inputSchema: { type: "object", properties: { event: { type: "object" } }, required: ["event"] },
    annotations: { ...readOnly, title: "Make Event structured data" },
    run: (a) => generateEventJsonLd(a.event),
  },
  {
    name: "check_event_jsonld",
    title: "Check Event structured data",
    description: "Check Event JSON-LD against Google's required and recommended properties.",
    inputSchema: { type: "object", properties: { jsonld: { type: ["object", "string"] } }, required: ["jsonld"] },
    annotations: { ...readOnly, title: "Check Event structured data" },
    run: (a) => checkEventJsonLd(a.jsonld),
  },
  {
    name: "check_event_page",
    title: "Check an event page",
    description: "Check an event page's HTML for title, description, H1, canonical, Open Graph, Twitter card and Event JSON-LD. Pass the HTML text; nothing is fetched.",
    inputSchema: { type: "object", properties: { html: { type: "string" } }, required: ["html"] },
    annotations: { ...readOnly, title: "Check an event page" },
    run: (a) => checkEventPage(a.html),
  },
  {
    name: "make_ticket_token",
    title: "Make a signed ticket token",
    description: "Create an HMAC-signed ticket token, and an SVG QR code if the optional qrcode package is installed. The scanner needs only the same secret.",
    inputSchema: {
      type: "object",
      properties: { ticketId: { type: "string" }, secret: { type: "string" }, expiresAt: { type: "string" } },
      required: ["ticketId", "secret", "expiresAt"],
    },
    annotations: { ...readOnly, title: "Make a signed ticket token" },
    run: async (a) => {
      const token = createTicketToken(a);
      return { token, qrSvg: await tokenToQrSvg(token) };
    },
  },
  {
    name: "verify_ticket_token",
    title: "Verify a ticket token",
    description: "Check a ticket token's signature and expiry offline.",
    inputSchema: { type: "object", properties: { token: { type: "string" }, secret: { type: "string" } }, required: ["token", "secret"] },
    annotations: { ...readOnly, title: "Verify a ticket token" },
    run: (a) => verifyTicketToken(a),
  },
  {
    name: "price_event",
    title: "Capacity and ticket price calculator",
    description: "Work out revenue, profit and break-even from ticket tiers, fixed costs and platform fees. Money is in whole currency units (SGD or MYR).",
    inputSchema: {
      type: "object",
      properties: {
        tiers: { type: "array", items: { type: "object", properties: { name: { type: "string" }, price: { type: "number" }, quantity: { type: "number" } }, required: ["name", "price", "quantity"] } },
        fixedCosts: { type: "number" }, feePercent: { type: "number" }, feeFixed: { type: "number" }, sellThrough: { type: "number" },
      },
      required: ["tiers", "fixedCosts"],
    },
    annotations: { ...readOnly, title: "Capacity and ticket price calculator" },
    run: (a) => calculateEventEconomics(a),
  },
];

/** @param {any} msg */
async function handle(msg) {
  const { id, method, params } = msg;
  if (method === "initialize") {
    return { jsonrpc: "2.0", id, result: { protocolVersion: PROTOCOL, capabilities: { tools: {} }, serverInfo: SERVER } };
  }
  if (method === "ping") return { jsonrpc: "2.0", id, result: {} };
  if (method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: TOOLS.map(({ run, ...t }) => t) } };
  }
  if (method === "tools/call") {
    const tool = TOOLS.find((t) => t.name === params?.name);
    if (!tool) return { jsonrpc: "2.0", id, error: { code: -32602, message: `Unknown tool: ${params?.name}` } };
    try {
      const out = await tool.run(params.arguments ?? {});
      return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(out, null, 2) }], structuredContent: out } };
    } catch (err) {
      return { jsonrpc: "2.0", id, result: { isError: true, content: [{ type: "text", text: /** @type {Error} */ (err).message }] } };
    }
  }
  if (id === undefined) return null; // notification, no reply
  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const rl = createInterface({ input: process.stdin });
  rl.on("line", async (line) => {
    if (!line.trim()) return;
    let msg;
    try {
      msg = JSON.parse(line);
    } catch {
      process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }) + "\n");
      return;
    }
    const reply = await handle(msg);
    if (reply) process.stdout.write(JSON.stringify(reply) + "\n");
  });
}

export { handle };
