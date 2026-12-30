import { ORIGIN, publicPages } from "./sitemaps.mjs";
import config from "../../content/indexnow.json" with { type: "json" };
import { timingSafeEqual } from "node:crypto";
export function authorized(header, secret) {
  if (!secret || secret.length < 32 || !header) return false;
  const expected = Buffer.from("Bearer " + secret);
  const provided = Buffer.from(header);
  return expected.length === provided.length && timingSafeEqual(expected, provided);
}
export function indexNowPayload(paths) {
  const allowed = new Set(publicPages.map(page => page.path));
  if (!Array.isArray(paths) || paths.length < 1 || paths.length > 100 || paths.some(path => typeof path !== "string" || !allowed.has(path))) {
    throw new Error("Submit 1–100 published canonical paths only.");
  }
  return {
    host: new URL(ORIGIN).hostname,
    key: config.key,
    keyLocation: ORIGIN + "/" + config.key + ".txt",
    urlList: [...new Set(paths)].map(path => ORIGIN + path)
  };
}
