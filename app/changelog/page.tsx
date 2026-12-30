import { EditorialHeader } from "@/components/discovery/EditorialPage";
import { Breadcrumbs } from "@/components/discovery/Breadcrumbs";
export const dynamic="force-static";
import { publicMetadata } from "@/lib/discovery/metadata";
export const metadata=publicMetadata("/changelog");
export default function Page(){return <div className="min-h-screen bg-[#faf8f4] text-stone-900"><EditorialHeader/><main id="main-content" tabIndex={-1} className="max-w-3xl mx-auto px-5 py-12"><Breadcrumbs items={[{name:"Home",path:"/"},{name:"Changelog",path:"/changelog"}]}/><h1 className="my-8 font-serif text-4xl">Discovery changelog</h1><article className="rounded-xl border border-stone-200 bg-white p-6"><h2 className="font-serif text-2xl"><time dateTime="2026-12-30">December 30, 2026</time></h2><p className="mt-4 leading-7">Editorial discovery improvements: reviewed dating guides, comparison pages, author disclosure, public feeds, research source summaries and browser-only dating tools. These are informational additions, not changes to the matching algorithm.</p></article></main></div>}
