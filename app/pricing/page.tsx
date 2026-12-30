import { publicMetadata } from "@/lib/discovery/metadata";
import { Suspense } from "react";
import Link from "next/link";
import PricingContent from "@/components/marketing/PricingContent";
import { Breadcrumbs } from "@/components/discovery/Breadcrumbs";

// Keep default rendering so Stripe callback and autostart query parameters remain available.
export const revalidate = 86400;

function PricingFallback() {
  return (
    <main className="min-h-screen bg-stone-950 text-white px-4 pt-24 pb-20">
      <div className="max-w-sm mx-auto">
        <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Pricing", path: "/pricing" }]} className="text-stone-400 mb-8" />
        <h1 className="font-serif text-3xl font-semibold text-white mb-3">Find your cosmic match</h1>
        <p className="text-stone-400 mb-6">Start free. Upgrade whenever you’re ready.</p>
        <section className="rounded-3xl border border-indigo-500/40 bg-stone-900 p-7">
          <h2 className="text-xl font-semibold">Kindred Stars+</h2>
          <p className="text-4xl font-light mt-4">$14.99<span className="text-sm text-stone-400"> / month</span></p>
          <ul className="list-disc pl-5 space-y-2 text-sm text-stone-300 my-6">
            {["Unlimited swipes", "Message all your matches", "Full synastry chart", "Deep compatibility breakdown", "See who liked you", "Priority profile visibility"].map(feature => <li key={feature}>{feature}</li>)}
          </ul>
          <Link href="/signup" className="block text-center bg-indigo-600 rounded-xl p-3">Get started</Link>
        </section>
        <p className="text-center mt-5 text-sm"><Link className="underline" href="/signup">Continue for free — 5 matches, no card required</Link></p>
      </div>
    </main>
  );
}

export function generateMetadata() { return publicMetadata("/pricing"); }

export default function Page() {
  return <Suspense fallback={<PricingFallback />}><PricingContent /></Suspense>;
}
