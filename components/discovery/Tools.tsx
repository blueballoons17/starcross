"use client";
import { useState } from "react";
import apps from "@/content/apps.json";
const checklist = [
  "My profile has a clear, recent photo of me.",
  "I explain what kind of connection I am looking for.",
  "I include two specific interests or activities.",
  "At least one prompt gives someone an easy conversation starter.",
  "My profile does not disclose my home address, schedule, or other sensitive details.",
  "My photos and words represent me honestly.",
];
export function ProfileChecklist(){
 const [checked,setChecked]=useState<string[]>([]);
 return <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8"><fieldset><legend className="font-semibold text-xl mb-4">Review your profile</legend>{checklist.map(item=><label key={item} className="flex items-start gap-3 py-3 cursor-pointer"><input type="checkbox" className="mt-1 h-5 w-5 accent-indigo-800" checked={checked.includes(item)} onChange={e=>setChecked(prev=>e.target.checked?[...prev,item]:prev.filter(x=>x!==item))}/><span>{item}</span></label>)}</fieldset><p aria-live="polite" className="mt-5 bg-indigo-50 rounded-lg p-4 font-medium">{checked.length} of {checklist.length} profile basics checked. {checked.length===checklist.length?"You have covered these basics; keep refining based on your own preferences.":"Review the remaining items when you are comfortable."}</p></div>;
}
const goals=[{id:"prompts",label:"Detailed prompts and comments",apps:["hinge","coffee-meets-bagel"]},{id:"browse",label:"A straightforward swipe-based approach",apps:["tinder","bumble"]},{id:"curated",label:"Fewer, more focused suggestions",apps:["coffee-meets-bagel","the-league"]},{id:"astrology",label:"Astrology as a conversation starter",apps:["kindred-stars","hinge"]}];
export function AppQuiz(){
 const [goal,setGoal]=useState(""),[pace,setPace]=useState(""),[submitted,setSubmitted]=useState(false);
 const selected=goals.find(g=>g.id===goal);
 return <form onSubmit={e=>{e.preventDefault();setSubmitted(true)}} className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8">
 <fieldset><legend className="font-semibold text-xl">Which discovery style appeals to you?</legend>{goals.map(g=><label key={g.id} className="flex gap-3 items-start py-3"><input required type="radio" name="goal" value={g.id} checked={goal===g.id} onChange={()=>{setGoal(g.id);setSubmitted(false)}} className="mt-1 accent-indigo-800"/>{g.label}</label>)}</fieldset>
 <fieldset className="mt-5"><legend className="font-semibold text-xl">How much time would you like to spend?</legend>{["A few minutes at a time","A longer session when I am free"].map(p=><label key={p} className="flex gap-3 items-start py-3"><input required type="radio" name="pace" checked={pace===p} onChange={()=>{setPace(p);setSubmitted(false)}} className="mt-1 accent-indigo-800"/>{p}</label>)}</fieldset>
 <button className="mt-5 bg-indigo-900 text-white rounded-full px-5 py-3" type="submit">Show apps to explore</button>
 {submitted&&selected&&<section aria-live="polite" className="mt-6 bg-indigo-50 p-5 rounded-xl"><h2 className="font-semibold text-xl">Options to compare</h2>{selected.apps.map(id=>{const app=apps.find(a=>a.id===id);return app&&<div key={id} className="mt-4"><a href={app.url} className="font-semibold text-indigo-800 underline">{app.name}</a><p>{app.bestFor}. {app.tradeoff}</p></div>})}<p className="mt-4 text-sm">{pace==="A few minutes at a time"?"Try a short, intentional check-in and see how the experience feels.":"Use your time to read profiles thoughtfully rather than maximizing swipes."} These are feature-based suggestions, not predictions of matches or success.</p></section>}
 </form>;
}
