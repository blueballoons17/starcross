import { notFound } from "next/navigation";
import { EditorialPage } from "@/components/discovery/EditorialPage";
import { editorial, getArticle, articlePath } from "@/lib/discovery/catalog.mjs";
import { publicMetadata } from "@/lib/discovery/metadata";

export const dynamic = "force-static";
export const revalidate = 86400;
export const dynamicParams = false;
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return editorial.filter(article => article.kind === "comparison").map(article => ({ slug: article.slug }));
}
export async function generateMetadata({ params }: Props) {
  const article = getArticle("comparison", (await params).slug);
  if (!article) notFound();
  return publicMetadata(articlePath(article));
}
export default async function Page({ params }: Props) {
  const article = getArticle("comparison", (await params).slug);
  if (!article) notFound();
  return <EditorialPage article={article} />;
}
