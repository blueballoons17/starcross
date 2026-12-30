import { EditorialHeader } from "@/components/discovery/EditorialPage";
import { Breadcrumbs } from "@/components/discovery/Breadcrumbs";
import { publicMetadata } from "@/lib/discovery/metadata";
import stats from "@/content/stats.json";
export const metadata=publicMetadata("/research");
export const dynamic="force-static";
export default function Page(){return <div className="min-h-screen bg-[#faf8f4] text-stone-900"><EditorialHeader/><main id="main-content" tabIndex={-1} className="max-w-3xl mx-auto px-5 py-12"><Breadcrumbs items={[{name:"Home",path:"/"},{name:"Research",path:"/research"}]}/><h1 className="my-8 font-serif text-4xl">Online dating research and statistics</h1><p className="leading-8">These dated statistics come from external research and public census data, not a Kindred Stars survey. Read the original source to understand the population, sample and question behind each result.</p>{stats.map(s=><section key={s.id} className="p-5 bg-white border border-stone-200 rounded-xl my-5"><h2 className="font-serif text-3xl text-indigo-900">{s.label}</h2><p className="mt-3">{s.statement}</p><p className="mt-2 text-sm">{s.context}</p><a href={s.source} className="text-indigo-800 underline block mt-3">Original published research</a></section>)}<p>We have not published an original Kindred Stars survey or claimed any app-specific success rate.</p></main></div>}
