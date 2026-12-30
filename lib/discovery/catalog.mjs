import existing from "../../content/public-pages.json" with { type: "json" };
import articles from "../../content/editorial.json" with { type: "json" };
import apps from "../../content/apps.json" with { type: "json" };
import stats from "../../content/stats.json" with { type: "json" };

/** @typedef {(typeof articles)[number]} Article */
/** @typedef {(typeof apps)[number]} App */
/** @typedef {(typeof stats)[number]} Stat */
/** @typedef {{name:string,url:string}} SourceLink */
/** @typedef {{path:string,title:string,seoTitle:string,seoDescription:string,description:string,group:string,source:string,contentSource?:string,lastmod:string,markdown:string,article:Article|null}} PublicPage */

export const editorial = articles;
export const appsById = new Map(apps.map(app => [app.id, app]));
export const statsById = new Map(stats.map(stat => [stat.id, stat]));
/** @param {Article} article */
export function articlePath(article) {
  if (article.kind === "comparison") return "/vs/" + article.slug;
  if (article.kind === "guide") return "/guides/" + article.slug;
  return "/" + article.slug;
}
/** @param {string} kind */
export function articleSource(kind) {
  return kind === "comparison" ? "app/vs/[slug]/page.tsx" : kind === "guide" ? "app/guides/[slug]/page.tsx" : "app/[slug]/page.tsx";
}
/** @param {string} kind @param {string} slug @returns {Article | undefined} */
export function getArticle(kind, slug) {
  return articles.find(article => article.kind === kind && article.slug === slug);
}
/** @param {Article} article @returns {App[]} */
export function getApps(article) {
  return article.appIds.map(id => {
    const app = appsById.get(id);
    if (!app) throw new Error("Unknown app ID: " + id);
    return app;
  });
}
/** @param {Article} article @returns {Stat} */
export function getStat(article) {
  const stat = statsById.get(article.statId);
  if (!stat) throw new Error("Missing statistic: " + article.statId);
  return stat;
}
/** @param {Article} article */
export function wordCount(article) {
  return [article.summary, ...article.sections.flatMap(section => section.paragraphs)].join(" ").match(/\b[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*\b/gu)?.length ?? 0;
}
/** @param {Article} article @returns {SourceLink[]} */
export function articleSources(article) {
  const stat = getStat(article);
  const links = [{ name: stat.publisher + " — source", url: stat.source }, ...article.sources];
  for (const app of getApps(article)) {
    links.push({ name: app.name + " — product information", url: app.source });
    if (app.priceSource) links.push({ name: app.name + " — pricing information", url: app.priceSource });
  }
  return [...new Map(links.map(link => [link.url, link])).values()];
}
/** @param {Article} article */
export function articleMarkdown(article) {
  const stat = getStat(article);
  const compared = getApps(article);
  const table = compared.length ? ["| App | Best for | Pricing | Strength | Trade-off |", "| --- | --- | --- | --- | --- |", ...compared.map(app => "| [" + app.name + "](" + app.url + ") | " + app.bestFor + " | " + app.price + " | " + app.strength + " | " + app.tradeoff + " |")].join("\n") + "\n\n" : "";
  return "Published by " + article.author + " · Last reviewed " + article.lastmod + "\n\n" + article.summary + "\n\n" + stat.statement + " " + stat.context + " [Source](" + stat.source + ")\n\n" + table +
    article.sections.map(section => "### " + section.heading + "\n\n" + section.paragraphs.join("\n\n")).join("\n\n") + "\n\n### Frequently asked questions\n\n" +
    article.faq.map(item => "**" + item.question + "**\n\n" + item.answer).join("\n\n") + "\n\n### Sources\n\n" +
    articleSources(article).map(link => "- [" + link.name + "](" + link.url + ")").join("\n") + "\n\n### Related reading\n\n" +
    article.related.map(path => "- [" + path + "](" + path + ")").join("\n");
}
/** @type {PublicPage[]} */
export const publicPages = [
  ...existing.map(page => ({ ...page, article: null })),
  ...editorial.map(article => ({
    path: articlePath(article),
    title: article.title,
    seoTitle: article.seoTitle,
    seoDescription: article.seoDescription,
    description: article.seoDescription,
    group: article.kind === "comparison" ? "Comparisons" : article.kind === "guide" ? "Guides" : "Listicles",
    source: articleSource(article.kind),
    contentSource: "content/editorial.json",
    lastmod: article.lastmod,
    markdown: articleMarkdown(article),
    article,
  }))
];

