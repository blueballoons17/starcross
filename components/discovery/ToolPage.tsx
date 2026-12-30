import Link from "next/link";
import { EditorialHeader } from "./EditorialPage";
import { Breadcrumbs } from "./Breadcrumbs";
export function ToolPage({title,path,children,paragraphs}:{title:string,path:string,children:React.ReactNode,paragraphs:string[]}){
return <div className="min-h-screen bg-[#faf8f4] text-stone-900"><EditorialHeader/><main id="main-content" tabIndex={-1} className="mx-auto max-w-3xl px-5 py-12"><Breadcrumbs items={[{name:"Home",path:"/"},{name:"Tools",path:"/tools"},{name:title,path}]}/><h1 className="font-serif text-4xl sm:text-5xl my-7">{title}</h1>{children}<section className="mt-10"><h2 className="font-serif text-2xl mb-4">How to use your results</h2>{paragraphs.map(p=><p key={p} className="leading-8 mb-5 text-stone-700">{p}</p>)}</section><Link className="text-indigo-800 underline" href="/guides/how-to-start-online-dating">Read our guide to starting online dating</Link></main></div>;
}
