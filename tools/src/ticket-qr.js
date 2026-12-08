// @ts-check
/**
 * Signed ticket tokens for offline door checks. A token is `ticketId.expiry.signature`,
 * where signature is the first 16 bytes of HMAC-SHA256 over `ticketId.expiry`, base64url.
 * The door scanner needs only the shared secret, no network.
 */
import { createHmac, timingSafeEqual } from "node:crypto";

/** @param {string} body @param {string} secret */
function sign(body, secret) {
  return createHmac("sha256", secret).update(body).digest().subarray(0, 16).toString("base64url");
}

/**
 * @param {{ ticketId: string, secret: string, expiresAt: string }} input expiresAt is ISO 8601.
 */
export function createTicketToken({ ticketId, secret, expiresAt }) {
  if (!ticketId || /[.\s]/.test(ticketId)) throw new Error("ticketId must be non-empty and contain no dots or spaces");
  if (!secret || secret.length < 16) throw new Error("secret must be at least 16 characters");
  const expiry = Math.floor(new Date(expiresAt).getTime() / 1000);
  if (!Number.isFinite(expiry)) throw new Error("expiresAt is not a valid date");
  const body = `${ticketId}.${expiry}`;
  return `${body}.${sign(body, secret)}`;
}

/**
 * @param {{ token: string, secret: string, now?: Date }} input
 * @returns {{ valid: boolean, reason?: "malformed" | "bad_signature" | "expired", ticketId?: string }}
 */
export function verifyTicketToken({ token, secret, now = new Date() }) {
  const parts = String(token).split(".");
  if (parts.length !== 3 || !/^\d+$/.test(parts[1])) return { valid: false, reason: "malformed" };
  const [ticketId, expiry, signature] = parts;
  const expected = Buffer.from(sign(`${ticketId}.${expiry}`, secret));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return { valid: false, reason: "bad_signature" };
  if (Number(expiry) * 1000 < now.getTime()) return { valid: false, reason: "expired", ticketId };
  return { valid: true, ticketId };
}

/**
 * Render a token as an SVG QR code. Uses the optional `qrcode` package (MIT) if it is installed.
 * @param {string} token
 * @returns {Promise<string | null>} SVG text, or null when `qrcode` is not installed.
 */
export async function tokenToQrSvg(token) {
  try {
    // @ts-ignore optional dependency
    const mod = await import("qrcode");
    return await mod.toString(token, { type: "svg", margin: 1 });
  } catch {
    return null;
  }
}
