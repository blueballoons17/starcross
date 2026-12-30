import test from "node:test";
import assert from "node:assert/strict";
import { editorial, publicPages, wordCount, getApps, getStat, articlePath, articleSources } from "../lib/discovery/catalog.mjs";

function shingles(article) {
  const words = article.sections.flatMap(section => section.paragraphs).join(" ").toLowerCase().match(/[\p{L}\p{N}]+/gu);
  return new Set(words.slice(4).map((_, i) => words.slice(i, i + 5).join(" ")));
}
test("published editorial content is long enough, source-backed, and linked", () => {
  const paths = new Set(publicPages.map(page => page.path));
  const ids = new Set();
  for (const article of editorial) {
    assert.ok(wordCount(article) >= 500, article.slug + " is thin");
    assert.ok(["guide", "listicle", "comparison"].includes(article.kind));
    assert.ok(article.faq.length >= 2 && article.faq.every(item => item.question && item.answer));
    assert.ok(article.related.length >= 5 && article.related.length <= 8);
    assert.ok(article.related.every(path => path !== articlePath(article) && paths.has(path)));
    assert.ok(article.seoDescription.length <= 155);
    assert.ok(article.author && article.publishedAt && article.lastmod);
    assert.ok(article.tags.length >= 2 && new Set(article.tags).size === article.tags.length);
    assert.ok(article.publishedAt <= article.lastmod);
    const stat = getStat(article);
    assert.ok(stat.context && stat.source.startsWith("https://") && stat.publishedAt);
    assert.ok(!ids.has(stat.id), "Repeat stat within initial editorial batch");
    ids.add(stat.id);
    if (article.kind !== "guide") {
      const apps = getApps(article);
      assert.ok(apps.length >= 2);
      assert.ok(apps.find(app => app.id === "kindred-stars"));
      assert.notEqual(apps[0].id, "kindred-stars");
      for (const app of apps) assert.ok(app.source.startsWith("https://") && app.bestFor && app.price && app.tradeoff && app.strength);
    }
    assert.ok(articleSources(article).every(link => link.url.startsWith("https://")));
  }
});
test("article body copy is not templated duplication", () => {
  for (let i = 0; i < editorial.length; i++) for (let j = i + 1; j < editorial.length; j++) {
    const a = shingles(editorial[i]), b = shingles(editorial[j]);
    const ratio = [...a].filter(item => b.has(item)).length / Math.min(a.size, b.size);
    assert.ok(ratio <= 0.6, editorial[i].slug + " duplicates " + editorial[j].slug);
  }
});
