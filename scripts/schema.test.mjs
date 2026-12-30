import test from "node:test";
import assert from "node:assert/strict";
import * as s from "../lib/discovery/schema.mjs";

test("brand schemas have shared identity, real URLs and no unverifiable ratings or reviews", () => {
  const org = s.organizationSchema(), website = s.webSiteSchema(), app = s.softwareApplicationSchema();
  assert.equal(website.publisher["@id"], org["@id"]);
  assert.equal(app.publisher["@id"], org["@id"]);
  assert.ok(app.description.includes("not a scientifically validated predictor"));
  for (const entry of [org, website, app]) {
    assert.equal(entry["@context"], "https://schema.org");
    assert.ok(entry.url.startsWith("https://www.kindredstars.org"));
    assert.ok(!entry.aggregateRating && !entry.review);
  }
});
test("breadcrumbs and FAQs use the same order and text as the visible content", () => {
  const items = [{ name: "Home", path: "/" }, { name: "Safety", path: "/safety" }];
  const crumbs = s.breadcrumbListSchema(items);
  assert.deepEqual(crumbs.itemListElement.map(item => [item.position, item.name]), [[1, "Home"], [2, "Safety"]]);
  const faq = s.faqPageSchema([{ question: "Question?", answer: "Answer." }]);
  assert.equal(faq.mainEntity[0].acceptedAnswer.text, "Answer.");
  assert.throws(() => s.faqPageSchema([{ question: "", answer: "" }]));
});
test("all editorial schema constructors produce parseable JSON-LD and require real fields", () => {
  const author = { name: "Test Author", url: "https://example.org/author" };
  const product = { name: "Test app", description: "Description", url: "https://example.org" };
  const itemReviewed = { "@type": "Product", name: product.name, url: product.url };
  const samples = [
    s.articleSchema({ headline: "Test", description: "Test", author, path: "/test", image: "https://example.org/image.png", datePublished: "2026-01-01", dateModified: "2026-01-02", wordCount: 600 }),
    s.productSchema(product),
    s.itemListSchema([{ name: product.name, url: product.url }]),
    s.reviewSchema({ verified: true, itemReviewed, author: author.name, body: "Test review", rating: 4 }),
    s.aggregateRatingSchema({ verified: true, itemReviewed, rating: 4, count: 2 }),
    s.howToSchema("Test", [{ name: "Step", text: "Do it." }]),
    s.datasetSchema({ name: "Test", description: "Test", url: "https://example.org/data", creator: "Test", datePublished: "2026-01-01", distribution: [{ url: "https://example.org/data.csv", format: "text/csv" }] }),
  ];
  for (const sample of samples) assert.deepEqual(JSON.parse(s.serializeSchema(sample)), sample);
  assert.throws(() => s.reviewSchema({ verified: false }));
  assert.throws(() => s.aggregateRatingSchema({ verified: true, itemReviewed, rating: 5, count: 0 }));
  assert.throws(() => s.schema("Article", {}));
});
test("JSON-LD serialization cannot terminate the script element", () => {
  const encoded = s.serializeSchema({ description: "</script><script>alert(1)</script>&" });
  assert.ok(!encoded.includes("<"));
  assert.equal(JSON.parse(encoded).description, "</script><script>alert(1)</script>&");
});
