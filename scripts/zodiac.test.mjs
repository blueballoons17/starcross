import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { zodiacCompatibility, zodiacCsv, zodiacMatrix, signs } from "../lib/discovery/zodiac.mjs";
import { editorial, publicPages, appsById } from "../lib/discovery/catalog.mjs";
test("all 144 ordered zodiac pairs are finite, symmetric and calculated from documented weights",()=>{
  const matrix = zodiacMatrix();
  assert.equal(signs.length,12);
  assert.equal(matrix.length,144);
  assert.equal(new Set(matrix.map(r=>r.a.name+"|"+r.b.name)).size,144);
  for(const r of matrix){
    assert.ok(Number.isInteger(r.score) && r.score>=0 && r.score<=100);
    assert.equal(r.score,Math.round(.45*r.element+.25*r.modality+.30*r.pattern));
    assert.equal(r.score,zodiacCompatibility(r.b.name,r.a.name).score);
    assert.equal(r.prompts.length,3);
  }
  assert.deepEqual([zodiacCompatibility("Aries","Leo").element,zodiacCompatibility("Aries","Leo").modality,zodiacCompatibility("Aries","Leo").pattern],[90,85,90]);
  assert.deepEqual([zodiacCompatibility("Aries","Taurus").element,zodiacCompatibility("Aries","Taurus").pattern],[55,60]);
  assert.equal(zodiacCompatibility("Aries","Libra").distance,6);
  assert.throws(()=>zodiacCompatibility("unknown","Libra"));
  assert.throws(()=>zodiacCompatibility("Aries",""));
});
test("public CSV and model match, and all new discovery pages are registered",()=>{
  const csv=readFileSync(new URL("../public/zodiac-compatibility-matrix.csv",import.meta.url),"utf8");
  assert.equal(csv,zodiacCsv());
  assert.equal(csv.trim().split("\n").length,145);
  for(const path of ["/nuit-alternatives","/tools/zodiac-compatibility-calculator","/research/zodiac-compatibility-methodology","/press"]) assert.ok(publicPages.some(p=>p.path===path));
});
test("NUiT transition is documented with a primary source and not called a permanent closure",()=>{
  const source="https://nuitapp.com/cosmic-connection-blog/nuit-transition-news/";
  assert.equal(appsById.get("nuit").source,source);
  for(const slug of ["nuit-alternatives","kindred-stars-vs-nuit","best-astrology-dating-apps"]){
    const a=editorial.find(a=>a.slug===slug);
    assert.ok(a.summary.includes("discontinu"));
    assert.ok(a.sources.some(s=>s.url===source));
    assert.ok(a.related.includes("/tools/zodiac-compatibility-calculator"));
  }
});
