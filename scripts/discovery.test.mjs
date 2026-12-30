import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ORIGIN, publicPages, sitemapIndex, sitemapUrls, sitemapResponse, CATEGORIES } from "../lib/discovery/sitemaps.mjs";
import { authorized, indexNowPayload } from "../lib/discovery/indexnow.mjs";
import config from "../content/indexnow.json" with { type: "json" };

test("only populated child sitemaps are indexed; all approved URLs appear exactly once", () => {
  const index = sitemapIndex();
  const children = CATEGORIES.map(category => [category, sitemapUrls(category)]);
  const urls = children.flatMap(([category, xml]) => {
    assert.equal(index.includes("/sitemap-" + category + ".xml"), xml !== null);
    return xml ? [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]) : [];
  });
  assert.deepEqual(urls.sort(), publicPages.map(page => ORIGIN + page.path).sort());
  assert.equal(new Set(urls).size, urls.length);
  assert.equal(sitemapResponse(null).status, 404);
  assert.equal(sitemapResponse(index).headers.get("content-type"), "application/xml; charset=utf-8");
});
test("all requested crawler identifiers appear and private paths are excluded", () => {
  const robots = readFileSync(new URL("../public/robots.txt", import.meta.url), "utf8");
  for (const crawler of ["*", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot", "anthropic-ai", "Google-Extended", "CCBot", "Applebot-Extended", "Bytespider"]) assert.ok(robots.includes("User-agent: " + crawler + "\n"));
  for (const path of ["/api/", "/admin", "/uploads/", "/profile", "/chat", "/matches", "/messages", "/onboarding", "/discover", "/astrology"]) assert.ok(robots.includes("Disallow: " + path + "\n"));
});
test("IndexNow key is published, paths cannot point offsite or to private routes", () => {
  assert.equal(readFileSync(new URL("../public/" + config.key + ".txt", import.meta.url), "utf8").trim(), config.key);
  assert.deepEqual(indexNowPayload(["/", "/", "/pricing"]).urlList, [ORIGIN + "/", ORIGIN + "/pricing"]);
  for (const paths of [[], ["/profile"], ["https://example.com"], ["/pricing?autostart=true"], ["/api/profile"], null]) assert.throws(() => indexNowPayload(paths));
});
test("submission auth fails closed", () => {
  const secret = "a".repeat(32);
  assert.equal(authorized("Bearer " + secret, secret), true);
  for (const bad of ["Bearer " + "b".repeat(32), "Bearer a", null]) assert.equal(authorized(bad, secret), false);
  assert.equal(authorized("Bearer undefined", undefined), false);
  assert.equal(authorized("Bearer short", "short"), false);
});
