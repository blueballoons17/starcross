import pages from "../../content/public-pages.json" with { type: "json" };

export const ORIGIN = "https://www.kindredstars.org";
export const CATEGORIES = ["pages", "comparisons", "cities", "guides", "listicles", "news"];
const categoryByGroup = { Core: "pages", Research: "pages", Comparisons: "comparisons", Cities: "cities", Guides: "guides", Listicles: "listicles", News: "news" };
const escapeXml = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[char]);
export const publicPages = pages;
export const pagesFor = category => pages.filter(page => categoryByGroup[page.group] === category);
const declaration = '<?xml version="1.0" encoding="UTF-8"?>';
const ns = "http://www.sitemaps.org/schemas/sitemap/0.9";
const latest = entries => entries.map(page => page.lastmod).sort().at(-1);
export function sitemapIndex() {
  const entries = CATEGORIES.map(category => ({ category, pages: pagesFor(category) })).filter(entry => entry.pages.length);
  return [declaration, '<sitemapindex xmlns="' + ns + '">', ...entries.map(entry =>
    "  <sitemap><loc>" + ORIGIN + "/sitemap-" + entry.category + ".xml</loc><lastmod>" + latest(entry.pages) + "</lastmod></sitemap>"
  ), "</sitemapindex>"].join("\n") + "\n";
}
export function sitemapUrls(category) {
  const entries = pagesFor(category);
  if (!entries.length) return null;
  return [declaration, '<urlset xmlns="' + ns + '">', ...entries.map(page =>
    "  <url><loc>" + escapeXml(ORIGIN + page.path) + "</loc><lastmod>" + page.lastmod +
    "</lastmod><changefreq>" + (page.path === "/" ? "weekly" : "monthly") +
    "</changefreq><priority>" + (page.path === "/" ? "1.0" : "0.7") + "</priority></url>"
  ), "</urlset>"].join("\n") + "\n";
}
export function sitemapResponse(body) {
  return body === null ? new Response("No published URLs in this category", { status: 404 }) : new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" } });
}
