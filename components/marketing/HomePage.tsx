"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useInView, AnimatePresence, useScroll, useTransform, useSpring } from "framer-motion";
import { ArrowRight, Heart, Sparkles, Moon } from "lucide-react";
import dynamic from "next/dynamic";
import { AnimatedHero } from "@/components/ui/animated-hero";
// Lazy-load the orbital timeline — it has a setInterval running every 50 ms
// which causes constant re-renders; deferring keeps initial paint fast.
const RadialOrbitalTimeline = dynamic(
  () => import("@/components/ui/radial-orbital-timeline"),
  { ssr: false, loading: () => <div className="h-64" /> }
);
import { StarField } from "@/components/ui/star-field";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useRef, useEffect, useState } from "react";
import { useSession } from "next-auth/react";

const HERO_WORDS = [
  "truly compatible", "written for you", "cosmically aligned",
  "deeply resonant", "meant to last",
];

const HOW_IT_WORKS = [
  {
    id: 1, title: "Birth Chart", subtitle: "Step 1",
    content: "Enter your date, time, and place of birth. We calculate your Sun, Moon, and Rising signs to form your unique astrological fingerprint.",
    icon: "⊙", relatedIds: [2], energy: 100,
  },
  {
    id: 2, title: "Elements", subtitle: "Step 2",
    content: "We map your elemental makeup, fire, earth, air, water, and modal tendencies across cardinal, fixed, and mutable energies.",
    icon: "◈", relatedIds: [1, 3], energy: 90,
  },
  {
    id: 3, title: "Personality", subtitle: "Step 3",
    content: "Your chart generates a structured personality profile: emotional style, communication tendencies, relationship needs, and conflict patterns.",
    icon: "❋", relatedIds: [2, 4], energy: 85,
  },
  {
    id: 4, title: "Matching", subtitle: "Step 4",
    content: "Our engine scores compatibility across elemental harmony, sign synastry, emotional alignment, and communication style. 0–100.",
    icon: "◎", relatedIds: [3, 5], energy: 80,
  },
  {
    id: 5, title: "Connection", subtitle: "Step 5",
    content: "See why each match works, what to navigate, and shared traits, so you start every conversation with context, not guesswork.",
    icon: "✦", relatedIds: [4], energy: 75,
  },
];



// ── Synastry aspect data ─────────────────────────────────────────────────────
const SYNASTRY_ASPECTS = [
  { planet1: "♀ Venus", aspect: "trine",   planet2: "☽ Moon",    label: "Harmonic", col: "#818cf8" },
  { planet1: "☉ Sun",   aspect: "sextile", planet2: "♀ Venus",   label: "Flowing",  col: "#34d399" },
  { planet1: "☽ Moon",  aspect: "conjunct",planet2: "☽ Moon",    label: "Deep bond", col: "#f472b6" },
  { planet1: "↑ Rising",aspect: "trine",   planet2: "☉ Sun",     label: "Magnetic", col: "#f59e0b" },
];

function SynastryRow({ planet1, aspect, planet2, label, col }: typeof SYNASTRY_ASPECTS[0]) {
  return (
    <div className="flex items-center gap-2 py-1.5">
      <span className="text-[8px] text-stone-300 font-medium w-12 shrink-0">{planet1}</span>
      <div className="flex items-center gap-1 shrink-0">
        <div className="w-3 h-px" style={{ background: col }} />
        <span className="text-[7px] uppercase tracking-[0.08em]" style={{ color: col }}>{aspect}</span>
        <div className="w-3 h-px" style={{ background: col }} />
      </div>
      <span className="text-[8px] text-stone-300 font-medium w-12 shrink-0">{planet2}</span>
      <span className="ml-auto text-[6px] px-1.5 py-0.5 rounded-full border shrink-0"
        style={{ color: col, borderColor: `${col}40`, background: `${col}15` }}>
        {label}
      </span>
    </div>
  );
}

function CompatScore({ score }: { score: number }) {
  const r = 18, circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  return (
    <div className="relative w-12 h-12 flex items-center justify-center">
      <svg width="48" height="48" className="-rotate-90">
        <circle cx="24" cy="24" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="2" />
        <circle cx="24" cy="24" r={r} fill="none" stroke="#818cf8" strokeWidth="2.5"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="text-[11px] font-bold text-white">{score}</span>
        <span className="text-[5px] text-indigo-300 -mt-px">%</span>
      </div>
    </div>
  );
}

