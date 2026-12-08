// @ts-check
/**
 * Capacity and ticket price calculator. Money is handled in cents to avoid float drift.
 */

/**
 * @typedef {Object} Tier
 * @property {string} name
 * @property {number} price Ticket price in whole currency units, e.g. 45 for S$45.
 * @property {number} quantity Seats in this tier.
 */

/** @param {number} n */
const cents = (n) => Math.round(n * 100);
/** @param {number} c */
const units = (c) => c / 100;

/**
 * @param {{
 *   tiers: Tier[],
 *   fixedCosts: number,
 *   feePercent?: number,
 *   feeFixed?: number,
 *   sellThrough?: number
 * }} input
 * feePercent and feeFixed are the platform and payment fees taken per ticket (percent of price, fixed amount).
 * sellThrough is the share of seats expected to sell, 0 to 1 (default 1).
 */
export function calculateEventEconomics(input) {
  const { tiers, fixedCosts } = input;
  const feePercent = input.feePercent ?? 0;
  const feeFixed = input.feeFixed ?? 0;
  const sellThrough = input.sellThrough ?? 1;
  if (!tiers?.length) throw new Error("At least one tier is required");
  if (sellThrough < 0 || sellThrough > 1) throw new Error("sellThrough must be between 0 and 1");

  const capacity = tiers.reduce((sum, t) => sum + t.quantity, 0);
  const rows = tiers.map((t) => {
    const net = cents(t.price) - Math.round(cents(t.price) * feePercent / 100) - cents(feeFixed);
    const sold = Math.round(t.quantity * sellThrough);
    return { name: t.name, sold, netPerTicket: units(net), gross: units(cents(t.price) * sold), net: units(net * sold) };
  });
  const gross = rows.reduce((s, r) => s + r.gross, 0);
  const netRevenue = rows.reduce((s, r) => s + r.net, 0);
  const sold = rows.reduce((s, r) => s + r.sold, 0);
  const avgNet = sold > 0 ? netRevenue / sold : 0;
  const breakEvenTickets = avgNet > 0 ? Math.ceil(fixedCosts / avgNet) : null;
  return {
    capacity,
    ticketsSold: sold,
    grossRevenue: gross,
    netRevenue,
    profit: units(cents(netRevenue) - cents(fixedCosts)),
    breakEvenTickets,
    breakEvenSellThrough: breakEvenTickets === null ? null : Math.round((breakEvenTickets / capacity) * 1000) / 10,
    tiers: rows,
  };
}
