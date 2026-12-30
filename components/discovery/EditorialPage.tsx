import Link from "next/link";
import { Breadcrumbs } from "@/components/discovery/Breadcrumbs";
import { ArticleSchema, FAQPageSchema, ItemListSchema, ProductSchema } from "@/components/schema";
import { articlePath, articleSources, getApps, getStat, publicPages, wordCount } from "@/lib/discovery/catalog.mjs";
import { relatedPages } from "@/lib/discovery/related.mjs";
import author from "@/content/authors/kindred-stars.json";
import { brand } from "@/lib/discovery/brand.mjs";

type Article = NonNullable<ReturnType<typeof import("@/lib/discovery/catalog.mjs").getArticle>>;
type App = ReturnType<typeof getApps>[number];
const date = (value: string) => new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(value));

export function CompareTable({ apps }: { apps: App[] }) {
  return <div className="overflow-x-auto rounded-xl border border-stone-200">
    <table className="w-full text-sm text-left border-collapse min-w-[680px]">
      <caption className="sr-only">Dating app feature and pricing comparison</caption>
      <thead className="bg-stone-100 text-stone-800"><tr>{["App", "Best for", "Pricing", "Strength", "Trade-off"].map(label => <th key={label} scope="col" className="p-4 font-semibold">{label}</th>)}</tr></thead>
      <tbody className="divide-y divide-stone-200">{apps.map(app => <tr key={app.id} className="align-top bg-white">
        <th scope="row" className="p-4"><a href={app.url} className="text-indigo-800 underline underline-offset-2">{app.name}</a></th>
        <td className="p-4">{app.bestFor}</td><td className="p-4">{app.price}</td><td className="p-4">{app.strength}</td><td className="p-4">{app.tradeoff}</td>
      </tr>)}</tbody>
    </table>
  </div>;
}

