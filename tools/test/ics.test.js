import test from "node:test";
import assert from "node:assert/strict";
import { escapeText, foldLine, generateIcs, validateIcs } from "../src/ics.js";

const now = new Date("2027-01-01T00:00:00Z");

test("escapeText escapes the four special characters", () => {
  assert.equal(escapeText("a,b;c\\d\ne"), "a\\,b\;c\\\\d\\ne");
});

test("foldLine keeps every physical line within 75 octets and never splits a character", () => {
  const folded = foldLine("SUMMARY:" + "好".repeat(60));
  for (const part of folded.split("\r\n")) assert.ok(new TextEncoder().encode(part).length <= 75);
  assert.equal(folded.replace(/\r\n /g, ""), "SUMMARY:" + "好".repeat(60));
});

test("timed event is written in UTC with a default two hour end", () => {
  const ics = generateIcs([{ uid: "u1", title: "Bloop Bloop", start: "2027-02-12T20:00:00+08:00" }], { now });
  assert.match(ics, /DTSTART:20270212T120000Z/);
  assert.match(ics, /DTEND:20270212T140000Z/);
  assert.match(ics, /DTSTAMP:20270101T000000Z/);
  assert.ok(ics.endsWith("\r\n"));
});

test("date only start makes an all-day event ending the next day", () => {
  const ics = generateIcs([{ uid: "u2", title: "Fair", start: "2027-02-12" }], { now });
  assert.match(ics, /DTSTART;VALUE=DATE:20270212/);
  assert.match(ics, /DTEND;VALUE=DATE:20270213/);
});

test("end before start is refused", () => {
  assert.throws(() => generateIcs([{ uid: "u", title: "x", start: "2027-02-12T20:00:00Z", end: "2027-02-12T19:00:00Z" }]), /after start/);
});

test("generated files validate", () => {
  const ics = generateIcs([{ uid: "u1", title: "A, B; C", start: "2027-02-12T20:00:00+08:00", location: "Esplanade", url: "https://redtik.io/e/x" }], { now });
  const result = validateIcs(ics);
  assert.deepEqual(result.errors, []);
  assert.equal(result.events, 1);
});

test("validator reports missing fields and unclosed components", () => {
  const bad = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:x\r\nBEGIN:VEVENT\r\nSUMMARY:x\r\nEND:VEVENT\r\n";
  const result = validateIcs(bad);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes("missing UID")));
  assert.ok(result.errors.some((e) => e.includes("Unclosed")));
});
