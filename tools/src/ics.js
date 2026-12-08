// @ts-check
/**
 * ICS (iCalendar, RFC 5545) generator and validator for event listings.
 * Written from the RFC. Escaping and folding rules were cross-checked against the
 * test cases of ical-generator (MIT) and ics (ISC), see THIRD_PARTY_NOTICES.md.
 */

/**
 * @typedef {Object} IcsEvent
 * @property {string} uid Stable id, e.g. the event page URL.
 * @property {string} title
 * @property {string} start ISO 8601 with offset, e.g. 2027-02-12T20:00:00+08:00. A date only (2027-02-12) makes an all-day event.
 * @property {string} [end] Same format as start. Defaults to start plus 2 hours (timed) or the next day (all-day).
 * @property {string} [description]
 * @property {string} [location]
 * @property {string} [url]
 * @property {string} [organiser] Display name only.
 */

const CRLF = "\r\n";

/** Escape TEXT values: backslash, semicolon, comma, newline. */
export function escapeText(value) {
  return String(value)
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/** Fold a content line at 75 octets, continuing with CRLF plus one space, never splitting a character. */
export function foldLine(line) {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;
  const parts = [];
  let current = "";
  let size = 0;
  let limit = 75;
  for (const ch of line) {
    const n = encoder.encode(ch).length;
    if (size + n > limit) {
      parts.push(current);
      current = "";
      size = 0;
      limit = 74; // the leading space counts
    }
    current += ch;
    size += n;
  }
  parts.push(current);
  return parts.join(CRLF + " ");
}

/** @param {Date} d */
function utcStamp(d) {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/** @param {string} s */
function isDateOnly(s) {
  return /^\d{4}-\d{2}-\d{2}$/.test(s);
}

/** @param {string} s */
function dateOnly(s) {
  return s.replace(/-/g, "");
}

/** @param {string} s @param {string} label */
function parseInstant(s, label) {
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) throw new Error(`${label} is not a valid ISO 8601 date: ${s}`);
  return d;
}

/**
 * @param {IcsEvent} e
 * @param {Date} stamp
 * @returns {string[]}
 */
function eventLines(e, stamp) {
  if (!e.uid || !e.title || !e.start) throw new Error("uid, title and start are required");
  const lines = ["BEGIN:VEVENT", `UID:${escapeText(e.uid)}`, `DTSTAMP:${utcStamp(stamp)}`];
  if (isDateOnly(e.start)) {
    const startDay = parseInstant(e.start + "T00:00:00Z", "start");
    const endDay = e.end && isDateOnly(e.end)
      ? parseInstant(e.end + "T00:00:00Z", "end")
      : new Date(startDay.getTime() + 86_400_000);
    lines.push(`DTSTART;VALUE=DATE:${dateOnly(e.start)}`);
    lines.push(`DTEND;VALUE=DATE:${utcStamp(endDay).slice(0, 8)}`);
  } else {
    const start = parseInstant(e.start, "start");
    const end = e.end ? parseInstant(e.end, "end") : new Date(start.getTime() + 2 * 3_600_000);
    if (end <= start) throw new Error("end must be after start");
    lines.push(`DTSTART:${utcStamp(start)}`, `DTEND:${utcStamp(end)}`);
  }
  lines.push(`SUMMARY:${escapeText(e.title)}`);
  if (e.description) lines.push(`DESCRIPTION:${escapeText(e.description)}`);
  if (e.location) lines.push(`LOCATION:${escapeText(e.location)}`);
  if (e.url) lines.push(`URL:${e.url}`);
  if (e.organiser) lines.push(`ORGANIZER;CN=${escapeText(e.organiser).replace(/[":]/g, "")}:mailto:noreply@invalid.example`);
  lines.push("END:VEVENT");
  return lines;
}

/**
 * Build a calendar file.
 * @param {IcsEvent[]} events
 * @param {{ name?: string, prodId?: string, now?: Date }} [options]
 * @returns {string}
 */
export function generateIcs(events, options = {}) {
  const stamp = options.now ?? new Date();
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:${options.prodId ?? "-//Kelin Studio//redtik-tools//EN"}`,
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];
  if (options.name) lines.push(`X-WR-CALNAME:${escapeText(options.name)}`);
  for (const e of events) lines.push(...eventLines(e, stamp));
  lines.push("END:VCALENDAR");
  return lines.map(foldLine).join(CRLF) + CRLF;
}

/**
 * Check an existing calendar file against the parts of RFC 5545 that break imports.
 * @param {string} text
 * @returns {{ valid: boolean, events: number, errors: string[], warnings: string[] }}
 */
export function validateIcs(text) {
  const errors = [];
  const warnings = [];
  if (!text.includes("\r\n") && text.includes("\n")) warnings.push("Lines end with LF; RFC 5545 requires CRLF.");
  const raw = text.split(/\r?\n/);
  for (const line of raw) {
    if (new TextEncoder().encode(line).length > 75) warnings.push(`Line longer than 75 octets: ${line.slice(0, 40)}...`);
  }
  const lines = text.replace(/\r?\n[ \t]/g, "").split(/\r?\n/).filter((l) => l.length > 0);
  const stack = [];
  let events = 0;
  let current = /** @type {Set<string> | null} */ (null);
  const requiredInEvent = ["UID", "DTSTAMP", "DTSTART"];
  for (const line of lines) {
    const name = line.split(/[;:]/)[0].toUpperCase();
    if (name === "BEGIN") {
      const kind = line.slice(6).toUpperCase();
      stack.push(kind);
      if (kind === "VEVENT") {
        events++;
        current = new Set();
      }
    } else if (name === "END") {
      const kind = line.slice(4).toUpperCase();
      const open = stack.pop();
      if (open !== kind) errors.push(`END:${kind} does not match BEGIN:${open ?? "(none)"}.`);
      if (kind === "VEVENT" && current) {
        for (const req of requiredInEvent) if (!current.has(req)) errors.push(`VEVENT ${events} is missing ${req}.`);
        if (current.has("DTEND") && current.has("DURATION")) errors.push(`VEVENT ${events} has both DTEND and DURATION.`);
        current = null;
      }
    } else if (current) {
      current.add(name);
    } else if (stack.length === 1 && stack[0] === "VCALENDAR") {
      if (name === "VERSION" && !/:2\.0\s*$/.test(line)) errors.push("VERSION must be 2.0.");
    }
  }
  if (stack.length > 0) errors.push(`Unclosed component: ${stack.join(", ")}.`);
  if (!/^BEGIN:VCALENDAR/i.test(lines[0] ?? "")) errors.push("File must start with BEGIN:VCALENDAR.");
  if (!lines.some((l) => /^VERSION:2\.0$/i.test(l))) errors.push("Missing VERSION:2.0.");
  if (!lines.some((l) => /^PRODID:/i.test(l))) errors.push("Missing PRODID.");
  return { valid: errors.length === 0, events, errors, warnings };
}
