import test from "node:test";
import assert from "node:assert/strict";
import { generateEventJsonLd, checkEventJsonLd } from "../src/jsonld.js";
import { checkEventPage } from "../src/seo-check.js";
import { createTicketToken, verifyTicketToken } from "../src/ticket-qr.js";
import { calculateEventEconomics } from "../src/pricing.js";

const event = {
  name: "Bloop Bloop Live",
  startDate: "2027-02-12T20:00:00+08:00",
  endDate: "2027-02-12T23:00:00+08:00",
  description: "A live show.",
  url: "https://redtik.io/e/bloop",
  images: ["https://redtik.io/og/bloop.jpg"],
  venue: { name: "Esplanade", address: "1 Esplanade Dr", city: "Singapore", country: "SG" },
  offers: [{ price: 45, currency: "SGD" }],
};

test("generated Event JSON-LD passes the checker", () => {
  const ld = generateEventJsonLd(event);
  assert.equal(ld["@type"], "Event");
  assert.equal(ld.offers[0].price, "45.00");
  assert.deepEqual(checkEventJsonLd(ld).errors, []);
});

test("checker flags a missing location and a bad date", () => {
  const r = checkEventJsonLd({ "@type": "Event", name: "x", startDate: "tomorrow" });
  assert.equal(r.valid, false);
  assert.ok(r.errors.some((e) => e.includes("startDate")));
  assert.ok(r.errors.some((e) => e.includes("location")));
});

test("event page checker finds JSON-LD and open graph tags", () => {
  const ld = JSON.stringify(generateEventJsonLd(event));
  const html = `<html><head><title>Bloop Bloop Live in Singapore | RedTik</title>
  <meta name="description" content="Bloop Bloop plays the Esplanade on 12 February 2027. Tickets from S$45 on RedTik, with clear prices.">
  <link rel="canonical" href="https://redtik.io/e/bloop">
  <meta property="og:title" content="x"><meta property="og:description" content="x"><meta property="og:image" content="https://redtik.io/a.jpg"><meta property="og:url" content="https://redtik.io/e/bloop">
  <meta name="twitter:card" content="summary_large_image">
  <script type="application/ld+json">${ld}</script></head><body><h1>Bloop Bloop Live</h1></body></html>`;
  const r = checkEventPage(html);
  assert.deepEqual(r.problems, []);
  assert.equal(r.score, 100);
});

test("ticket token round trip, tamper and expiry", () => {
  const secret = "0123456789abcdef-secret";
  const token = createTicketToken({ ticketId: "T-1001", secret, expiresAt: "2027-02-13T00:00:00Z" });
  assert.deepEqual(verifyTicketToken({ token, secret, now: new Date("2027-02-12T00:00:00Z") }), { valid: true, ticketId: "T-1001" });
  assert.equal(verifyTicketToken({ token: token.replace("T-1001", "T-1002"), secret }).reason, "bad_signature");
  assert.equal(verifyTicketToken({ token, secret, now: new Date("2027-03-01T00:00:00Z") }).reason, "expired");
  assert.equal(verifyTicketToken({ token: "nonsense", secret }).reason, "malformed");
});

test("economics: break even and profit", () => {
  const r = calculateEventEconomics({
    tiers: [{ name: "GA", price: 50, quantity: 200 }, { name: "VIP", price: 120, quantity: 50 }],
    fixedCosts: 6000,
    feePercent: 5,
    feeFixed: 1,
  });
  assert.equal(r.capacity, 250);
  assert.equal(r.grossRevenue, 16000);
  assert.equal(r.tiers[0].netPerTicket, 46.5);
  assert.equal(r.netRevenue, 14600);
  assert.equal(r.profit, 8600);
  assert.ok(r.breakEvenTickets > 0 && r.breakEvenTickets < 250);
});

import { handle, TOOLS } from "../src/mcp-server.js";

test("mcp server lists every tool with a title and read-only hint", async () => {
  const r = await handle({ jsonrpc: "2.0", id: 1, method: "tools/list" });
  assert.equal(r.result.tools.length, TOOLS.length);
  for (const t of r.result.tools) {
    assert.ok(t.title && t.annotations.readOnlyHint === true, t.name);
  }
});

test("mcp server calls a tool and reports errors as tool errors", async () => {
  const ok = await handle({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "price_event", arguments: { tiers: [{ name: "GA", price: 10, quantity: 10 }], fixedCosts: 50 } } });
  assert.equal(ok.result.structuredContent.grossRevenue, 100);
  const bad = await handle({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "make_ticket_token", arguments: { ticketId: "a b", secret: "x", expiresAt: "2027-01-01" } } });
  assert.equal(bad.result.isError, true);
  const unknown = await handle({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "nope" } });
  assert.equal(unknown.error.code, -32602);
});
