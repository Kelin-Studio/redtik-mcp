// @ts-check
/**
 * schema.org Event JSON-LD generator and checker.
 * Property names come from schema.org (Apache-2.0). Required and recommended
 * properties follow Google's public Event rich result guidance.
 */

/**
 * @typedef {Object} EventInput
 * @property {string} name
 * @property {string} startDate ISO 8601 with offset.
 * @property {string} [endDate]
 * @property {string} [description]
 * @property {string} [url]
 * @property {string[]} [images] Absolute https URLs.
 * @property {{ name: string, address?: string, city?: string, country?: string }} [venue]
 * @property {boolean} [online] True for an online-only event.
 * @property {string} [organiser]
 * @property {{ name?: string, price: number, currency: string, url?: string, availability?: "InStock" | "SoldOut" | "PreOrder", validFrom?: string }[]} [offers]
 * @property {"scheduled" | "cancelled" | "postponed" | "rescheduled"} [status]
 */

const STATUS = {
  scheduled: "EventScheduled",
  cancelled: "EventCancelled",
  postponed: "EventPostponed",
  rescheduled: "EventRescheduled",
};

/** @param {EventInput} input */
export function generateEventJsonLd(input) {
  if (!input.name || !input.startDate) throw new Error("name and startDate are required");
  /** @type {Record<string, unknown>} */
  const ld = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: input.name,
    startDate: input.startDate,
    eventStatus: `https://schema.org/${STATUS[input.status ?? "scheduled"]}`,
    eventAttendanceMode: `https://schema.org/${input.online ? "OnlineEventAttendanceMode" : "OfflineEventAttendanceMode"}`,
  };
  if (input.endDate) ld.endDate = input.endDate;
  if (input.description) ld.description = input.description;
  if (input.url) ld.url = input.url;
  if (input.images?.length) ld.image = input.images;
  if (input.venue) {
    ld.location = {
      "@type": "Place",
      name: input.venue.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: input.venue.address,
        addressLocality: input.venue.city,
        addressCountry: input.venue.country,
      },
    };
  } else if (input.online && input.url) {
    ld.location = { "@type": "VirtualLocation", url: input.url };
  }
  if (input.organiser) ld.organizer = { "@type": "Organization", name: input.organiser };
  if (input.offers?.length) {
    ld.offers = input.offers.map((o) => ({
      "@type": "Offer",
      name: o.name,
      price: o.price.toFixed(2),
      priceCurrency: o.currency,
      url: o.url ?? input.url,
      availability: `https://schema.org/${o.availability ?? "InStock"}`,
      validFrom: o.validFrom,
    }));
  }
  return JSON.parse(JSON.stringify(ld));
}

/**
 * Check Event JSON-LD against Google's Event rich result rules.
 * @param {unknown} value A parsed object, or a JSON string.
 * @returns {{ valid: boolean, errors: string[], warnings: string[] }}
 */
export function checkEventJsonLd(value) {
  const errors = [];
  const warnings = [];
  let ld = value;
  if (typeof value === "string") {
    try {
      ld = JSON.parse(value);
    } catch (err) {
      return { valid: false, errors: [`Not valid JSON: ${/** @type {Error} */ (err).message}`], warnings };
    }
  }
  if (Array.isArray(ld)) ld = ld.find((n) => n && n["@type"] === "Event") ?? ld[0];
  const e = /** @type {Record<string, any>} */ (ld ?? {});
  if (e["@type"] !== "Event" && !(Array.isArray(e["@type"]) && e["@type"].includes("Event"))) {
    errors.push('@type must be "Event".');
  }
  if (!e.name) errors.push("name is required.");
  if (!e.startDate) errors.push("startDate is required.");
  else if (!/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})?)?$/.test(String(e.startDate))) {
    errors.push("startDate must be ISO 8601.");
  } else if (String(e.startDate).includes("T") && !/(Z|[+-]\d{2}:\d{2})$/.test(String(e.startDate))) {
    warnings.push("startDate has a time but no UTC offset; add +08:00 for Singapore.");
  }
  if (!e.location) errors.push("location is required (Place or VirtualLocation).");
  else if (e.location["@type"] === "Place" && !e.location.address) errors.push("location.address is required for a Place.");
  if (!e.image) warnings.push("image is recommended.");
  if (!e.description) warnings.push("description is recommended.");
  if (!e.endDate) warnings.push("endDate is recommended.");
  if (!e.offers) warnings.push("offers is recommended for ticketed events.");
  else {
    for (const o of [].concat(e.offers)) {
      const offer = /** @type {Record<string, any>} */ (o);
      if (offer.price === undefined) errors.push("Each offer needs a price.");
      if (!offer.priceCurrency) errors.push("Each offer needs priceCurrency.");
      if (!offer.url) warnings.push("Each offer should have a url.");
    }
  }
  if (!e.eventStatus) warnings.push("eventStatus is recommended.");
  return { valid: errors.length === 0, errors, warnings };
}
