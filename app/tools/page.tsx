import Link from "next/link";
import { EditorialHeader } from "@/components/discovery/EditorialPage";
import { Breadcrumbs } from "@/components/discovery/Breadcrumbs";
import { publicMetadata } from "@/lib/discovery/metadata";
export const metadata=publicMetadata("/tools");
export const dynamic="force-static";
export default function Page(){return <div className="min-h-screen bg-[#faf8f4] text-stone-900"><EditorialHeader/><main id="main-content" tabIndex={-1} className="max-w-3xl mx-auto px-5 py-12"><Breadcrumbs items={[{name:"Home",path:"/"},{name:"Tools",path:"/tools"}]}/><h1 className="my-8 font-serif text-4xl">Free dating tools</h1><p className="leading-8">Use these browser-only, privacy-conscious tools to prepare a profile or explore which dating app features suit your preferences. They are free to use and do not require a Kindred Stars account.</p><ul className="mt-8 space-y-5"><li><Link href="/tools/profile-grader" className="text-indigo-800 underline font-semibold">Dating profile checklist</Link><p>Review six profile basics without uploading a photo.</p></li><li><Link href="/tools/which-dating-app-quiz" className="text-indigo-800 underline font-semibold">Dating app quiz</Link><p>Compare discovery styles based on your preferences.</p></li></ul></main></div>}