// ── Light cream synastry chart SVG ───────────────────────────────────────────
function SynastryChartSVG() {
  const cx = 68, cy = 68;
  const outerR = 56, innerR = 40;

  const planetsA = [
    { sym: "☉", deg: 118, col: "#f59e0b" },
    { sym: "☽", deg: 205, col: "#a5b4fc" },
    { sym: "♀", deg: 72,  col: "#f472b6" },
    { sym: "↑", deg: 330, col: "#34d399" },
  ];
  const planetsB = [
    { sym: "☉", deg: 42,  col: "#f59e0b" },
    { sym: "☽", deg: 162, col: "#a5b4fc" },
    { sym: "♀", deg: 112, col: "#f472b6" },
    { sym: "↑", deg: 288, col: "#34d399" },
  ];
  const toXY = (deg: number, r: number) => ({
    x: cx + r * Math.cos((deg - 90) * Math.PI / 180),
    y: cy + r * Math.sin((deg - 90) * Math.PI / 180),
  });

  return (
    <svg width="136" height="136" viewBox="0 0 136 136">
      {/* Cream fill + outer border */}
      <circle cx={cx} cy={cy} r={outerR + 10} fill="#FAF7F0" stroke="#E2D9C8" strokeWidth="1.2" />
      {/* Outer zodiac ring */}
      <circle cx={cx} cy={cy} r={outerR} fill="none" stroke="#C8BEAB" strokeWidth="0.9" />
      {/* Inner ring (dashed) */}
      <circle cx={cx} cy={cy} r={innerR} fill="none" stroke="#C8BEAB" strokeWidth="0.6" strokeDasharray="2,3" />
      {/* 12 zodiac dividers */}
      {Array.from({ length: 12 }, (_, i) => {
        const p1 = toXY(i * 30, innerR); const p2 = toXY(i * 30, outerR);
        return <line key={i} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#C4B99A" strokeWidth="0.5" opacity="0.5" />;
      })}
      {/* Aspect connection lines */}
      {[0, 1, 2].map(i => {
        const pa = toXY(planetsA[i].deg, innerR - 7);
        const pb = toXY(planetsB[i].deg, outerR - 7);
        return <line key={i} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y}
          stroke={planetsA[i].col} strokeWidth="0.9" opacity="0.45" strokeDasharray="2,2" />;
      })}
      {/* Center glyph */}
      <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" fill="#9CA3AF" opacity="0.55">✦</text>
      {/* Person A planets (inner ring) */}
      {planetsA.map((p, i) => {
        const pos = toXY(p.deg, innerR - 7);
        return (
          <g key={i}>
            <circle cx={pos.x} cy={pos.y} r="5" fill={p.col} opacity="0.85" />
            <text x={pos.x} y={pos.y + 1.5} textAnchor="middle" dominantBaseline="middle" fontSize="4.5" fill="white">{p.sym}</text>
          </g>
        );
      })}
      {/* Person B planets (outer ring) */}
      {planetsB.map((p, i) => {
        const pos = toXY(p.deg, outerR - 7);
        return (
          <g key={i}>
            <circle cx={pos.x} cy={pos.y} r="4.5" fill={p.col} opacity="0.85" />
            <text x={pos.x} y={pos.y + 1.5} textAnchor="middle" dominantBaseline="middle" fontSize="4" fill="white">{p.sym}</text>
          </g>
        );
      })}
    </svg>
  );
}