export function EditorialHeader() {
  return <header className="border-b border-stone-200 bg-[#faf8f4]">
    <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:text-indigo-900 focus:p-3 focus:underline">Skip to main content</a>
    <nav aria-label="Main" className="max-w-5xl mx-auto px-5 py-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
      <Link className="tracking-[.2em] font-semibold text-stone-900 mr-auto" href="/">kindred stars</Link>
      <Link href="/guides" className="text-stone-700 hover:underline">Guides</Link>
      <Link href="/vs" className="text-stone-700 hover:underline">Comparisons</Link>
      <Link href="/cities" className="text-stone-700 hover:underline">Cities</Link>
      <Link href="/tools" className="text-stone-700 hover:underline">Tools</Link>
      <Link href="/research" className="text-stone-700 hover:underline">Research</Link>
      <Link href="/pricing" className="text-stone-700 hover:underline">Pricing</Link>
      <Link href="/signup" className="rounded-full bg-stone-900 text-white px-4 py-2">Join free</Link>
    </nav>
  </header>;
}
export function EditorialPage({ article }: { article: Article }) {
  const path = articlePath(article);
  const apps = getApps(article);
  const stat = getStat(article);
  const breadcrumbs = [{ name: "Home", path: "/" }, ...(article.kind === "guide" ? [{ name: "Guides", path: "/guides" }] : article.kind === "comparison" ? [{ name: "Comparisons", path: "/vs" }] : []), { name: article.title, path }];
  return <div className="min-h-screen bg-[#faf8f4] text-stone-900">
    <EditorialHeader />
    <main id="main-content" tabIndex={-1} className="max-w-5xl mx-auto px-5 sm:px-8 py-10 lg:py-16">
      <Breadcrumbs items={breadcrumbs} />
      <article className="max-w-4xl mx-auto mt-8">
        <ArticleSchema article={{ headline: article.title, description: article.seoDescription, datePublished: article.publishedAt, dateModified: article.lastmod, author: { name: article.author, url: brand.origin + author.path, type: "Organization" }, image: brand.image, wordCount: wordCount(article), path }} />
        <FAQPageSchema items={article.faq} />
        {apps.length > 0 && <ItemListSchema items={apps.map(app => ({ name: app.name, url: app.url }))} />}
        {article.kind === "comparison" && apps.filter(app => app.id !== "kindred-stars").map(app => <ProductSchema key={app.id} product={{ name: app.name, url: app.url, description: app.bestFor }} />)}
        <header className="max-w-3xl">
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold leading-tight tracking-tight">{article.title}</h1>
          <p className="mt-4 text-sm text-stone-600">Published by <Link href={author.path} className="underline underline-offset-2">{article.author}</Link> · Last updated <time dateTime={article.lastmod}>{date(article.lastmod)}</time></p>
        </header>
        <p className="mt-8 p-5 sm:p-7 rounded-2xl bg-indigo-50 border border-indigo-100 text-base leading-relaxed text-indigo-950">{article.summary}</p>
        {article.kind !== "guide" && <p className="mt-3 text-sm leading-6 text-stone-600">Disclosure: Kindred Stars publishes this comparison and may be one of the listed products. We compare documented features, not independently measured dating success. <Link href={author.path} className="underline underline-offset-2">Editorial standards</Link>.</p>}
        {article.tags.includes("astrology") && <section className="mt-6 rounded-2xl bg-[#10142b] text-white p-5"><h2 className="font-serif text-xl">Try a free zodiac compatibility calculator</h2><p className="mt-2 text-indigo-100 text-sm">Choose two sun signs to see an illustrative score and conversation prompts. No account needed.</p><div className="mt-4 flex flex-wrap gap-3"><Link href="/tools/zodiac-compatibility-calculator" className="rounded-full bg-white text-stone-900 px-4 py-2 font-medium text-sm">Calculate compatibility</Link>{path!=="/nuit-alternatives" && <Link href="/nuit-alternatives" className="px-4 py-2 text-indigo-100 underline text-sm">NUiT alternatives</Link>}</div></section>}
        <aside className="my-8 rounded-xl border-l-4 border-indigo-700 bg-white p-5">
          <p className="font-serif text-3xl font-semibold text-indigo-900">{stat.label}</p>
          <p className="mt-2 leading-relaxed">{stat.statement}</p>
          <p className="mt-2 text-sm text-stone-600">{stat.context} <a className="text-indigo-800 underline underline-offset-2" href={stat.source}>{stat.publisher}, {stat.publishedAt.slice(0, 4)}</a>.</p>
        </aside>
        {apps.length > 0 && <section className="my-10"><h2 className="font-serif text-2xl font-semibold mb-4">Compare dating apps</h2><CompareTable apps={apps} /><p className="mt-3 text-xs text-stone-600">Features and subscription information may vary. Confirm current pricing and local availability before paying.</p></section>}
        <nav aria-label="On this page" className="my-8 rounded-xl border border-stone-200 bg-white p-5 lg:sticky lg:top-4 lg:float-right lg:ml-6 lg:w-52"><h2 className="font-semibold mb-3">On this page</h2><ul className="space-y-2 text-sm">{article.sections.map((section,i)=><li key={section.heading}><a href={"#section-"+(i+1)} className="text-indigo-800 underline underline-offset-2">{section.heading}</a></li>)}</ul></nav>
        <div className="max-w-3xl lg:pr-6">
          {article.sections.map((section, i) => <section key={section.heading} id={"section-" + (i + 1)} className="mt-10 scroll-mt-6">
            <h2 className="font-serif text-2xl font-semibold mb-4">{section.heading}</h2>
            {section.paragraphs.map(paragraph => <p key={paragraph} className="text-stone-700 leading-8 mb-4">{paragraph}</p>)}
          </section>)}
          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold mb-4">Frequently asked questions</h2>
            <dl className="divide-y divide-stone-200 border-y border-stone-200">{article.faq.map(item => <div key={item.question} className="py-5"><dt className="font-semibold">{item.question}</dt><dd className="text-stone-700 mt-2 leading-7">{item.answer}</dd></div>)}</dl>
          </section>
          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold mb-4">Sources</h2>
            <ul className="space-y-2 text-sm list-disc pl-5">{articleSources(article).map(link => <li key={link.url}><a href={link.url} className="text-indigo-800 underline underline-offset-2">{link.name}</a></li>)}</ul>
          </section>
          <section className="mt-12">
            <h2 className="font-serif text-2xl font-semibold mb-4">Related reading</h2>
            <ul className="space-y-3">{relatedPages(article).map(page => <li key={page.path}><Link href={page.path} className="text-indigo-800 underline underline-offset-2">{page.title}</Link></li>)}</ul>
          </section>
        </div>
        <section className="mt-12 p-6 rounded-2xl bg-[#10142b] text-white">
          <h2 className="font-serif text-2xl mb-3">Curious about astrology-based dating?</h2>
          <p className="text-stone-300 mb-5">Explore Kindred Stars as a conversation starter. Compatibility scores are entertainment and self-reflection, not relationship predictions.</p>
          <Link href="/pricing" className="inline-block px-5 py-3 rounded-full bg-white text-stone-900 font-medium">See how to get started</Link>
        </section>
      </article>
    </main>
    <footer className="border-t border-stone-200 px-5 py-8 text-center text-sm text-stone-600">
      <Link href="/privacy" className="underline">Privacy</Link>{" · "}<Link href="/terms" className="underline">Terms</Link>{" · "}<Link href="/safety" className="underline">Safety</Link>
    </footer>
  </div>;
}

export function EditorialHub({ kind, title, description, path }: { kind: "comparison" | "guide"; title: string; description: string; path: string }) {
  const featured = publicPages.filter(page => page.article?.kind === kind || page.article?.kind === "listicle");
  return <div className="min-h-screen bg-[#faf8f4] text-stone-900"><EditorialHeader />
    <main id="main-content" tabIndex={-1} className="max-w-4xl mx-auto px-5 py-14">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: title, path }]} />
      <h1 className="font-serif text-4xl sm:text-5xl font-semibold my-8">{title}</h1>
      <p className="max-w-2xl text-stone-700 leading-8">{description}</p>
      <ul className="mt-9 grid gap-4 sm:grid-cols-2">{featured.map(page => <li key={page.path}><Link href={page.path} className="block h-full rounded-2xl border border-stone-200 bg-white p-6 hover:border-indigo-500"><h2 className="font-serif text-xl font-semibold">{page.title}</h2><p className="text-stone-600 mt-3 text-sm leading-6">{page.description}</p><span className="inline-block mt-4 text-sm font-medium text-indigo-800">Read more</span></Link></li>)}</ul>
      <p className="mt-8 text-sm text-stone-600">We publish Kindred Stars and disclose that relationship in our comparisons. We use published product information and dated research, not unverified success claims.</p>
    </main>
  </div>;
}
