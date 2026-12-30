import Link from "next/link";
import { EditorialHeader } from "@/components/discovery/EditorialPage";
import { Breadcrumbs } from "@/components/discovery/Breadcrumbs";
import { ZodiacCalculator } from "@/components/discovery/ZodiacCalculator";
import { publicMetadata } from "@/lib/discovery/metadata";
import { FAQPageSchema } from "@/components/schema";

const path = "/tools/zodiac-compatibility-calculator";
export const metadata = publicMetadata(path);
export const dynamic = "force-static";
const faq = [
  {question:"Is this zodiac compatibility calculator free?",answer:"Yes. Choose two sun signs to see a three-part illustrative score and conversation prompts, without creating an account or uploading birth details."},
  {question:"Does the score predict whether we will be compatible?",answer:"No. It is a symbolic entertainment heuristic, not a scientifically validated relationship measure or probability. Actual compatibility depends on shared goals, communication, respect and real behavior."},
  {question:"Is this a complete birth chart or synastry calculator?",answer:"No. This tool uses only sun signs. Full natal chart calculation requires birth time and place and astronomical planetary positions. The calculator's score also differs from Kindred Stars’ in-app matching heuristic."},
  {question:"Can I compare any two signs?",answer:"Yes. All twelve signs can be paired with all twelve signs, including the same sign; reversing the pair produces the same score."},
];
export default function Page() {
  return <div className="min-h-screen bg-[#faf8f4] text-stone-900"><EditorialHeader/>
    <main id="main-content" tabIndex={-1} className="max-w-3xl mx-auto px-5 py-10 sm:py-14">
      <Breadcrumbs items={[{name:"Home",path:"/"},{name:"Free tools",path:"/tools"},{name:"Zodiac compatibility calculator",path}]}/>
      <FAQPageSchema items={faq}/>
      <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight mt-8">Free zodiac compatibility calculator</h1>
      <p className="text-stone-600 text-lg leading-7 mt-4 mb-7">Explore any two zodiac signs, see how their elements and modalities interact in traditional astrology, and discover thoughtful questions to ask each other.</p>
      <ZodiacCalculator/>
      <section className="mt-10 space-y-4 leading-8 text-stone-700">
        <h2 className="font-serif text-2xl font-semibold text-stone-900">How the calculator works</h2>
        <p>The calculation compares 12 sun signs using three explicit dimensions: element pairing (45%), modality pairing (25%) and symbolic sign-wheel spacing (30%). The score is the weighted average, rounded to a whole number. The weights and point assignments are editorial choices rather than empirical findings.</p>
        <p>Only the selected signs enter the calculator. The calculation uses local browser state, does not require a profile or date of birth, and does not submit your selections to a calculator API. See our <Link className="text-indigo-800 underline" href="/privacy">privacy policy</Link> for general site analytics and data practices.</p>
        <p>For a transparent scoring table, a reproducible matrix of all 144 ordered sign combinations, and the distinction between this tool and full astrological charts, see the <Link href="/research/zodiac-compatibility-methodology" className="text-indigo-800 underline">public scoring methodology</Link>.</p>
      </section>
      <section className="mt-10"><h2 className="font-serif text-2xl font-semibold mb-4">Frequently asked questions</h2><dl className="border-y border-stone-200 divide-y divide-stone-200">{faq.map(item=><div key={item.question} className="py-5"><dt className="font-semibold">{item.question}</dt><dd className="mt-2 text-stone-600 leading-7">{item.answer}</dd></div>)}</dl></section>
      <section className="mt-10 rounded-2xl border border-stone-200 bg-white p-6"><h2 className="font-serif text-2xl">Explore more</h2><ul className="mt-4 space-y-3 text-indigo-800 underline"><li><Link href="/nuit-alternatives">NUiT alternatives and astrology dating apps</Link></li><li><Link href="/best-astrology-dating-apps">Compare astrology dating services</Link></li><li><Link href="/guides/birth-chart-compatibility">Learn about birth-chart compatibility</Link></li><li><Link href="/guides/how-kindred-stars-matching-works">How Kindred Stars matching works</Link></li><li><Link href="/tools/which-dating-app-quiz">Find a dating app that suits your preferences</Link></li></ul></section>
    </main></div>;
}