function AppPreview() {
  return (
    <div className="h-full w-full flex flex-col overflow-hidden bg-[#07091f] pt-[22px]">
      {/* pt-[22px] = dynamic island space */}

      {/* ── NavBar ───────────────────────────────────────────────── */}
      <div className="shrink-0 flex items-center justify-between px-3 py-2 border-b border-indigo-400/20 bg-[#07091f]/90 backdrop-blur-md">
        <span className="text-[7px] font-semibold text-white tracking-[0.28em]" style={{ fontFamily: "var(--font-inter)" }}>kindred stars</span>
        <div className="flex items-center gap-2.5">
          {["Discover","Matches","Astrology"].map((l, i) => (
            <span key={l} className={cn("text-[6px] uppercase tracking-[0.1em]", i === 2 ? "text-indigo-300 font-medium" : "text-stone-500")}>{l}</span>
          ))}
        </div>
      </div>

      {/* ── Cream synastry chart block ───────────────────────────── */}
      <div
        className="shrink-0 mx-2.5 mt-2.5 rounded-2xl overflow-hidden"
        style={{ background: "#FAF7F0", border: "1px solid #E2D9C8" }}
      >
        {/* Profiles + chart row */}
        <div className="flex items-center justify-between px-3 pt-3 pb-1">
          {/* Person A */}
          <div className="flex flex-col items-center gap-1 w-12 shrink-0">
                        <Image src="https://randomuser.me/api/portraits/women/44.jpg" alt="Illustrative profile portrait" width={40} height={40} className="w-9 h-9 rounded-full object-cover border-2 border-indigo-300/60" />
            <p className="text-[6px] text-stone-600 text-center leading-tight font-medium">Zara, 25</p>
            <p className="text-[5.5px] text-stone-400">♉ Taurus</p>
          </div>

          {/* SVG synastry chart — cream colored */}
          <div className="flex flex-col items-center gap-0.5">
            <SynastryChartSVG />
          </div>

          {/* Person B */}
          <div className="flex flex-col items-center gap-1 w-12 shrink-0">
                        <Image src="https://randomuser.me/api/portraits/women/26.jpg" alt="Illustrative profile portrait" width={40} height={40} className="w-9 h-9 rounded-full object-cover border-2 border-rose-300/60" />
            <p className="text-[6px] text-stone-600 text-center leading-tight font-medium">Sofia, 27</p>
            <p className="text-[5.5px] text-stone-400">♓ Pisces</p>
          </div>
        </div>

        {/* Score bar */}
        <div className="flex items-center justify-center gap-2 pb-2.5">
          <span className="text-[6px] text-stone-500 uppercase tracking-[0.12em]">Compatibility</span>
          <span className="text-[13px] font-bold text-indigo-700 leading-none">94%</span>
          <span className="text-[6px] text-stone-400 italic">Cosmic Match</span>
        </div>
      </div>

      {/* ── Key aspects ──────────────────────────────────────────── */}
      <div className="flex-1 min-h-0 overflow-hidden flex flex-col px-2.5 pt-2 gap-1.5">
        <p className="text-[5.5px] uppercase tracking-[0.16em] text-indigo-400/70 shrink-0">Key Aspects</p>
        <div className="flex-1 overflow-hidden bg-indigo-950/50 border border-indigo-400/15 rounded-xl px-2 divide-y divide-indigo-400/[0.07]">
          {SYNASTRY_ASPECTS.map((a) => (
            <SynastryRow key={a.planet1 + a.planet2} {...a} />
          ))}
        </div>

        {/* ── Elemental bars ─────────────────────────────────────── */}
        <div className="shrink-0 bg-white/[0.03] border border-indigo-400/10 rounded-xl px-2.5 py-2">
          <p className="text-[5.5px] uppercase tracking-[0.12em] text-indigo-400/60 mb-1.5">Elemental Harmony</p>
          {[
            { label: "Fire",  pct: 72, col: "#f59e0b" },
            { label: "Water", pct: 88, col: "#6366f1" },
            { label: "Air",   pct: 55, col: "#38bdf8" },
          ].map(e => (
            <div key={e.label} className="flex items-center gap-1.5 mb-1 last:mb-0">
              <span className="text-[5.5px] text-stone-400 w-6 shrink-0">{e.label}</span>
              <div className="flex-1 h-1 bg-white/[0.05] rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${e.pct}%`, backgroundColor: e.col, opacity: 0.85 }} />
              </div>
              <span className="text-[5.5px] text-stone-500 shrink-0">{e.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Bottom nav ───────────────────────────────────────────── */}
      <div className="shrink-0 border-t border-indigo-400/20 bg-[#0a0c22]/95 px-4 py-2.5 flex items-center justify-around">
        {[
          { icon: Heart,    label: "Discover",  active: false },
          { icon: Sparkles, label: "Matches",   active: false },
          { icon: Moon,     label: "Astrology", active: true  },
        ].map(({ icon: Icon, label, active }) => (
          <div key={label} className="flex flex-col items-center gap-0.5">
            <Icon className={cn("h-3.5 w-3.5", active ? "text-indigo-400" : "text-stone-600")} />
            <span className={cn("text-[6px] tracking-wide", active ? "text-indigo-300 font-medium" : "text-stone-600")}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Phone mockup with ContainerScroll-style tilt on scroll ───────────────────
function PhoneMockup() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "center 55%"],
  });
  // Smooth spring so the tilt feels fluid, not snappy
  const rawRotate = useTransform(scrollYProgress, [0, 1], [24, 0]);
  const rawScale  = useTransform(scrollYProgress, [0, 1], [0.86, 1]);
  const rotateX   = useSpring(rawRotate, { stiffness: 60, damping: 30 });
  const scale     = useSpring(rawScale,  { stiffness: 60, damping: 30 });

  return (
    <div ref={containerRef} className="flex justify-center" style={{ perspective: "1400px" }}>
      <motion.div
        style={{ rotateX, scale, willChange: "transform" }}
        className="relative rounded-[2.4rem] border-[3px] border-stone-800 bg-stone-950 overflow-hidden w-[260px] h-[520px]"
        // layered shadow: subtle ambient + strong drop
        initial={{ boxShadow: "0 48px 100px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04)" }}
        whileInView={{ boxShadow: "0 32px 80px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.06)" }}
        viewport={{ once: true }}
      >
        {/* Dynamic Island / notch */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-[22px] bg-stone-950 rounded-full z-20 border border-stone-700/40" />
        <AppPreview />
      </motion.div>
    </div>
  );
}

// ── Section nav links ─────────────────────────────────────────────────────────
const NAV_SECTIONS = [
  { id: "app-preview",  label: "The Experience" },
  { id: "astrology",    label: "Astrology"      },
  { id: "pricing-cta",  label: "Pricing"        },
];

// ── Page ─────────────────────────────────────────────────────────────────────

export default function HomePage() {
  const { data: session } = useSession();
  const isLoggedIn = !!session;
  const [isPremium, setIsPremium] = useState(false);
  const heroCTARef = useRef<HTMLDivElement>(null);
  const heroCTAInView = useInView(heroCTARef, { margin: "0px 0px 0px 0px" });

  useEffect(() => {
    if (!isLoggedIn) return;
    fetch("/api/user/status")
      .then((r) => r.json())
      .then((d) => { if (d.isPremium) setIsPremium(true); })
      .catch(() => {});
  }, [isLoggedIn]);

  return (
    <div className="min-h-screen bg-[#FAF8F4]">

      {/* ── Fixed header ─────────────────────────────────────────────────── */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/[0.07] bg-[#07091f]/80 backdrop-blur-md" style={{ transform: "translateZ(0)", willChange: "transform" }}>
        <div className="max-w-7xl mx-auto flex h-20 items-center gap-10 px-8">

          {/* Logo — large bold */}
          <Link href="/" className="shrink-0">
            <span
              className="text-4xl font-semibold text-white tracking-[0.25em]"
              style={{ fontFamily: "var(--font-inter)" }}
            >
              kindred stars
            </span>
          </Link>

          {/* Section nav links — centre */}
          <nav className="hidden md:flex items-center gap-1 flex-1">
            {NAV_SECTIONS.filter(({ id }) => !(id === "pricing-cta" && isLoggedIn && isPremium)).map(({ id, label }) => (
              <button
                key={id}
                onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })}
                className="px-4 py-1.5 text-sm font-medium text-white/60 hover:text-white border-b-2 border-transparent hover:border-white/40 transition-all"
              >
                {label}
              </button>
            ))}
          </nav>

          {/* CTA buttons — right */}
          <div className="flex items-center gap-2 ml-auto shrink-0">
            {isLoggedIn ? (
              <Button size="sm" asChild className="bg-white text-stone-900 hover:bg-stone-100 rounded-full px-5">
                <Link href="/discover">Open app →</Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" size="sm" asChild className="text-white/70 hover:text-white hover:bg-white/10 rounded-full px-5">
                  <Link href="/login">Sign in</Link>
                </Button>
                <Button size="sm" asChild className="bg-white text-stone-900 hover:bg-stone-100 rounded-full px-6 font-medium">
                  <Link href="/pricing">Get started</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main-content">
      {/* ── Hero — fixed behind everything, content slides over it ──────── */}
      <section
        id="hero"
        className="fixed inset-0 flex flex-col items-center justify-center px-6 overflow-hidden z-0"
        style={{ background: "#07091f" }}
      >
        <StarField count={200} />

        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: "radial-gradient(ellipse 65% 50% at 50% 42%, rgba(80,100,200,0.12) 0%, transparent 70%)" }}
        />

        <div className="absolute inset-0 items-center justify-center pointer-events-none hidden sm:flex">
          {[680, 490, 310, 155].map((d, i) => (
            <div
              key={d}
              className="absolute rounded-full border border-stone-700/25"
              style={{
                width: d, height: d,
                animation: `ring-spin ${42 + i * 18}s linear infinite ${i % 2 ? "reverse" : ""}`,
                opacity: 0.38 - i * 0.07,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 text-center max-w-3xl w-full">
          <motion.h1
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="font-serif text-stone-300 font-medium tracking-wide mb-3"
            style={{ fontSize: "clamp(1.1rem, 2.6vw, 1.5rem)" }}
          >
            Astrology-based dating
          </motion.h1>

          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="w-full overflow-hidden mb-10"
            style={{ height: "clamp(4rem, 9.5vw, 6.8rem)" }}
          >
            <div
              className="w-full h-full flex items-center justify-center font-serif font-semibold text-stone-100 tracking-tight"
              style={{ fontSize: "clamp(3rem, 8vw, 5.8rem)" }}
            >
              <span aria-hidden="true" className="w-full"><AnimatedHero words={HERO_WORDS} prefix="" suffix="" /></span>
            </div>
          </motion.div>

          <motion.p
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.32 }}
            className="text-base sm:text-lg text-stone-300 max-w-lg mx-auto leading-relaxed mb-4"
          >
            Kindred Stars helps you meet people and explore astrological compatibility through profiles, matching and a 0–100 compatibility score.
          </motion.p>
          <motion.p
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.38 }}
            className="text-sm text-stone-300 max-w-md mx-auto mb-12"
          >
            Use astrology as a conversation starter, not a prediction. Real compatibility comes from communication, shared values and mutual respect.
          </motion.p>


          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-3 justify-center"
          >
            {isLoggedIn ? (
              <Button size="lg" asChild className="bg-white text-stone-900 hover:bg-stone-100 px-10 rounded-full h-12 font-medium">
                <Link href="/discover">Go to Discover <ArrowRight className="h-4 w-4 ml-2" /></Link>
              </Button>
            ) : (
              <>
                <Button size="lg" asChild className="bg-white text-stone-900 hover:bg-stone-100 px-10 rounded-full h-12 font-medium">
                  <Link href="/pricing?autostart=true">Begin your journey <ArrowRight className="h-4 w-4 ml-2" /></Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="border-stone-700 text-stone-300 hover:bg-stone-800/50 rounded-full h-12 px-8">
                  <Link href="/login">Already a member</Link>
                </Button>
              </>
            )}
          </motion.div>
        </div>

      </section>

      {/* Spacer — pushes content below the fixed hero */}
      <div ref={heroCTARef} className="h-screen" aria-hidden="true" />

      {/* ── All content below slides over the fixed hero ─────────────────── */}
      <div className="relative z-10 overflow-x-hidden">

      {/* ── App preview + How it works — side by side ────────────────────── */}
      <section id="app-preview" className="bg-[#FAF8F4] overflow-hidden shadow-[0_-24px_60px_rgba(0,0,0,0.5)] py-24 px-6">
        <div className="max-w-6xl mx-auto">

          {/* Single centered heading above both columns */}
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="text-xs tracking-widest uppercase text-stone-400 block mb-4">
              The experience
            </span>
            <h2 className="font-serif text-4xl md:text-[3.2rem] font-semibold text-stone-900 leading-tight tracking-tight">
              Your cosmic matches,{" "}
              <span className="italic text-stone-500">beautifully surfaced</span>
            </h2>
            <p className="text-stone-500 text-base max-w-xl mx-auto mt-4 leading-relaxed">
              Explore the app’s compatibility breakdown and elemental harmony. The screens below are illustrative examples, not actual member profiles or results.
            </p>
          </motion.div>

          {/* Two columns — tops perfectly aligned */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">

            {/* ── Left: phone mockup ─────────────────────────────── */}
            <motion.div
              initial={false}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center"
            >
              <PhoneMockup />
            </motion.div>

            {/* ── Right: how it works ────────────────────────────── */}
            <motion.div
              id="how-it-works"
              initial={false}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col"
            >
              <div className="text-center mb-1">
                <span className="text-xs tracking-widest uppercase text-stone-400 block mb-3">The system</span>
                <h2 className="font-serif text-3xl md:text-4xl font-semibold text-stone-900 tracking-tight">
                  How Kindred Stars works
                </h2>
                <p className="text-stone-500 text-sm max-w-xs mx-auto mt-3">
                  Click any node to explore each step.
                </p>
              </div>
              <RadialOrbitalTimeline timelineData={HOW_IT_WORKS} />
            </motion.div>

          </div>
        </div>
      </section>


      {/* ── How the matching works (astrology education) ─────────────────── */}
      <section id="astrology" className="py-32 px-6 text-white relative overflow-hidden" style={{ background: "#07091f" }}>
        <StarField count={100} />
        <div className="max-w-5xl mx-auto relative z-10">

          {/* Header */}
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-20"
          >
            <span className="text-xs tracking-widest uppercase text-stone-400 block mb-5">
              The method
            </span>
            <h2 className="font-serif text-4xl md:text-5xl font-semibold text-white tracking-tight leading-[1.08] max-w-xl">
              Astrology is not<br />
              <span className="text-stone-400 italic">Sun-sign matchmaking.</span>
            </h2>
            <div className="w-10 h-px bg-white/15 mt-7 mb-7" />
            <p className="text-stone-300 text-base leading-relaxed max-w-xl">
              A birth chart captures where every planet sat at the exact moment you were born.
              Kindred Stars reads that chart, not just your Sun sign, and scores compatibility
              across the dimensions used in traditional astrological interpretation.
            </p>
          </motion.div>

          {/* 4 pillars of astrology-based matching */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-12 mb-24">
            {[
              {
                n: "01",
                title: "The birth chart",
                body: "At the moment of birth, every planet occupied a specific degree of the zodiac. The natal chart records those positions. Astrologers use the chart as a symbolic framework for discussing themes such as preferences and personal patterns. It does not determine personality or fate.",
              },
              {
                n: "02",
                title: "Synastry",
                body: "Synastry is what happens when you overlay two people's charts. The question isn't just what signs they are, it's which of their planets make contact, and at what angle. Traditional astrologers associate some conjunctions with emotional closeness or commitment; these are interpretations, not established effects.",
              },
              {
                n: "03",
                title: "Venus and Mars",
                body: "Venus describes what you find beautiful, how you express affection, and what you need to feel loved. Mars describes how you pursue things and what activates you. Compatibility lives in how these planets interact between two charts, not just in Sun-sign pairing. Traditional astrology uses these placements as interpretive prompts.",
              },
              {
                n: "04",
                title: "The houses",
                body: "The 12 houses divide the chart into areas of life. The 7th house governs long-term partnership. The 5th governs romance and play. The 8th governs intimacy and deep bonding. Traditionally these houses provide symbolic themes for discussing connections; they are not predictions of relationship outcomes.",
              },
            ].map(({ n, title, body }, i) => (
              <motion.div
                key={n}
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55, delay: i * 0.1 }}
                className="flex gap-6"
              >
                <span className="font-serif text-indigo-400/70 text-sm shrink-0 pt-0.5">{n}</span>
                <div>
                  <h3 className="font-serif text-white text-xl font-semibold mb-3">{title}</h3>
                  <p className="text-stone-300 text-sm leading-relaxed">{body}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* How Kindred Stars scores it */}
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="border-t border-white/8 pt-14"
          >
            <h3 className="font-serif text-2xl md:text-3xl font-semibold text-white mb-4">
              How Kindred Stars reads the chart
            </h3>
            <p className="text-stone-300 text-sm leading-relaxed max-w-xl mb-12">
              Kindred Stars uses sign-based attributes, elemental and modal categories, and interpretive descriptions to generate a compatibility score. The current chart inputs include approximations; the score is a conversation starter, not a prediction.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-14 gap-y-8 mb-12">
              {[
                {
                  n: "01",
                  title: "Astrology profile",
                  desc: "Sun and Moon signs and an approximate Rising sign feed the current interpretive profile.",
                },
                {
                  n: "02",
                  title: "Elemental balance",
                  desc: "How your fire, earth, air, and water compositions interact, same-element comfort vs. cross-element spark.",
                },
                {
                  n: "03",
                  title: "Modal harmony",
                  desc: "Whether your Cardinal, Fixed, and Mutable energies complement each other or compete for the lead.",
                },
                {
                  n: "04",
                  title: "Composite score",
                  desc: "A weighted compatibility score from 0–100 that surfaces your most resonant matches first.",
                },
              ].map(({ n, title, desc }) => (
                <div key={n} className="flex gap-5">
                  <span className="font-serif text-indigo-400/70 text-sm shrink-0 pt-0.5">{n}</span>
                  <div>
                    <p className="text-white text-sm font-semibold mb-1">{title}</p>
                    <p className="text-stone-300 text-sm leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <Link
                href="/guides/birth-chart-compatibility"
                className="inline-flex items-center gap-2 text-stone-400 hover:text-white text-sm transition-colors"
              >
                Read the full astrology guide
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <span className="hidden sm:block text-stone-700 text-sm">·</span>
              <Link
                href="/guides/how-kindred-stars-matching-works"
                className="inline-flex items-center gap-2 text-stone-400 hover:text-white text-sm transition-colors"
              >
                How we interpret the compatibility score
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.div>

        </div>
      </section>

      {/* ── Illustrative use cases ── */}
      <section className="py-20 px-6 bg-[#07091f] border-t border-stone-800/40">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-semibold text-white tracking-tight">How to use compatibility insights</h2>
            <p className="text-stone-300 text-sm mt-3">A creative starting point for conversation, not a verdict on a person.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { title: "Meet with curiosity", text: "If astrology interests you, use a shared chart theme to start a conversation. Ask what it means to the other person rather than assuming it describes them." },
              { title: "Compare real priorities", text: "Use prompts about communication and relationship needs to discuss your actual preferences and expectations." },
              { title: "Keep an open mind", text: "Treat scores as entertainment and reflection. A higher score is not evidence that a relationship will work, and a lower score is not a reason to dismiss someone." },
            ].map(({ title, text }) => (
              <article key={title} className="rounded-2xl border border-stone-800 bg-stone-900/40 p-6">
                <h3 className="text-white text-sm font-medium mb-3">{title}</h3>
                <p className="text-stone-300 text-sm leading-relaxed">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Sample compatibility report ───────────────────────────────────── */}
      <section className="py-24 px-6 bg-[#FAF8F4]">
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-xs tracking-widest uppercase text-stone-400 block mb-4">Sample report</span>
            <h2 className="font-serif text-4xl font-semibold text-stone-900 tracking-tight leading-tight">
              This is what you see<br />
              <span className="italic text-stone-500">before the first date</span>
            </h2>
            <p className="text-stone-500 text-base mt-4 max-w-md mx-auto">An illustrative compatibility report showing how astrological interpretations can become conversation prompts. This example is not a real match or predicted relationship outcome.</p>
          </motion.div>

          <motion.div
            initial={false}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="rounded-3xl border border-stone-200 bg-white shadow-sm overflow-hidden"
          >
            {/* Header row */}
            <div className="px-8 py-6 border-b border-stone-100 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                                <Image src="https://randomuser.me/api/portraits/women/44.jpg" alt="Illustrative profile portrait" width={40} height={40} className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <p className="font-medium text-stone-900 text-sm">Zara, 25</p>
                  <p className="text-[11px] text-stone-400">♉ Taurus · ♒ Aquarius Moon</p>
                </div>
              </div>
              <div className="text-center shrink-0">
                <p className="text-3xl font-bold text-indigo-600 leading-none">94<span className="text-lg">%</span></p>
                <p className="text-[10px] text-stone-400 uppercase tracking-widest mt-0.5">match</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="font-medium text-stone-900 text-sm">Sofia, 27</p>
                  <p className="text-[11px] text-stone-400">♓ Pisces · ♑ Capricorn Moon</p>
                </div>
                                <Image src="https://randomuser.me/api/portraits/women/26.jpg" alt="Illustrative profile portrait" width={40} height={40} className="w-10 h-10 rounded-full object-cover" />
              </div>
            </div>

            {/* What's working */}
            <div className="px-8 py-6 border-b border-stone-100">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400 mb-4">What&apos;s working</p>
              <div className="space-y-4">
                {[
                  { aspect: "Venus trine Moon", col: "#818cf8", meaning: "Deep emotional understanding flows naturally. One of the strongest bonds in a synastry chart. Each person feels genuinely seen by the other." },
                  { aspect: "Sun sextile Venus", col: "#34d399", meaning: "Easy warmth and mutual admiration. You make each other feel good without having to work for it." },
                  { aspect: "Moon conjunct Moon", col: "#f472b6", meaning: "Rare emotional resonance. You instinctively understand each other's moods and needs, often without words." },
                ].map(({ aspect, col, meaning }) => (
                  <div key={aspect} className="flex gap-4">
                    <div className="w-0.5 rounded-full shrink-0 mt-1" style={{ backgroundColor: col, minHeight: "2.5rem" }} />
                    <div>
                      <p className="text-sm font-semibold text-stone-800">{aspect}</p>
                      <p className="text-sm text-stone-500 mt-0.5 leading-relaxed">{meaning}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Where to navigate */}
            <div className="px-8 py-6 border-b border-stone-100">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400 mb-4">Where to navigate</p>
              <div className="flex gap-4">
                <div className="w-0.5 bg-amber-300 rounded-full shrink-0" style={{ minHeight: "2.5rem" }} />
                <div>
                  <p className="text-sm font-semibold text-stone-800">Saturn square Mercury</p>
                  <p className="text-sm text-stone-500 mt-0.5 leading-relaxed">Communication can feel serious or heavy early on. Make space for lightness and humor intentionally. This aspect rewards patience.</p>
                </div>
              </div>
            </div>

            {/* Elemental harmony */}
            <div className="px-8 py-5 border-b border-stone-100">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-stone-400 mb-3">Elemental harmony</p>
              <div className="space-y-2">
                {[
                  { label: "Fire", pct: 72, col: "#f59e0b" },
                  { label: "Water", pct: 88, col: "#6366f1" },
                  { label: "Air", pct: 55, col: "#38bdf8" },
                ].map(e => (
                  <div key={e.label} className="flex items-center gap-3">
                    <span className="text-xs text-stone-400 w-10 shrink-0">{e.label}</span>
                    <div className="flex-1 h-1.5 bg-stone-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${e.pct}%`, backgroundColor: e.col }} />
                    </div>
                    <span className="text-xs text-stone-400 w-8 text-right shrink-0">{e.pct}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 py-4 bg-stone-50 flex items-center justify-between">
              <p className="text-xs text-stone-400">Every match includes this report. Free tier: 5 matches.</p>
              <Link href="/signup" className="text-xs font-medium text-indigo-600 hover:text-indigo-500 transition-colors">
                See your matches →
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────────────── */}
      {!(isLoggedIn && isPremium) && (
      <section id="pricing-cta" className="pt-24 pb-16 px-6 relative overflow-hidden" style={{ background: "#07091f" }}>
        {/* Dense starfield — faster shooting stars (interval 600 ms) */}
        <StarField count={320} shootingInterval={600} />

        {/* Subtle depth rings */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {[780, 540, 320].map((d) => (
            <div key={d} className="absolute rounded-full border border-stone-800/50" style={{ width: d, height: d }} />
          ))}
        </div>

        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative z-10 max-w-lg mx-auto"
        >
          {/* Heading */}
          <div className="text-center mb-10">
            <p className="text-xs tracking-[0.22em] uppercase text-indigo-400 mb-3" style={{ fontFamily: "var(--font-cinzel)" }}>
              Choose your path
            </p>
            <h2 className="font-serif text-4xl md:text-5xl font-semibold text-white leading-tight tracking-tight mb-3">
              Find your cosmic match
            </h2>
            <p className="text-stone-400 text-base">Unlock every connection the stars have written.</p>
          </div>

          {/* Single centered Kindred Stars+ card */}
          <div className="rounded-3xl border border-stone-200 bg-[#FAF8F4] overflow-visible relative shadow-[0_24px_60px_rgba(0,0,0,0.4)]">
            {/* Badge */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <span className="bg-indigo-600 text-white text-[10px] font-semibold tracking-[0.12em] uppercase px-4 py-1.5 rounded-full shadow-lg">
                Most popular
              </span>
            </div>

            {/* Price block */}
            <div className="px-8 pt-10 pb-6 text-center border-b border-stone-200">
              <p className="text-[10px] tracking-[0.22em] uppercase text-indigo-500 mb-3" style={{ fontFamily: "var(--font-inter)" }}>Full access</p>
              <h3 className="text-3xl font-semibold text-stone-900 mb-2" style={{ fontFamily: "var(--font-inter)" }}>Kindred Stars+</h3>
              <p className="text-stone-500 text-sm mb-5">Cancel anytime. No hidden fees.</p>
              <div className="flex items-baseline justify-center gap-1">
                <span className="text-5xl font-light text-stone-900">$14.99</span>
                <span className="text-stone-500 text-base">/ month</span>
              </div>
            </div>

            {/* Features */}
            <div className="px-8 py-6">
              <ul className="space-y-3.5">
                {[
                  "Unlimited swipes",
                  "Message all your matches",
                  "Astrology-themed compatibility visualization",
                  "Deep compatibility breakdown",
                  "See who liked you",
                  "Priority profile visibility",
                ].map(f => (
                  <li key={f} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center shrink-0">
                      <span className="text-[10px] text-indigo-600">✓</span>
                    </div>
                    <span className="text-stone-700 text-sm">{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* CTA */}
            <div className="px-8 pb-8">
              <Button asChild className="w-full rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white h-12 text-sm font-medium shadow-lg shadow-indigo-200/60">
                <Link href="/pricing">
                  Begin your journey <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
              <p className="text-center text-stone-400 text-xs mt-3">Secure payment via Stripe · Cancel anytime</p>
              <p className="text-center text-stone-500 text-xs mt-2">Your birth data is encrypted, never sold, and only used for compatibility scoring.</p>
            </div>
          </div>

          {/* Free plan note */}
          <p className="text-center text-stone-500 text-sm mt-6">
            Or{" "}
            <Link href="/signup" className="text-stone-300 hover:text-white underline underline-offset-2 transition-colors">
              start for free
            </Link>
            {" "}with 5 matches, no card required.
          </p>
        </motion.div>
      </section>
      )}

      {/* ── Footer ───────────────────────────────────────────────────────── */}
      </div>{/* end sticky-cover wrapper */}
      </main>
      <footer className="relative z-10 px-6 pt-14 pb-10 border-t border-stone-800/60 text-xs" style={{ background: "#07091f" }}>
        <div className="max-w-5xl mx-auto">

          {/* Top row: logo + columns */}
          <div className="flex flex-col md:flex-row md:items-start gap-10 md:gap-16 mb-12">

            {/* Brand */}
            <div className="shrink-0">
              <span
                className="text-sm font-medium text-stone-300 tracking-[0.28em] block mb-2"
                style={{ fontFamily: "var(--font-inter)" }}
              >
                kindred stars
              </span>
              <p className="text-stone-600 text-[11px] max-w-[180px] leading-relaxed">
                Astrology-based compatibility. Find your cosmic counterpart.
              </p>
            </div>

            {/* Link columns */}
            <div className="flex flex-wrap gap-10 flex-1">

              {/* Legal */}
              <div>
                <p className="text-stone-500 font-semibold uppercase tracking-[0.14em] mb-3">Legal</p>
                <ul className="space-y-2.5">
                  <li><Link href="/privacy" className="text-stone-500 hover:text-stone-300 transition-colors">Privacy Policy</Link></li>
                  <li><Link href="/terms" className="text-stone-500 hover:text-stone-300 transition-colors">Terms of Service</Link></li>
                  <li><Link href="/cookies" className="text-stone-500 hover:text-stone-300 transition-colors">Cookie Policy</Link></li>
                </ul>
              </div>

              {/* Safety */}
              <div>
                <p className="text-stone-500 font-semibold uppercase tracking-[0.14em] mb-3">Safety</p>
                <ul className="space-y-2.5">
                  <li><Link href="/safety" className="text-stone-500 hover:text-stone-300 transition-colors">Safety Tips</Link></li>
                  <li><Link href="/safety/resources" className="text-stone-500 hover:text-stone-300 transition-colors">Safety Resources</Link></li>
                  <li><Link href="/safety/features" className="text-stone-500 hover:text-stone-300 transition-colors">Safety Features</Link></li>
                  <li><Link href="/safety/reporting" className="text-stone-500 hover:text-stone-300 transition-colors">Reporting</Link></li>
                </ul>
              </div>

              {/* Dating resources */}
              <div>
                <p className="text-stone-500 font-semibold uppercase tracking-[0.14em] mb-3">Dating resources</p>
                <ul className="space-y-2.5">
                  <li><Link href="/best-dating-apps-2026" className="text-stone-500 hover:text-stone-300 transition-colors">Compare dating apps</Link></li>
                  <li><Link href="/best-dating-apps-college-students-2026" className="text-stone-500 hover:text-stone-300 transition-colors">Dating in college</Link></li>
                  <li><Link href="/guides" className="text-stone-500 hover:text-stone-300 transition-colors">Dating guides</Link></li>
                  <li><Link href="/tools/zodiac-compatibility-calculator" className="text-stone-500 hover:text-stone-300 transition-colors">Free zodiac compatibility calculator</Link></li>
                  <li><Link href="/nuit-alternatives" className="text-stone-500 hover:text-stone-300 transition-colors">NUiT alternatives</Link></li>
                  <li><Link href="/best-astrology-dating-apps" className="text-stone-500 hover:text-stone-300 transition-colors">Astrology dating apps</Link></li>
                  <li><Link href="/best-dating-apps-for-serious-relationships" className="text-stone-500 hover:text-stone-300 transition-colors">Dating for relationships</Link></li>
                  <li><Link href="/guides/how-kindred-stars-matching-works" className="text-stone-500 hover:text-stone-300 transition-colors">Matching methodology</Link></li>
                  <li><Link href="/research" className="text-stone-500 hover:text-stone-300 transition-colors">Research and sources</Link></li>
                  <li><Link href="/vs" className="text-stone-500 hover:text-stone-300 transition-colors">App comparisons</Link></li>
                </ul>
              </div>
              {/* Company */}
              <div>
                <p className="text-stone-500 font-semibold uppercase tracking-[0.14em] mb-3">Company</p>
                <ul className="space-y-2.5">
                  <li><Link href="/pricing" className="text-stone-500 hover:text-stone-300 transition-colors">Pricing</Link></li>
                  <li><Link href="/press" className="text-stone-500 hover:text-stone-300 transition-colors">Press and creator resources</Link></li>
                  <li><a href="mailto:admin.kindredstars@gmail.com" className="text-stone-500 hover:text-stone-300 transition-colors">Contact</a></li>
                </ul>
              </div>

            </div>
          </div>

          {/* Bottom bar */}
          <div className="border-t border-stone-800/60 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-stone-600 text-[11px]">
            <p>&copy; {new Date().getFullYear()} Kindred Stars. Written in the stars.</p>
            <p>Made with ♡ for the cosmically curious.</p>
          </div>

        </div>
      </footer>


      {/* ── Sticky floating CTA — appears after scrolling past hero ────── */}
      <AnimatePresence>
        {!isLoggedIn && !heroCTAInView && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
          >
            <Button
              size="lg"
              asChild
              className="pointer-events-auto bg-stone-900 text-white hover:bg-stone-800 rounded-full px-10 h-12 font-medium shadow-2xl shadow-black/40 border border-stone-700/50 backdrop-blur-sm"
            >
              <Link href="/pricing?autostart=true">
                Begin your journey <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @keyframes ring-spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

