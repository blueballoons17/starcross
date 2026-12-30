import { brand } from "./brand.mjs";

const required = {
  Organization: ["name", "url", "logo"],
  WebSite: ["name", "url"],
  SoftwareApplication: ["name", "url", "description", "operatingSystem", "applicationCategory"],
  Article: ["headline", "datePublished", "dateModified", "author", "image", "wordCount", "mainEntityOfPage"],
  FAQPage: ["mainEntity"],
  BreadcrumbList: ["itemListElement"],
  ItemList: ["itemListElement"],
  Product: ["name", "description", "url"],
  Review: ["itemReviewed", "author", "reviewBody", "reviewRating"],
  AggregateRating: ["itemReviewed", "ratingValue", "ratingCount"],
  HowTo: ["name", "step"],
  Dataset: ["name", "description", "url", "creator", "datePublished", "distribution"],
};
const valid = value => value !== undefined && value !== null && value !== "" && (!Array.isArray(value) || value.length > 0);
export function schema(type, fields) {
  const data = { "@context": "https://schema.org", "@type": type, ...fields };
  if (!required[type] || required[type].some(key => !valid(data[key]))) throw new Error("Missing required " + type + " schema data");
  if (type === "Article" && (!Number.isInteger(data.wordCount) || data.wordCount <= 0 || !data.author.name || !data.author.url || !["Person", "Organization"].includes(data.author["@type"]) || !Number.isFinite(Date.parse(data.datePublished)) || !Number.isFinite(Date.parse(data.dateModified)) || Date.parse(data.dateModified) < Date.parse(data.datePublished))) throw new Error("Invalid article attribution, dates or word count");
  if (type === "Review" && (!Number.isFinite(data.reviewRating.ratingValue) || data.reviewRating.ratingValue < 1 || data.reviewRating.ratingValue > 5)) throw new Error("Invalid review rating");
  if (type === "AggregateRating" && (!Number.isInteger(data.ratingCount) || data.ratingCount < 1 || !Number.isFinite(data.ratingValue) || data.ratingValue < 1 || data.ratingValue > 5)) throw new Error("Invalid aggregate rating");
  return data;
}
export function serializeSchema(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}
export function organizationSchema() {
  return schema("Organization", {
    "@id": brand.origin + "/#organization", name: brand.name, url: brand.origin + "/", logo: brand.logo,
    contactPoint: { "@type": "ContactPoint", email: brand.contact, contactType: "customer support" },
    ...(brand.sameAs.length ? { sameAs: brand.sameAs } : {}),
  });
}
export function webSiteSchema() {
  return schema("WebSite", { "@id": brand.origin + "/#website", name: brand.name, url: brand.origin + "/", publisher: { "@id": brand.origin + "/#organization" }, inLanguage: "en" });
}
export function softwareApplicationSchema() {
  return schema("SoftwareApplication", { "@id": brand.origin + "/#application", name: brand.name, url: brand.origin + "/", description: brand.description, operatingSystem: "Web", applicationCategory: "LifestyleApplication", publisher: { "@id": brand.origin + "/#organization" } });
}
export function breadcrumbListSchema(items) {
  return schema("BreadcrumbList", { itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: brand.origin + item.path })) });
}
export function articleSchema(article) {
  return schema("Article", { headline: article.headline, description: article.description, datePublished: article.datePublished, dateModified: article.dateModified, author: { "@type": article.author.type ?? "Person", name: article.author.name, url: article.author.url }, publisher: { "@id": brand.origin + "/#organization" }, image: article.image, wordCount: article.wordCount, mainEntityOfPage: { "@type": "WebPage", "@id": brand.origin + article.path }, inLanguage: "en" });
}
export function faqPageSchema(items) {
  if (items.some(item => !item.question?.trim() || !item.answer?.trim())) throw new Error("Empty FAQ question or answer");
  return schema("FAQPage", { mainEntity: items.map(item => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })) });
}
export function itemListSchema(items) {
  if (items.some(item => !item.name || !item.url)) throw new Error("Invalid list item");
  return schema("ItemList", { itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, url: item.url })) });
}
export function productSchema(product) {
  return schema("Product", { name: product.name, description: product.description, url: product.url, ...(product.image ? { image: product.image } : {}) });
}
// Only call these with genuine first-party reviews or documented firsthand editorial testing.
// Never create review stars or counts from opinions, competitor websites or marketing estimates.
export function reviewSchema(review) {
  if (!review.verified) throw new Error("Review lacks verification");
  return schema("Review", { itemReviewed: review.itemReviewed, author: { "@type": "Person", name: review.author }, reviewBody: review.body, reviewRating: { "@type": "Rating", ratingValue: review.rating, bestRating: 5, worstRating: 1 } });
}
export function aggregateRatingSchema(rating) {
  if (!rating.verified) throw new Error("Aggregate rating lacks verification");
  return schema("AggregateRating", { itemReviewed: rating.itemReviewed, ratingValue: rating.rating, ratingCount: rating.count, bestRating: 5, worstRating: 1 });
}
export function howToSchema(name, steps) {
  if (steps.some(step => !step.name || !step.text)) throw new Error("Invalid HowTo step");
  return schema("HowTo", { name, step: steps.map(step => ({ "@type": "HowToStep", name: step.name, text: step.text })) });
}
export function datasetSchema(dataset) {
  return schema("Dataset", { name: dataset.name, description: dataset.description, url: dataset.url, creator: { "@type": "Organization", name: dataset.creator }, datePublished: dataset.datePublished, distribution: dataset.distribution.map(item => ({ "@type": "DataDownload", contentUrl: item.url, encodingFormat: item.format })), ...(dataset.license ? { license: dataset.license } : {}) });
}
