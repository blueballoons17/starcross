"use client";
import { useState } from "react";
import Link from "next/link";
import { signs, zodiacCompatibility } from "@/lib/discovery/zodiac.mjs";

export function ZodiacCalculator() {
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");
  const [result, setResult] = useState<ReturnType<typeof zodiacCompatibility> | null>(null);
  const [copyStatus, setCopyStatus] = useState("");
  const pick = (value: string, which: "first" | "second") => {
    if (which === "first") setFirst(value); else setSecond(value);
    setResult(null);
  };
  return <section aria-label="Zodiac compatibility calculator" className="ph-no-capture rounded-3xl bg-[#10142b] text-white p-5 sm:p-8 shadow-xl">
    <p className="text-indigo-200 text-sm leading-6">Two signs. Three symbolic dimensions. A conversation starter, not a prediction.</p>
    <form onSubmit={event => { event.preventDefault(); if (first && second) setResult(zodiacCompatibility(first, second)); }} className="mt-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {([{ id: "first", value: first, label: "Your sun sign" }, { id: "second", value: second, label: "Their sun sign" }] as const).map(field =>
          <div key={field.id}>
            <label htmlFor={"zodiac-" + field.id} className="block font-medium mb-2 text-sm">{field.label}</label>
            <select id={"zodiac-" + field.id} required value={field.value} onChange={e => pick(e.target.value, field.id)} className="block w-full bg-white text-stone-900 rounded-xl px-4 py-3 border-2 border-transparent focus:border-indigo-400 focus:outline-none">
              <option value="">Choose a sign</option>
              {signs.map(sign => <option key={sign.name} value={sign.name}>{sign.symbol} {sign.name}</option>)}
            </select>
          </div>)}
      </div>
      <button type="submit" disabled={!first || !second} className="mt-5 w-full rounded-xl bg-indigo-300 py-3.5 text-[#10142b] font-semibold disabled:opacity-45 disabled:cursor-not-allowed hover:bg-indigo-200 focus-visible:outline focus-visible:outline-offset-4 focus-visible:outline-white">
        Calculate compatibility
      </button>
      <p className="text-xs text-indigo-200 mt-3">Free · No sign-up · No birth date, time, or location needed</p>
    </form>
    {result && <div aria-live="polite" className="mt-7 border-t border-indigo-300/25 pt-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <p className="text-3xl sm:text-4xl font-serif">{result.a.symbol} {result.b.symbol}</p>
          <h2 className="mt-2 font-serif text-2xl">{result.a.name} &amp; {result.b.name}</h2>
          <p className="text-indigo-200 text-sm mt-1">{result.a.element} · {result.a.modality} / {result.b.element} · {result.b.modality}</p>
        </div>
        <div className="min-w-28 rounded-2xl border border-indigo-300/35 bg-indigo-300/10 p-4 text-center">
          <p className="text-4xl font-serif text-indigo-100 tabular-nums">{result.score}<span className="text-base text-indigo-200">/100</span></p>
          <p className="text-xs mt-1 text-indigo-200">Symbolic score</p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-6 text-indigo-100">This number is an arbitrary, transparent scoring heuristic, not a probability or measure of romantic success. It is separate from Kindred Stars’ in-app matching score.</p>
      <div className="mt-5 space-y-4">
        {[{name:"Element pairing",value:result.element,note:result.elementNote},{name:"Modality pairing",value:result.modality,note:result.modalityNote},{name:"Sign-wheel pattern",value:result.pattern,note:result.patternNote}].map(row =>
          <div key={row.name} className="rounded-xl bg-white/5 px-4 py-3">
            <div className="flex justify-between gap-4 text-sm font-semibold"><span>{row.name}</span><span>{row.value}/100</span></div>
            <div role="meter" aria-label={row.name} aria-valuenow={row.value} aria-valuemin={0} aria-valuemax={100} className="h-2 bg-white/15 rounded-full mt-2 overflow-hidden"><div className="h-full rounded-full bg-indigo-300" style={{width:row.value+"%"}}/></div>
            <p className="text-xs leading-5 text-indigo-100 mt-2">{row.note}</p>
          </div>)}
      </div>
      <h3 className="font-serif text-xl mt-7">Three things to ask each other</h3>
      <ul className="mt-3 space-y-2 list-disc pl-5 text-sm leading-6 text-indigo-100">{result.prompts.map(prompt => <li key={prompt}>{prompt}</li>)}</ul>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/signup" className="rounded-full px-5 py-3 bg-white text-[#10142b] text-sm font-semibold">Explore Kindred Stars</Link>
        <button type="button" onClick={() => {setFirst("");setSecond("");setResult(null);}} className="rounded-full px-5 py-3 border border-indigo-200/50 text-sm">Reset</button>
      </div>
    </div>}
    <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
      <Link href="/research/zodiac-compatibility-methodology" className="text-indigo-100 underline underline-offset-4">Read the scoring formula</Link>
      <button type="button" className="text-indigo-100 underline underline-offset-4" onClick={async()=>{try{await navigator.clipboard.writeText("https://www.kindredstars.org/tools/zodiac-compatibility-calculator");setCopyStatus("Link copied.");}catch{setCopyStatus("Copy the calculator URL from your address bar.");}}}>Copy calculator link</button><span role="status" className="text-xs text-indigo-200">{copyStatus}</span>
    </div>
  </section>;
}
