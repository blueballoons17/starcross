import * as s from "@/lib/discovery/schema.mjs";

type Breadcrumb = { name: string; path: string };
type Faq = { question: string; answer: string };
type LinkedItem = { name: string; url: string };
type Product = LinkedItem & { description: string; image?: string };
type ReviewSubject = { "@type": "Product" | "SoftwareApplication"; name: string; url: string };

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: s.serializeSchema(data) }} />;
}
export function OrganizationSchema() { return <JsonLd data={s.organizationSchema()} />; }
export function WebSiteSchema() { return <JsonLd data={s.webSiteSchema()} />; }
export function SoftwareApplicationSchema() { return <JsonLd data={s.softwareApplicationSchema()} />; }
export function BreadcrumbListSchema({ items }: { items: Breadcrumb[] }) { return <JsonLd data={s.breadcrumbListSchema(items)} />; }
export function ArticleSchema({ article }: { article: { headline: string; description: string; datePublished: string; dateModified: string; author: LinkedItem & { type?: "Person" | "Organization" }; image: string; wordCount: number; path: string } }) { return <JsonLd data={s.articleSchema(article)} />; }
export function FAQPageSchema({ items }: { items: Faq[] }) { return <JsonLd data={s.faqPageSchema(items)} />; }
export function ItemListSchema({ items }: { items: LinkedItem[] }) { return <JsonLd data={s.itemListSchema(items)} />; }
export function ProductSchema({ product }: { product: Product }) { return <JsonLd data={s.productSchema(product)} />; }
export function ReviewSchema({ review }: { review: { verified: true; itemReviewed: ReviewSubject; author: string; body: string; rating: number } }) { return <JsonLd data={s.reviewSchema(review)} />; }
export function AggregateRatingSchema({ rating }: { rating: { verified: true; itemReviewed: ReviewSubject; rating: number; count: number } }) { return <JsonLd data={s.aggregateRatingSchema(rating)} />; }
export function HowToSchema({ name, steps }: { name: string; steps: { name: string; text: string }[] }) { return <JsonLd data={s.howToSchema(name, steps)} />; }
export function DatasetSchema({ dataset }: { dataset: { name: string; description: string; url: string; creator: string; datePublished: string; distribution: { url: string; format: string }[]; license?: string } }) { return <JsonLd data={s.datasetSchema(dataset)} />; }
