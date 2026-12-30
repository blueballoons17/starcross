import Link from "next/link";
import { EditorialHeader } from "@/components/discovery/EditorialPage";
import { Breadcrumbs } from "@/components/discovery/Breadcrumbs";
import { publicMetadata } from "@/lib/discovery/metadata";
import { publicPages } from "@/lib/discovery/catalog.mjs";
import author from "@/content/authors/kindred-stars.json";

export const dynamic = "force-static";
export const metadata = publicMetadata(author.path);
export default function AuthorPage() {
  return <div className="min-h-screen bg-[#faf8f4] text-stone-900"><EditorialHeader /><main id="main-content" tabIndex={-1} className="max-w-3xl mx-auto px-5 py-12">
    <Breadcrumbs items={[{name:"Home",path:"/"},{name:author.name,path:author.path}]} />
    <h1 className="font-serif text-4xl mt-8 mb-5">About the Kindred Stars editorial team</h1>
    <p className="leading-8">{author.bio}</p>
    <h2 className="font-serif text-2xl mt-8 mb-4">Editorial standards</h2>
    <p className="leading-8">Our comparisons distinguish documented features from subjective trade-offs. Prices and availability can change; readers should consult each provider's current terms. Survey statistics retain their original dates and population definitions. Astrology is a conversation starter, not a validated relationship prediction.</p>
    <p className="mt-4 leading-8">For corrections, contact <a className="underline text-indigo-800" href="mailto:admin.kindredstars@gmail.com">admin.kindredstars@gmail.com</a>.</p>
    <h2 className="font-serif text-2xl mt-8 mb-4">Published articles</h2><ul className="space-y-3">{publicPages.filter(p=>p.article).map(p=><li key={p.path}><Link className="underline text-indigo-800" href={p.path}>{p.title}</Link></li>)}</ul>
  </main></div>;
}
