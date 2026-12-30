import Link from "next/link";
import { EditorialHeader } from "@/components/discovery/EditorialPage";
import { Breadcrumbs } from "@/components/discovery/Breadcrumbs";
import { publicMetadata } from "@/lib/discovery/metadata";
import cities from "@/content/cities.json";
export const metadata=publicMetadata("/cities");
export const dynamic="force-static";
export default function Page(){return <div className="min-h-screen bg-[#faf8f4] text-stone-900"><EditorialHeader/><main id="main-content" tabIndex={-1} className="max-w-3xl mx-auto px-5 py-12"><Breadcrumbs items={[{name:"Home",path:"/"},{name:"Cities",path:"/cities"}]}/><h1 className="my-8 font-serif text-4xl">Dating guides by city</h1><p className="leading-8">Explore local guides with documented community context, practical travel considerations, and dating app feature comparisons. We do not estimate local app membership without verified data.</p><ul className="mt-8 space-y-5">{cities.map(c=><li key={c.id} className="rounded-xl border border-stone-200 bg-white p-6"><Link className="font-serif text-2xl text-indigo-800 underline" href={c.guidePath}>{c.name}, {c.state}</Link><p className="mt-3">Population estimate: {c.population.toLocaleString("en-US")} ({c.populationReferenceDate}). <a className="underline text-indigo-800" href={c.populationSource}>Census source</a></p></li>)}</ul></main></div>}
