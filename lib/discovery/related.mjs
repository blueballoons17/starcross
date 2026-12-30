import { publicPages, articlePath } from "./catalog.mjs";

/** @param {NonNullable<(typeof publicPages)[number]["article"]>} article */
export function relatedPages(article) {
  const path = articlePath(article);
  const tags = new Set(article.tags);
  const candidates = publicPages.filter(page => page.path !== path && (page.article || article.related.includes(page.path)));
  return candidates.map(page => ({
    page,
    score: (page.article?.tags.filter(tag => tags.has(tag)).length ?? 0) * 3 + (article.related.includes(page.path) ? 2 : 0),
  })).sort((a, b) => b.score - a.score || b.page.lastmod.localeCompare(a.page.lastmod) || a.page.path.localeCompare(b.page.path)).slice(0, 5).map(item => item.page);
}
