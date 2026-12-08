// @ts-check
/**
 * Event page checker: reads the HTML of a page and reports what search and link previews need.
 * Regex based on purpose, so it has no dependencies and runs anywhere.
 */
import { checkEventJsonLd } from "./jsonld.js";

/** @param {string} html @param {RegExp} re */
const first = (html, re) => re.exec(html)?.[1]?.trim();

/** @param {string} html @param {string} property */
function meta(html, property) {
  const a = new RegExp(`<meta[^>]+(?:property|name)=["']${property}["'][^>]*content=["']([^"']*)["']`, "i");
  const b = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${property}["']`, "i");
  return first(html, a) ?? first(html, b);
}

/**
 * @param {string} html
 * @returns {{ score: number, passed: string[], problems: string[], jsonLd: ReturnType<typeof checkEventJsonLd> | null }}
 */
export function checkEventPage(html) {
  const passed = [];
  const problems = [];
  const check = (ok, good, bad) => (ok ? passed.push(good) : problems.push(bad));

  const title = first(html, /<title[^>]*>([^<]*)<\/title>/i);
  check(!!title && title.length >= 15 && title.length <= 65, "Title length is fine (15 to 65).", `Title should be 15 to 65 characters (now ${title?.length ?? 0}).`);
  const desc = meta(html, "description");
  check(!!desc && desc.length >= 70 && desc.length <= 170, "Meta description length is fine (70 to 170).", `Meta description should be 70 to 170 characters (now ${desc?.length ?? 0}).`);
  const h1s = html.match(/<h1[\s>]/gi)?.length ?? 0;
  check(h1s === 1, "Exactly one H1.", `Page needs exactly one H1 (found ${h1s}).`);
  check(/<link[^>]+rel=["']canonical["']/i.test(html), "Canonical link present.", "Add a canonical link.");
  for (const p of ["og:title", "og:description", "og:image", "og:url"]) {
    check(!!meta(html, p), `${p} present.`, `Missing ${p}.`);
  }
  const ogImage = meta(html, "og:image");
  if (ogImage) check(/^https:\/\//.test(ogImage), "og:image is an absolute https URL.", "og:image must be an absolute https URL.");
  check(meta(html, "twitter:card") === "summary_large_image", "Twitter card is summary_large_image.", "Set twitter:card to summary_large_image.");

  const blocks = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  let jsonLd = null;
  if (blocks.length === 0) problems.push("No JSON-LD found. Add schema.org Event.");
  else {
    jsonLd = checkEventJsonLd(blocks.find((b) => b.includes('"Event"')) ?? blocks[0]);
    check(jsonLd.valid, "Event JSON-LD passes.", `Event JSON-LD has errors: ${jsonLd.errors.join(" ")}`);
  }
  const total = passed.length + problems.length;
  return { score: Math.round((passed.length / total) * 100), passed, problems, jsonLd };
}
