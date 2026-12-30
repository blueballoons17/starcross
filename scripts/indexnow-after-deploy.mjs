import { execFileSync } from "node:child_process";
import { ORIGIN, publicPages } from "../lib/discovery/sitemaps.mjs";
import { articlePath } from "../lib/discovery/catalog.mjs";

const secret = process.env.INDEXNOW_WEBHOOK_SECRET;
if (!secret || secret.length < 32) {
  console.log("IndexNow not configured; set INDEXNOW_WEBHOOK_SECRET on Vercel and GitHub.");
  process.exit(0);
}
function git(...args) {
  return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}
let previous = [];
let changed = new Set();
try {
  changed = new Set(git("diff", "--name-only", "HEAD^1", "HEAD").split("\n"));
  try { previous = JSON.parse(git("show", "HEAD^1:content/public-pages.json")); } catch {}
  try { previous.push(...JSON.parse(git("show", "HEAD^1:content/editorial.json")).map(article => ({ path: articlePath(article), article }))); } catch {}
} catch {
  console.log("Cannot identify prior commit; no automatic submission.");
  process.exit(0);
}
const old = new Map(previous.map(page => [page.path, page]));
const paths = publicPages.filter(page => {
  const prior = old.get(page.path);
  if (!prior || changed.has(page.source)) return true;
  if (page.article) return JSON.stringify(page.article) !== JSON.stringify(prior.article) || changed.has("content/apps.json") || changed.has("content/stats.json");
  return changed.has(page.contentSource) || page.lastmod !== prior.lastmod || page.markdown !== prior.markdown;
}).map(page => page.path);
if (!paths.length) {
  console.log("No new or changed public pages.");
  process.exit(0);
}
for (let index = 0; index < paths.length; index += 100) {
  const response = await fetch(ORIGIN + "/api/indexnow", {
    method: "POST",
    redirect: "error",
    headers: { "Authorization": "Bearer " + secret, "Content-Type": "application/json" },
    body: JSON.stringify({ paths: paths.slice(index, index + 100) }),
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error("IndexNow submission failed: " + response.status);
  console.log("Submitted " + Math.min(100, paths.length - index) + " changed URLs.");
}
