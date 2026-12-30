import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { publicPages, articleSource } from "../lib/discovery/catalog.mjs";

import { zodiacCsv } from "../lib/discovery/zodiac.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const origin = "https://www.kindredstars.org";
const pages = publicPages;
const groups = ["Core", "Comparisons", "Cities", "Guides", "Research", "Listicles", "News"];
const reserved = /^\/(api|admin|discover|matches|messages|astrology|profile|chat|onboarding|login|signup|forgot-password|reset-password|uploads)(\/|$)/;
const paths = new Set();
const titles = new Set();
const seoTitles = new Set();
for (const page of pages) {
  if (!/^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*)?$/.test(page.path) || reserved.test(page.path) || paths.has(page.path)) {
    throw new Error("Invalid, private or duplicate discovery path: " + page.path);
  }
  if (!groups.includes(page.group) || !page.title || !page.description || !page.markdown ||
      page.source !== (page.article ? articleSource(page.article.kind) : "app" + (page.path === "/" ? "" : page.path) + "/page.tsx") ||
      !existsSync(resolve(root, page.source)) || (page.contentSource && (!(page.article ? page.contentSource === "content/editorial.json" : /^components\/marketing\/[A-Za-z]+\.tsx$/.test(page.contentSource)) || !existsSync(resolve(root, page.contentSource))))) {
    throw new Error("Incomplete or missing public page: " + page.path);
  }
  if (titles.has(page.title) || !/^\d{4}-\d{2}-\d{2}$/.test(page.lastmod) || !Number.isFinite(Date.parse(page.lastmod)) || new Date(page.lastmod).toISOString().slice(0, 10) !== page.lastmod || Date.parse(page.lastmod) > Date.now()) throw new Error("Duplicate title or invalid lastmod: " + page.path);
  if (!page.seoTitle || page.seoTitle.length > 70 || seoTitles.has(page.seoTitle) || !page.seoDescription || page.seoDescription.length > 155) throw new Error("Missing, duplicate or too-long metadata: " + page.path);
  seoTitles.add(page.seoTitle);
  paths.add(page.path);
  titles.add(page.title);
}
const intro = "# Kindred Stars\n\n> Astrology-based dating platform for exploring compatibility and meaningful connections. Astrology is for entertainment and self-reflection, not a scientifically validated predictor of relationship success.\n";
const url = (page) => origin + page.path;
const map = groups.map(group => {
  const entries = pages.filter(page => page.group === group);
  return "## " + group + "\n\n" + (entries.length ? entries.map(page => "- [" + page.title + "](" + url(page) + "): " + page.description).join("\n") : "No published pages in this category yet.");
}).join("\n\n");
const overview = intro + "\n" + map + "\n";
const full = intro + "\nThis document contains the reviewed editorial pages in full and summaries of existing application and policy pages. Follow canonical links for the current original pages. Authenticated and user-generated content is excluded.\n\n" +
  pages.map(page => "## " + page.title + "\n\nCanonical URL: " + url(page) + "\n\n" + page.markdown.replace(/\]\((\/[^)]*)\)/g, "](" + origin + "$1)") + "\n").join("\n---\n\n");
for (const [name, body] of [["llms.txt", overview], ["llms-full.txt", full], ["zodiac-compatibility-matrix.csv", zodiacCsv()]]) {
  const file = resolve(root, "public", name);
  if (process.argv.includes("--check")) {
    if (!existsSync(file) || readFileSync(file, "utf8") !== body) throw new Error(name + " is stale; run npm run discovery:generate");
  } else {
    writeFileSync(file, body, "utf8");
  }
}
const routesFile = resolve(root, "content/public-paths.json");
const routeList = JSON.stringify(pages.map(page => page.path).sort(), null, 2) + "\n";
if (process.argv.includes("--check")) {
  if (!existsSync(routesFile) || readFileSync(routesFile, "utf8") !== routeList) throw new Error("Public route list is stale");
} else {
  writeFileSync(routesFile, routeList, "utf8");
}
console.log("Validated " + pages.length + " public discovery pages.");
