"use client"

// Keiro landing page. Ported from the Cairn Agents landing component (MIT,
// Kedhareswer Naidu) and re-cut for Keiro: every section opens a "window" onto
// a landscape at a different hour, and the product floats inside it as calm
// ink-and-ivory cards. Keiro (経路) means route, so the pacing walks the route
// from market to meeting: discover, set the rules, dry-run, launch.
//
// Scroll drives it (GSAP + ScrollTrigger): the hero window opens to full bleed
// while a prospecting scenario plays out inside it. The Campaign Canvas pins
// and walks through four working panels: list import that matches and enriches,
// sequence rules, a seeded dry run of 500 sends, and a Gmail launch sequence.
// An email thread plays back with context recalled as it comes up and an
// intent line from cold to ready-to-meet. Counters run, quotes rotate, the
// night window opens on the call to action.
import * as React from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { RouteMark } from "@/components/brand/route-mark"

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger)

export type KrLink = { label: string; href?: string }

export type KrScenario = {
  /** The chip under the window, e.g. "Outage". */
  label: string
  /** The dark bubble: what just happened to the business. */
  alert: string
  /** The white bubble: the agent's answer. */
  reply: string
  replyLink?: KrLink | null
  /** The voice pill: a caller's line, heard live. */
  voice: string
}

export type KrLogoStyle = "script" | "badge" | "heavy" | "round" | "mono" | "serif"

export type KrLogo = { name: string; style?: KrLogoStyle; color?: string; src?: string }

export type KrPanel = "create" | "policies" | "simulate" | "deploy"

export type KrStep = { title: string; text: string; panel: KrPanel }

export type KrPolicy = { id: string; title: string; text: string; on?: boolean }

export type KrChannel = { id: string; label: string; detail: string; icon?: "phone" | "chat" | "whats" | "mail" | "globe" | "shield"; on?: boolean }

export type KrSample = { name: string; size: number }

export type KrCanvas = {
  kicker?: string
  heading?: string
  title: string
  text: string
  steps: KrStep[]
  policies: KrPolicy[]
  personas: string[]
  intents: string[]
  channels: KrChannel[]
  samples: KrSample[]
}

export type KrLine = {
  who: "caller" | "agent"
  text: string
  /** Shown in the Memory card once this line is reached. */
  memory?: string
  /** -1 (furious) to 1 (relieved), drawn as the sentiment line. */
  mood: number
}

export type KrCall = {
  caller: string
  /** Who writes for your side of the thread. */
  sender: string
  topic: string
  lines: KrLine[]
  /** Already known before the call starts. */
  memory?: string[]
  outcome?: string
}

export type KrStat = {
  value: number
  /** Counts from here, e.g. an industry hold time down to zero. */
  from?: number
  decimals?: number
  prefix?: string
  suffix?: string
  /** Format as m:ss. */
  clock?: boolean
  label: string
  note?: string
}

export type KrQuote = { quote: string; name: string; role: string; company: string; avatar?: string }

export type KrImages = { hero?: string; canvas?: string; call?: string; cta?: string }

export type KrPaletteName = "keiro"

export type KrPalette = {
  /** Page colour, light. */
  bg: string
  /** Page colour, dark. */
  night: string
  /** The ember dot: alerts, kickers, the active step number. */
  accent: string
  /** The agent's colour: its dot, links, focus rings. */
  agent: string
  /** Fallback art behind every photo: sky top, sky bottom, four ridges near to far. */
  ridges: string[]
}

export type KrPaletteInput = { bg?: string; night?: string; accent?: string; agent?: string; ridges?: string[] }

export type KrTalkRequest = { name: string; email: string; company: string; volume: string; message: string }

export interface KeiroLandingProps {
  brand?: string
  nav?: KrLink[]
  login?: KrLink | null
  /** The nav's pill. Without an href it opens the talk-to-us dialog. */
  action?: KrLink
  /** The pill above the headline. */
  announcement?: KrLink | null
  /** "\n" breaks the line. Pass it in braces so the newline is real. */
  title?: string
  subtitle?: string
  /** The hero button. Without an href it opens the dialog. */
  primaryAction?: KrLink
  scenarios?: KrScenario[]
  /** Starting value of the live call counter in the hero; null hides it. */
  liveCalls?: number | null
  logosLabel?: string
  logos?: KrLogo[] | null
  canvas?: KrCanvas | null
  call?: { kicker?: string; title: string; text?: string; data: KrCall } | null
  stats?: { kicker?: string; title?: string; items: KrStat[] } | null
  quotes?: { kicker?: string; items: KrQuote[] } | null
  cta?: { kicker?: string; title: string; text?: string; action?: string; assurances?: string[] } | null
  footer?: { tagline?: string; columns?: { title: string; links: KrLink[] }[]; note?: string } | null
  images?: KrImages
  palette?: KrPaletteName | KrPaletteInput
  /** "auto" follows a `.dark` class on an ancestor. */
  scheme?: "auto" | "light" | "dark"
  /** Sets the hero window's scale. A definite length; defaults to 100svh. */
  height?: string
  /** Call volumes offered in the dialog. */
  volumes?: string[]
  onTalk?: (data: KrTalkRequest) => unknown
  onSubscribe?: (email: string) => unknown
  className?: string
  style?: React.CSSProperties
}

type KrFile = { id: number; name: string; size: number; progress: number }

type KrSimCall = { id: number; persona: string; intent: string; outcome: "resolved" | "handoff" | "flagged"; ms: number }

type KrSimResult = { calls: KrSimCall[]; resolved: number; handoff: number; flagged: number }

type KrMark = { start: number; end: number }

// #region content
const U = (id: string, w: number) => "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&q=72&w=" + w

const DEFAULT_IMAGES = {
  hero: U("1500534314209-a25ddb2bd429", 2400),
  canvas: U("1469474968028-56623f02e42e", 2000),
  call: U("1506905925346-21bda4d32df4", 2200),
  cta: U("1519681393784-d120267933ba", 2400),
}

// Keiro's tokens (src/app/globals.css): ink surfaces, charcoal-blue lines,
// moon-ivory accent, and the semantic success green for the "working" colour.
const PALETTES = {
  keiro: {
    bg: "#070a0f",
    night: "#070a0f",
    accent: "#f4f1e8",
    agent: "#5f9a7c",
    ridges: ["#081220", "#565f6c", "#3e4754", "#2a3646", "#1a2534", "#0a1622"],
  },
}

const DEFAULT_NAV = [
  { label: "Platform", href: "#product" },
  { label: "Outreach", href: "#demo" },
  { label: "Bangladesh", href: "#bangladesh" },
  { label: "Company", href: "#company" },
]

const DEFAULT_SCENARIOS = [
  {
    label: "New market",
    alert: "We open in Chattogram next month and we don't have a single lead there.",
    reply: "I've found 312 exporters near the port, and the procurement lead at 184 of them. The list is ready to review.",
    replyLink: { label: "See discovery", href: "#product" },
    voice: "Reply · Head of Procurement: “Thursday works. Send the deck.”",
  },
  {
    label: "Follow-ups",
    alert: "Forty prospects went quiet after the first email.",
    reply: "Their follow-ups go out Sunday morning, inside business hours. Anyone who replies is paused automatically.",
    replyLink: { label: "See the rules", href: "#product" },
    voice: "Reply · Managing Director: “Sorry for the delay. Let's talk.”",
  },
  {
    label: "Data gaps",
    alert: "Half of our contacts don't have a verified email.",
    reply: "I've enriched 212 of them. 38 are only “likely” and stay labelled that way. No guesses dressed up as facts.",
    replyLink: { label: "Watch a thread", href: "#demo" },
    voice: "Verified · procurement@ address is deliverable",
  },
]

// Not customer logos: the eight divisions Keiro maps, set as wordmarks.
const DEFAULT_LOGOS = [
  { name: "Dhaka", style: "serif" },
  { name: "Chattogram", style: "script" },
  { name: "Khulna", style: "mono" },
  { name: "Rajshahi", style: "heavy" },
  { name: "Sylhet", style: "round" },
  { name: "Barishal", style: "serif" },
  { name: "Rangpur", style: "mono" },
  { name: "Mymensingh", style: "script" },
]

const DEFAULT_CANVAS = {
  kicker: "The Keiro way",
  heading: "Built for how business\nactually happens here",
  title: "Campaign Canvas",
  text: "Go from a market to a meeting in four steps: discover, set the rules, dry-run, launch. All without leaving Keiro.",
  steps: [
    { title: "Discover the market", panel: "create", text: "Filter by industry, division and headcount, or drop in a list you already have and let Keiro match and enrich every row." },
    { title: "Set the rules", panel: "policies", text: "Decide how sequences behave: stop on reply, pause on bounce, honour unsubscribes, and send only in Bangladesh business hours." },
    { title: "Dry-run the campaign", panel: "simulate", text: "Preview 500 sends before a single email leaves. See who's ready, who needs a personal touch, and which addresses are risky." },
    { title: "Launch from Gmail", panel: "deploy", text: "Connect Gmail and go live. Opens, clicks and replies land on the same prospect record you started from." },
  ],
  policies: [
    { id: "reply", title: "Stop the sequence on reply", text: "Every later step is cancelled for that contact.", on: true },
    { id: "bounce", title: "Pause on bounce or unsubscribe", text: "The contact is suppressed across all campaigns.", on: true },
    { id: "hours", title: "Send in business hours only", text: "Sunday to Thursday, 9:00–17:00 Dhaka time.", on: true },
    { id: "verified", title: "Only email verified addresses", text: "“Likely” contacts wait for a manual check.", on: false },
  ],
  personas: ["Garments", "Logistics", "Fintech", "Pharma", "FMCG"],
  intents: ["Managing Director", "Head of Procurement", "VP, Business Development", "Operations Manager", "Head of Supply Chain", "CFO", "Head of IT", "Export Manager"],
  channels: [
    { id: "gmail", label: "Gmail", detail: "tasnim@yourcompany.com", icon: "mail", on: true },
    { id: "sequence", label: "Follow-up sequence", detail: "3 steps over 7 days", icon: "chat", on: true },
    { id: "tracking", label: "Open and click tracking", detail: "On the prospect record", icon: "globe", on: false },
    { id: "unsub", label: "One-click unsubscribe", detail: "In every email", icon: "shield", on: true },
  ],
  samples: [
    { name: "chattogram-exporters.csv", size: 48200 },
    { name: "dhaka-garments-500.xlsx", size: 96200 },
    { name: "trade-fair-leads.csv", size: 18400 },
  ],
}

// A fictional prospect at a fictional company: Keiro doesn't put invented
// contacts on real businesses (see src/lib/mock/people.ts).
const DEFAULT_CALL = {
  kicker: "Watch a thread",
  title: "Context on every email,\nfrom first touch to meeting.",
  text: "A sequence, start to finish. Keiro brings the company context, reads the intent in every reply, and stops following up the moment someone answers.",
  data: {
    caller: "Farhan Kabir",
    sender: "Tasnim",
    topic: "Head of Procurement · Riverstone Knitwear",
    memory: ["Knitwear exporter · 1,200 staff", "Clears freight via Chattogram"],
    outcome: "Meeting booked in 6 emails · sequence stopped on reply",
    lines: [
      { who: "agent", mood: -0.7, memory: "Second unit opened · Gazipur", text: "Hi Farhan, I saw Riverstone just opened a second knitting unit in Gazipur. Are you still clearing yarn imports through Chattogram?" },
      { who: "caller", mood: -0.35, text: "We are. Honestly, clearance has been our slowest step this year." },
      { who: "agent", mood: -0.05, memory: "Opened the first email 3 times", text: "That's the part we fix. Two knitwear exporters near you went from nine days to four. Worth fifteen minutes?" },
      { who: "caller", mood: 0.3, text: "Possibly. Who else are you working with in Gazipur?" },
      { who: "agent", mood: 0.55, memory: "Replied within 2 hours", text: "I'll send two short case notes today. Would Sunday or Monday morning suit you better?" },
      { who: "caller", mood: 0.9, text: "Sunday at 11. Send an invite." },
    ],
  },
}

const DEFAULT_STATS = {
  kicker: "Find. Connect. Grow.",
  title: "Less searching. More conversations.",
  items: [
    { value: 45, from: 840, clock: true, label: "Research per account", note: "By hand 14:00" },
    { value: 11.2, decimals: 1, suffix: "%", label: "Reply rate on sequences" },
    { value: 8, label: "Divisions mapped, all of them" },
    { value: 64, label: "Districts you can filter by" },
  ],
}

const DEFAULT_QUOTES = {
  kicker: "From the sales floor",
  items: [
    {
      quote: "We used to spend Sunday building lists in spreadsheets. Now Sunday is when the first follow-ups go out.",
      name: "Nusrat Jahan",
      role: "Head of Sales",
      company: "Tideline Freight",
    },
    {
      quote: "It tells me when an email is only a guess. That honesty is why my team trusts the rest of the data.",
      name: "Arif Hossain",
      role: "Business Development Lead",
      company: "Lumen Packaging",
    },
    {
      quote: "The sequence stopped the minute the MD replied. No awkward third follow-up after he'd already said yes.",
      name: "Sadia Rahman",
      role: "Founder",
      company: "Northgate Fintech",
    },
  ],
}

const DEFAULT_CTA = {
  kicker: "Start prospecting",
  title: "Find your route\nto the right customer.",
  text: "Connect Gmail, pick a market, and send your first sequence today.",
  action: "Get started",
  assurances: ["Gmail-native sending", "Honest verification labels", "Built in Dhaka"],
}

const DEFAULT_FOOTER = {
  tagline: "Find. Connect. Grow. A business intelligence and outreach platform for the Bangladesh B2B market.",
  columns: [
    { title: "Product", links: [{ label: "Company search", href: "/companies" }, { label: "People search", href: "/people" }, { label: "Sequences", href: "/sequences" }, { label: "Analytics", href: "/analytics" }] },
    { title: "Platform", links: [{ label: "Integrations", href: "/integrations" }, { label: "API", href: "/api" }, { label: "Security" }, { label: "Status" }] },
    { title: "Company", links: [{ label: "About" }, { label: "Bangladesh", href: "#bangladesh" }, { label: "Contact", href: "#talk" }] },
  ],
  note: "経路: route, path, course, way.",
}

const DEFAULT_VOLUMES = ["1–5", "6–20", "21–50", "50+"]
// #endregion content

// #region logic
function clamp(v: number, a: number, b: number) {
  return Math.min(b, Math.max(a, v))
}

function isEmail(s: string) {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-z]{2,}$/i.test(s.trim())
}

function formatClock(sec: number) {
  const s = Math.max(0, Math.round(sec))
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0")
}

function formatBytes(n: number) {
  if (n < 1024) return Math.round(n) + " B"
  if (n < 1024 * 1024) return Math.round(n / 1024) + " KB"
  return (n / 1048576).toFixed(1) + " MB"
}

function formatStat(v: number, decimals: number) {
  return v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

function chunksFor(bytes: number) {
  return Math.max(1, Math.ceil(bytes / 1800))
}

function fileKind(name: string) {
  const ext = (name.split(".").pop() || "").toLowerCase()
  if (/^(png|jpe?g|gif|webp|svg|heic|avif)$/.test(ext)) return "image"
  if (/^(mp3|wav|m4a|ogg|flac|aac)$/.test(ext)) return "music"
  if (/^(zip|tar|gz|rar|7z)$/.test(ext)) return "folder"
  return "doc"
}

function splitTitle(t: string) {
  return t.split("\n").map((s) => s.trim()).filter(Boolean)
}

function splitWords(t: string) {
  return t.split(/\s+/).filter(Boolean)
}

function initials(name: string) {
  const p = splitWords(name)
  if (!p.length) return "?"
  return ((p[0][0] || "") + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase()
}

function nextIndex(i: number, key: string, n: number) {
  if (key === "ArrowRight" || key === "ArrowDown") return (i + 1) % n
  if (key === "ArrowLeft" || key === "ArrowUp") return (i - 1 + n) % n
  if (key === "Home") return 0
  if (key === "End") return n - 1
  return i
}

/** Which of n steps a pinned scroll progress (0–1) is on. */
function stepAt(p: number, n: number) {
  return clamp(Math.floor(clamp(p, 0, 1) * n), 0, n - 1)
}

/** How far through step i that progress is (0–1). */
function stepLocal(p: number, n: number, i: number) {
  return clamp(p * n - i, 0, 1)
}

function sensitivityLabel(v: number) {
  if (v < 34) return "Patient: a week between steps"
  if (v < 67) return "Balanced: 3–4 days"
  return "Brisk: every other day"
}

function mulberry32(seed: number) {
  let a = seed | 0
  return function () {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** A deterministic dry run of sends. More rules flag fewer addresses; a brisker pace sends more to review. */
function simulateCalls(count: number, o: { seed: number; personas: string[]; intents: string[]; policies: number; sensitivity: number }) {
  const rnd = mulberry32(o.seed)
  const pool = o.personas.length ? o.personas : ["Typical"]
  const intents = o.intents.length ? o.intents : ["General question"]
  const hard = (p: string) => (/pharma/i.test(p) ? 0.03 : /garment|fmcg/i.test(p) ? 0.018 : /logistic/i.test(p) ? 0.01 : 0)
  const handoffBase = 0.02 + (clamp(o.sensitivity, 0, 100) / 100) * 0.08
  const flagBase = Math.max(0.004, 0.05 - clamp(o.policies, 0, 8) * 0.011)
  const calls: KrSimCall[] = []
  let resolved = 0
  let handoff = 0
  let flagged = 0
  for (let i = 0; i < count; i++) {
    const persona = pool[Math.floor(rnd() * pool.length)]
    const intent = intents[Math.floor(rnd() * intents.length)]
    const r = rnd()
    const h = hard(persona)
    let outcome: KrSimCall["outcome"] = "resolved"
    if (r < flagBase + h * 0.3) outcome = "flagged"
    else if (r < flagBase + h * 0.3 + handoffBase + h) outcome = "handoff"
    if (outcome === "resolved") resolved++
    else if (outcome === "handoff") handoff++
    else flagged++
    calls.push({ id: i + 1, persona, intent, outcome, ms: Math.round(280 + rnd() * 520) })
  }
  return { calls, resolved, handoff, flagged }
}

function tally(calls: KrSimCall[], upto: number) {
  let resolved = 0
  let handoff = 0
  let flagged = 0
  const n = clamp(Math.floor(upto), 0, calls.length)
  for (let i = 0; i < n; i++) {
    const o = calls[i].outcome
    if (o === "resolved") resolved++
    else if (o === "handoff") handoff++
    else flagged++
  }
  return { done: n, resolved, handoff, flagged }
}

/** When each transcript line is spoken, from its length. */
function callTimeline(lines: { text: string }[], wps = 2.7, gap = 0.6) {
  let t = 0.4
  const marks: KrMark[] = lines.map((l) => {
    const d = Math.max(1.4, splitWords(l.text).length / wps)
    const m = { start: t, end: t + d }
    t += d + gap
    return m
  })
  return { marks, total: t }
}

function lineAt(marks: KrMark[], t: number) {
  let idx = -1
  for (let i = 0; i < marks.length; i++) if (marks[i].start <= t) idx = i
  return idx
}

function litWords(text: string, local: number) {
  const n = splitWords(text).length
  return clamp(Math.ceil(n * clamp(local, 0, 1)), 0, n)
}

function moodAt(lines: { mood: number }[], marks: KrMark[], t: number) {
  if (!lines.length) return 0
  if (t <= marks[0].start) return lines[0].mood
  for (let i = 0; i < marks.length - 1; i++) {
    if (t < marks[i + 1].start) {
      const k = clamp((t - marks[i].start) / (marks[i + 1].start - marks[i].start), 0, 1)
      const e = k * k * (3 - 2 * k)
      return lines[i].mood + (lines[i + 1].mood - lines[i].mood) * e
    }
  }
  return lines[lines.length - 1].mood
}

/** The sentiment line up to time t, sampled across the whole call. */
function sentimentPath(lines: { mood: number }[], marks: KrMark[], total: number, t: number, w: number, h: number, samples = 60) {
  let d = ""
  let x = 0
  let y = h / 2
  const upto = clamp(t, 0, total)
  for (let k = 0; k <= samples; k++) {
    const tt = Math.min((k / samples) * total, upto)
    const v = moodAt(lines, marks, tt)
    x = (tt / total) * w
    y = h / 2 - v * (h / 2 - 5)
    d += (k ? " L" : "M") + x.toFixed(1) + " " + y.toFixed(1)
    if (tt >= upto) break
  }
  return { d, x, y }
}

function moodLabel(v: number) {
  if (v < -0.4) return "Cold"
  if (v < 0.05) return "Curious"
  if (v < 0.5) return "Interested"
  return "Ready to meet"
}

/** A closed mountain ridge for the fallback art. */
function ridgePath(seed: number, base: number, amp: number, w = 1600, h = 900) {
  const rnd = mulberry32(seed)
  const ph = rnd() * 6.283
  const n = 40
  let d = "M0 " + h
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * w
    const y = base - amp * (0.55 * Math.sin(i * 0.33 + ph) + 0.3 * Math.sin(i * 0.91 + ph * 2) + 0.15 * (rnd() * 2 - 1))
    d += " L" + x.toFixed(1) + " " + y.toFixed(1)
  }
  return d + " L" + w + " " + h + " Z"
}

function resolvePalette(p?: KrPaletteName | KrPaletteInput) {
  const base: KrPalette = PALETTES.keiro
  if (!p || typeof p === "string") return base
  return {
    bg: p.bg || base.bg,
    night: p.night || base.night,
    accent: p.accent || base.accent,
    agent: p.agent || base.agent,
    ridges: p.ridges && p.ridges.length >= 6 ? p.ridges.slice(0, 6) : base.ridges,
  }
}
// #endregion logic

const KR_CSS = `
.kr-root{--kr-bg:var(--kr-day,#f7f7f5);--kr-ink:#111211;--kr-mute:#5c5f5b;--kr-faint:#878a86;--kr-line:rgba(17,18,17,.1);--kr-soft:#ebebe8;--kr-card:#fff;--kr-card-ink:#151615;--kr-card-mute:#686b67;--kr-card-line:rgba(0,0,0,.08);--kr-card-soft:#f1f1ef;--kr-dark:#0b0b0c;--kr-serif:var(--font-fraunces),"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;--kr-sans:var(--font-inter),"Inter",ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;--kr-mono:"JetBrains Mono","SF Mono",ui-monospace,Menlo,Consolas,monospace;--kr-in:24px;--kr-r:14px;--kr-sp:1;--kr-ease:cubic-bezier(.22,1,.36,1);position:relative;background:var(--kr-bg);color:var(--kr-ink);font-family:var(--kr-sans);font-size:15px;line-height:1.5;overflow-x:clip;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;isolation:isolate}
.kr-root[data-scheme=dark],:where(.dark) .kr-root[data-scheme=auto]{--kr-bg:var(--kr-night-bg,var(--ink-950));--kr-ink:var(--mist);--kr-mute:var(--slate-300);--kr-faint:var(--slate-400);--kr-line:var(--ink-700);--kr-soft:var(--ink-800);--kr-card:var(--ink-900);--kr-card-ink:var(--mist);--kr-card-mute:var(--slate-300);--kr-card-line:var(--ink-700);--kr-card-soft:var(--ink-800);--kr-dark:var(--ink-900);color-scheme:dark}
.kr-root :where(*,*::before,*::after){box-sizing:border-box}
.kr-root :where(h1,h2,h3,p,ol,ul,figure,blockquote){margin:0;padding:0}
.kr-root :where(ol,ul){list-style:none}
.kr-root :where(a){color:inherit;text-decoration:none}
.kr-root :where(button){font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;text-align:inherit}
.kr-root :where(input,select,textarea){font:inherit;color:inherit}
.kr-root :where(a,button,input,textarea,label,[tabindex]):focus-visible{outline:2px solid var(--kr-accent);outline-offset:3px;border-radius:8px}
.kr-root [data-sec]{scroll-margin-top:72px}
.kr-svg{display:block;max-width:none;flex:none}
.kr-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.kr-kicker{display:inline-flex;align-items:center;gap:10px;font:500 10.5px/1 var(--kr-mono);letter-spacing:.1em;text-transform:uppercase;color:var(--kr-ink)}
.kr-kicker::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--kr-accent);box-shadow:0 0 0 4px color-mix(in oklab,var(--kr-accent) 18%,transparent)}
.kr-serif{font-family:var(--kr-serif);font-weight:400;letter-spacing:-.022em}

.kr-nav{position:sticky;top:0;z-index:40;height:68px;display:flex;align-items:center;gap:20px;padding:0 28px;transition:background-color .35s,box-shadow .35s,transform .5s var(--kr-ease)}
.kr-nav.is-scrolled{background:color-mix(in oklab,var(--kr-bg) 84%,transparent);-webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3);box-shadow:0 1px 0 var(--kr-line)}
.kr-nav.is-hidden{transform:translateY(-102%)}
.kr-brand{display:inline-flex;align-items:center;gap:9px;font-size:19px;font-weight:600;letter-spacing:-.03em;min-width:140px}
.kr-brand .kr-svg{transition:transform .6s var(--kr-ease)}
.kr-brand:hover .kr-svg{transform:rotate(-8deg) translateY(-1px)}
.kr-links{position:relative;display:flex;align-items:center;gap:2px;margin-left:44px;margin-right:auto}
.kr-links::before{content:"";position:absolute;top:0;left:0;height:34px;width:var(--kr-lw,0px);transform:translateX(var(--kr-lx,0px));border-radius:999px;background:var(--kr-soft);opacity:var(--kr-lo,0);transition:transform .4s var(--kr-ease),width .4s var(--kr-ease),opacity .25s}
.kr-link{position:relative;height:34px;display:inline-flex;align-items:center;padding:0 14px;font-size:13.5px;color:var(--kr-mute);border-radius:999px;transition:color .2s}
.kr-link:hover{color:var(--kr-ink)}
.kr-nav-end{display:flex;align-items:center;gap:22px}
.kr-signin{font-size:13.5px;color:var(--kr-mute);transition:color .2s}
.kr-signin:hover{color:var(--kr-ink)}
.kr-burger{display:none;width:38px;height:38px;border-radius:999px;align-items:center;justify-content:center;background:var(--kr-soft)}
.kr-sheet{position:fixed;inset:0;z-index:60;background:var(--kr-bg);display:flex;flex-direction:column;padding:16px 20px 28px;animation:kr-fade .35s var(--kr-ease)}
.kr-sheet-top{display:flex;align-items:center;justify-content:space-between;height:44px}
.kr-sheet-links{display:flex;flex-direction:column;gap:4px;margin-top:40px}
.kr-sheet-links a,.kr-sheet-links button{font-family:var(--kr-serif);font-size:44px;line-height:1.15;letter-spacing:-.02em;animation:kr-rise .6s var(--kr-ease) both}
.kr-sheet-end{margin-top:auto;display:flex;gap:12px;align-items:center}

.kr-pill{--kr-mx:0px;--kr-my:0px;position:relative;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:34px;padding:0 16px;border-radius:999px;background:var(--kr-accent);color:var(--ink-950);font-size:13.5px;font-weight:500;white-space:nowrap;overflow:hidden;transition:background-color .25s,box-shadow .3s;box-shadow:0 1px 0 rgba(255,255,255,.12) inset,0 6px 18px -8px rgba(0,0,0,.45)}
.kr-pill.is-lg{height:44px;padding:0 22px;font-size:14.5px}
.kr-pill:hover{background:var(--ivory-dim)}
.kr-pill.is-light{background:var(--ivory);color:var(--ink-950)}
.kr-pill:disabled{opacity:.45;cursor:not-allowed}
.kr-roll{position:relative;display:inline-block;overflow:hidden;height:1.3em;line-height:1.3em}
.kr-roll>span{display:block;transition:transform .5s var(--kr-ease)}
.kr-roll::after{content:attr(data-t);position:absolute;left:0;top:100%;transition:transform .5s var(--kr-ease)}
.kr-pill:hover .kr-roll>span,.kr-pill:hover .kr-roll::after{transform:translateY(-100%)}

.kr-hero{padding:40px 0 0}
.kr-hero-copy{display:flex;flex-direction:column;align-items:center;text-align:center;padding:0 20px}
.kr-badge{display:inline-flex;align-items:center;gap:10px;height:28px;padding:0 9px 0 12px;border-radius:999px;background:var(--kr-soft);font:500 10.5px/1 var(--kr-mono);letter-spacing:.06em;text-transform:uppercase;color:var(--kr-ink);margin-bottom:22px;transition:background-color .25s}
.kr-badge:hover{background:color-mix(in oklab,var(--kr-soft) 70%,var(--kr-ink) 8%)}
.kr-badge .kr-svg{transition:transform .35s var(--kr-ease);opacity:.6}
.kr-badge:hover .kr-svg{transform:translateX(3px)}
.kr-badge-dot{position:relative;width:7px;height:7px;border-radius:50%;background:var(--kr-ink)}
.kr-badge-dot::after{content:"";position:absolute;inset:-4px;border-radius:50%;border:1px solid var(--kr-ink);opacity:0;animation:kr-ping 2.6s var(--kr-ease) infinite}
.kr-title{font-family:var(--kr-serif);font-weight:400;font-size:clamp(46px,7.4vw,78px);line-height:1.02;letter-spacing:-.03em;color:var(--kr-ink)}
.kr-line{display:block;overflow:hidden;padding:0 .06em .1em;margin-bottom:-.1em}
.kr-line-in{display:inline-block;transform-origin:0 100%}
.kr-sub{margin-top:26px;max-width:40ch;font-size:15.5px;line-height:1.8;color:var(--kr-mute)}
.kr-hero-cta{margin-top:22px}
.kr-hero-stage{margin-top:72px;position:relative}
.kr-vista.kr-hero-vista{border-radius:0;clip-path:inset(0 var(--kr-in) round var(--kr-r))}

.kr-vista{position:relative;overflow:hidden;border-radius:14px;background:var(--ink-800);isolation:isolate;contain:paint}
.kr-vista-media{position:absolute;left:0;right:0;top:-8%;bottom:-8%;will-change:transform}
.kr-vista-drift{position:absolute;inset:0;will-change:transform}
.kr-ridges,.kr-img{position:absolute;inset:0;width:100%;height:100%;display:block;max-width:none}
.kr-img{object-fit:cover;opacity:0;transition:opacity 1.1s ease}
.kr-img[data-ok=true]{opacity:1}
.kr-vista-shade{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(8,12,18,.04) 30%,rgba(8,12,18,.3))}
:where(.dark) .kr-root[data-scheme=auto] .kr-vista-shade,.kr-root[data-scheme=dark] .kr-vista-shade{background:linear-gradient(180deg,rgba(6,8,12,.2),rgba(6,8,12,.5))}

.kr-chat{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:72px 20px 84px}
.kr-b{display:flex;gap:12px;border-radius:12px;font-size:13.5px;line-height:1.6;box-shadow:0 24px 50px -24px rgba(0,0,0,.55),0 2px 6px -2px rgba(0,0,0,.18)}
.kr-b-dot{width:7px;height:7px;border-radius:50%;flex:none;margin-top:.62em}
.kr-b-alert{background:var(--kr-dark);color:var(--mist);box-shadow:0 24px 50px -24px rgba(0,0,0,.55),inset 0 0 0 1px var(--ink-700);padding:14px 22px 14px 16px;max-width:290px;margin-left:110px}
.kr-b-alert .kr-b-dot{background:var(--kr-accent)}
.kr-b-agent{position:relative;background:var(--ivory);color:var(--ink-950);overflow:hidden;max-width:290px;margin-right:60px}
.kr-b-agent .kr-b-dot{background:var(--kr-agent)}
.kr-b-in{display:flex;gap:12px;padding:16px 22px 16px 16px}
.kr-b-text [data-w]{display:inline-block}
.kr-b-link{display:inline-flex;align-items:center;gap:4px;margin-top:10px;color:var(--kr-agent);font-weight:500}
.kr-b-link:hover{text-decoration:underline;text-underline-offset:3px}
.kr-typing{position:absolute;left:0;top:0;width:64px;height:40px;display:flex;align-items:center;justify-content:center;gap:4px;opacity:0;visibility:hidden}
.kr-typing i{width:5px;height:5px;border-radius:50%;background:#9a9c98;animation:kr-bob 1s ease-in-out infinite}
.kr-typing i:nth-child(2){animation-delay:.15s}
.kr-typing i:nth-child(3){animation-delay:.3s}
.kr-voice{display:flex;align-items:center;gap:10px;height:38px;padding:0 15px 0 13px;border-radius:10px;background:var(--kr-dark);color:var(--mist);font-size:13.5px;white-space:nowrap;overflow:hidden;box-shadow:0 24px 50px -24px rgba(0,0,0,.55)}
.kr-voice [data-w]{display:inline-block}
.kr-powered{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:rgba(255,255,255,.62);margin-top:-4px}
.kr-powered b{font-weight:600;color:rgba(255,255,255,.82);letter-spacing:-.02em;font-size:13px}
.kr-scenes{position:absolute;left:50%;bottom:20px;transform:translateX(-50%);display:flex;gap:6px;padding:4px;border-radius:999px;background:rgba(12,14,18,.28);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
.kr-scene{position:relative;height:28px;padding:0 13px;white-space:nowrap;border-radius:999px;font-size:12px;color:rgba(255,255,255,.78);overflow:hidden;transition:background-color .3s,color .3s}
.kr-scene:hover{color:#fff}
.kr-scene[aria-pressed=true]{background:rgba(255,255,255,.16);color:#fff}
.kr-scene i{position:absolute;left:12px;right:12px;bottom:4px;height:1.5px;border-radius:2px;background:#fff;transform-origin:0 50%;transform:scaleX(0)}
.kr-scene[aria-pressed=true] i{transform:scaleX(var(--kr-cp,0))}
.kr-live{position:absolute;top:18px;right:18px;display:inline-flex;align-items:center;gap:8px;height:28px;padding:0 12px;border-radius:999px;background:rgba(12,14,18,.28);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#fff;font:500 11px/1 var(--kr-mono);letter-spacing:.04em}
.kr-live::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--success);box-shadow:0 0 0 3px color-mix(in oklab,var(--success) 30%,transparent);animation:kr-pulse 2s ease-in-out infinite}
.kr-live b{font-weight:600;font-variant-numeric:tabular-nums}

.kr-logos{padding:84px 0 24px;text-align:center}
.kr-logos-label{font-size:13px;color:var(--kr-faint);margin-bottom:30px;padding:0 20px}
.kr-marquee{position:relative;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent);mask-image:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent)}
.kr-track{display:flex;align-items:center;width:max-content;animation:kr-marquee 42s linear infinite}
.kr-marquee:hover .kr-track{animation-play-state:paused}
.kr-logo{display:flex;align-items:center;justify-content:center;height:56px;padding:0 44px;color:var(--kr-ink);filter:grayscale(1);opacity:.55;transition:filter .45s,opacity .45s,transform .45s var(--kr-ease)}
.kr-logo:hover{filter:none;opacity:1;transform:translateY(-2px)}
.kr-logo-img{display:block;max-width:none;height:28px;width:auto}
.kr-wm{display:inline-flex;align-items:center;gap:8px;white-space:nowrap}
.kr-wm-script{position:relative;font-family:var(--kr-serif);font-style:italic;font-weight:700;font-size:27px;letter-spacing:-.04em;padding-bottom:4px}
.kr-wm-script .kr-svg{position:absolute;left:-4px;bottom:-2px}
.kr-wm-badge{font:500 12.5px/1 var(--kr-sans);letter-spacing:.28em}
.kr-wm-badge i{width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff}
.kr-wm-heavy{font:800 22px/1 var(--kr-sans);letter-spacing:-.045em}
.kr-wm-round{font:800 25px/1 ui-rounded,"SF Pro Rounded","Nunito",var(--kr-sans);letter-spacing:-.03em}
.kr-wm-mono{font:600 14px/1 var(--kr-mono);letter-spacing:.16em}
.kr-wm-serif{font-family:var(--kr-serif);font-size:24px;letter-spacing:-.01em;font-variant:small-caps}

.kr-way{padding:130px 24px 70px;text-align:center}
.kr-h2{font-family:var(--kr-serif);font-weight:400;font-size:clamp(38px,5.2vw,56px);line-height:1.08;letter-spacing:-.028em;margin-top:22px}
.kr-h2 span{display:block}
.kr-h2 [data-word]{display:inline}

.kr-canvas{position:relative}
.kr-canvas-pin{display:grid;grid-template-columns:minmax(0,4.6fr) minmax(0,7.4fr);gap:56px;align-items:center;padding:28px 48px;max-width:1440px;margin:0 auto}
.kr-canvas-name{display:flex;align-items:center;gap:16px}
.kr-canvas-name h3{font-size:30px;font-weight:400;letter-spacing:-.03em}
.kr-orb{position:relative;width:36px;height:36px;border-radius:10px;background:var(--kr-card);box-shadow:0 0 0 1px var(--kr-line),0 6px 16px -8px rgba(0,0,0,.3);flex:none}
.kr-orb::before{content:"";position:absolute;inset:7px;border-radius:50%;background:radial-gradient(circle at 32% 30%,#fff 0 8%,transparent 30%),conic-gradient(from 210deg,#f4f1e8,#a3aab5,#5f9a7c,#565f6c,#d9d4c4,#f4f1e8);animation:kr-spin 9s linear infinite}
.kr-orb.is-sm{width:22px;height:22px;border-radius:50%;box-shadow:none;background:transparent}
.kr-orb.is-sm::before{inset:0}
.kr-canvas-text{margin-top:24px;max-width:38ch;font-size:14.5px;line-height:1.85;color:var(--kr-mute)}
.kr-steps{margin-top:44px}
.kr-steps li{position:relative;border-top:1px solid var(--kr-line)}
.kr-steps li:last-child{border-bottom:1px solid var(--kr-line)}
.kr-step-bar{position:absolute;left:0;right:0;top:-1px;height:1px;overflow:hidden}
.kr-step-bar i{display:block;height:100%;background:var(--kr-ink);transform-origin:0 50%;transform:scaleX(0);transition:transform .2s linear}
.kr-steps li.is-on .kr-step-bar i{transform:scaleX(var(--kr-sp,1))}
.kr-step-btn{display:flex;align-items:baseline;gap:12px;width:100%;padding:18px 0;font-size:15px;color:var(--kr-mute);transition:color .3s}
.kr-step-btn:hover,.kr-steps li.is-on .kr-step-btn{color:var(--kr-ink)}
.kr-step-num{font:400 13px/1 var(--kr-mono);color:var(--kr-faint);transition:color .3s}
.kr-steps li.is-on .kr-step-num{color:var(--kr-accent)}
.kr-step-body{display:grid;grid-template-rows:0fr;transition:grid-template-rows .55s var(--kr-ease)}
.kr-step-body>div{overflow:hidden}
.kr-step-body p{padding:0 0 20px 0;font-size:13.5px;line-height:1.85;color:var(--kr-mute);max-width:42ch;opacity:0;transform:translateY(-6px);transition:opacity .4s,transform .5s var(--kr-ease)}
.kr-steps li.is-on .kr-step-body{grid-template-rows:1fr}
.kr-steps li.is-on .kr-step-body p{opacity:1;transform:none;transition-delay:.12s}
.kr-canvas-vista{height:620px}

.kr-app{position:absolute;left:50%;top:50%;width:min(390px,calc(100% - 28px));transform:translate(-50%,-50%);background:var(--kr-card);color:var(--kr-card-ink);border-radius:14px;box-shadow:0 40px 90px -30px rgba(0,0,0,.65),0 0 0 1px var(--ink-700)}
.kr-app-head{position:relative;display:flex;align-items:center;justify-content:center;height:50px;padding:0 14px;border-bottom:1px solid var(--kr-card-line)}
.kr-app-head .kr-orb{position:absolute;left:14px;top:14px}
.kr-app-title{font-size:13.5px;font-weight:600;letter-spacing:-.01em;animation:kr-roll-in .55s var(--kr-ease) both}
.kr-app-step{position:absolute;right:14px;font:500 10.5px/1 var(--kr-mono);color:var(--kr-card-mute);letter-spacing:.04em}
.kr-app-body{padding:14px 14px 16px;overflow:hidden}
.kr-seg{position:relative;display:grid;grid-template-columns:repeat(3,1fr);padding:3px;border-radius:9px;background:var(--kr-card-soft)}
.kr-seg::before{content:"";position:absolute;top:3px;bottom:3px;left:3px;width:calc((100% - 6px) / 3);border-radius:7px;background:var(--kr-card);box-shadow:0 1px 3px rgba(0,0,0,.12),0 0 0 1px rgba(0,0,0,.03);transform:translateX(calc(var(--kr-i,0) * 100%));transition:transform .5s var(--kr-ease)}
.kr-seg button{position:relative;z-index:1;height:30px;display:flex;align-items:center;justify-content:center;gap:6px;font-size:12px;color:var(--kr-card-mute);border-radius:7px;transition:color .25s}
.kr-seg button[aria-selected=true]{color:var(--kr-card-ink);font-weight:600}
.kr-seg button[aria-selected=true] .kr-svg{color:var(--kr-accent)}
.kr-lbl{margin-top:16px}
.kr-lbl b{display:block;font-size:12.5px;font-weight:600}
.kr-lbl span{display:block;font-size:11.5px;color:var(--kr-card-mute);margin-top:3px}
.kr-drop{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;height:116px;margin-top:10px;border:1px dashed color-mix(in oklab,var(--kr-card-ink) 22%,transparent);border-radius:10px;font-size:11.5px;color:var(--kr-card-mute);cursor:pointer;transition:border-color .25s,background-color .25s}
.kr-drop:hover,.kr-drop.is-over{border-color:var(--kr-agent);background:color-mix(in oklab,var(--kr-agent) 6%,transparent)}
.kr-drop:focus-within{outline:2px solid var(--kr-agent);outline-offset:2px}
.kr-drop u{text-decoration-color:color-mix(in oklab,currentColor 40%,transparent);text-underline-offset:3px}
.kr-drop-icons{display:flex;align-items:center;gap:8px}
.kr-drop-icons span{width:26px;height:26px;border-radius:7px;display:flex;align-items:center;justify-content:center;background:var(--kr-card);box-shadow:0 0 0 1px var(--kr-card-line),0 2px 4px -2px rgba(0,0,0,.15);color:var(--kr-card-ink);transition:transform .45s var(--kr-ease)}
.kr-drop-icons em{width:14px;height:2px;border-radius:2px;background:var(--kr-accent);margin:0 -2px}
.kr-drop:hover .kr-drop-icons span,.kr-drop.is-over .kr-drop-icons span{transform:translateY(-4px)}
.kr-drop-icons span:nth-of-type(2){transition-delay:.04s}
.kr-drop-icons span:nth-of-type(3){transition-delay:.08s}
.kr-drop-icons span:nth-of-type(4){transition-delay:.12s}
.kr-files{margin-top:10px;display:flex;flex-direction:column;gap:6px}
.kr-file{display:grid;grid-template-columns:26px 1fr auto;align-items:center;gap:10px;padding:7px 8px;border-radius:9px;background:var(--kr-card-soft);animation:kr-rise .45s var(--kr-ease) both}
.kr-file>span:first-child{width:26px;height:26px;border-radius:7px;display:flex;align-items:center;justify-content:center;background:var(--kr-card);color:var(--kr-card-ink)}
.kr-file-name{min-width:0}
.kr-file-name b{display:block;font-size:12px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kr-file-name span{display:block;font-size:10.5px;color:var(--kr-card-mute);font-variant-numeric:tabular-nums}
.kr-file-bar{display:block;height:2px;margin-top:5px;border-radius:2px;background:var(--kr-card-line);overflow:hidden}
.kr-file-bar i{display:block;height:100%;background:var(--kr-agent);transform-origin:0 50%}
.kr-x{width:24px;height:24px;border-radius:6px;display:flex;align-items:center;justify-content:center;color:var(--kr-card-mute);transition:background-color .2s,color .2s}
.kr-x:hover{background:var(--kr-card);color:var(--kr-card-ink)}
.kr-sample{margin-top:10px;font-size:11.5px;color:var(--kr-agent);font-weight:500}
.kr-sample:hover{text-decoration:underline;text-underline-offset:3px}
.kr-row{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:11px 2px;border-bottom:1px solid var(--kr-card-line)}
.kr-row:last-of-type{border-bottom:0}
.kr-row b{display:block;font-size:12.5px;font-weight:500}
.kr-row span{display:block;font-size:11px;color:var(--kr-card-mute);margin-top:2px}
.kr-row-ico{display:flex;align-items:center;gap:10px;min-width:0}
.kr-row-ico>i{width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;background:var(--kr-card-soft);flex:none}
.kr-switch{position:relative;width:32px;height:19px;border-radius:999px;background:color-mix(in oklab,var(--kr-card-ink) 18%,transparent);flex:none;transition:background-color .3s}
.kr-switch::after{content:"";position:absolute;top:2px;left:2px;width:15px;height:15px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .4s var(--kr-ease)}
.kr-switch[aria-checked=true]{background:var(--kr-agent)}
.kr-switch[aria-checked=true]::after{transform:translateX(13px)}
.kr-range{margin-top:12px;padding:12px;border-radius:10px;background:var(--kr-card-soft)}
.kr-range-top{display:flex;justify-content:space-between;align-items:baseline;font-size:12px}
.kr-range-top b{font-weight:600}
.kr-range-top span{color:var(--kr-card-mute);font-size:11px}
.kr-range input{width:100%;margin:10px 0 0;accent-color:var(--kr-agent);height:18px}
.kr-rule{margin-top:12px;font-size:11.5px;line-height:1.6;color:var(--kr-card-mute)}
.kr-rule em{font-style:normal;color:var(--kr-card-ink);background:color-mix(in oklab,var(--kr-accent) 14%,transparent);border-radius:4px;padding:1px 4px}
.kr-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.kr-chip{height:26px;padding:0 10px;border-radius:999px;font-size:11.5px;box-shadow:inset 0 0 0 1px var(--kr-card-line);color:var(--kr-card-mute);transition:background-color .25s,color .25s,box-shadow .25s}
.kr-chip[aria-pressed=true]{background:var(--kr-card-ink);color:var(--kr-card);box-shadow:none}
.kr-run{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:38px;margin-top:14px;border-radius:9px;background:var(--kr-card-ink);color:var(--kr-card);font-size:12.5px;font-weight:600;transition:transform .2s,opacity .2s}
.kr-run:active{transform:scale(.985)}
.kr-run:disabled{opacity:.5;cursor:default}
.kr-sim-top{display:flex;align-items:baseline;justify-content:space-between;margin-top:14px;font-size:11.5px;color:var(--kr-card-mute)}
.kr-sim-top b{font:500 20px/1 var(--kr-mono);color:var(--kr-card-ink);font-variant-numeric:tabular-nums;letter-spacing:-.02em}
.kr-sim-bar{height:3px;border-radius:3px;background:var(--kr-card-line);margin-top:8px;overflow:hidden}
.kr-sim-bar i{display:block;height:100%;background:var(--kr-agent);transform-origin:0 50%}
.kr-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px}
.kr-tile{padding:9px 10px;border-radius:9px;background:var(--kr-card-soft)}
.kr-tile b{display:block;font:500 15px/1.1 var(--kr-mono);font-variant-numeric:tabular-nums}
.kr-tile span{display:block;font-size:10.5px;color:var(--kr-card-mute);margin-top:3px}
.kr-feed{margin-top:10px;display:flex;flex-direction:column;gap:4px;min-height:108px}
.kr-feed li{display:grid;grid-template-columns:auto 1fr auto auto;align-items:center;gap:8px;font-size:11px;padding:5px 8px;border-radius:7px;background:var(--kr-card-soft);animation:kr-rise .35s var(--kr-ease) both}
.kr-feed li span{color:var(--kr-card-mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kr-feed li code{font:10.5px var(--kr-mono);color:var(--kr-card-mute)}
.kr-tag{font-size:10px;font-weight:600;padding:2px 7px;border-radius:999px;text-transform:capitalize}
.kr-tag[data-o=resolved]{background:color-mix(in oklab,var(--success) 18%,transparent);color:#8cc4a6}
.kr-tag[data-o=handoff]{background:color-mix(in oklab,var(--warn) 18%,transparent);color:#e0bd7f}
.kr-tag[data-o=flagged]{background:color-mix(in oklab,var(--danger) 20%,transparent);color:#e08a7f}
.kr-checks{margin-top:12px;display:flex;flex-direction:column;gap:7px}
.kr-checks li{display:flex;align-items:center;gap:10px;font-size:12px;color:var(--kr-card-mute);transition:color .3s}
.kr-checks li i{width:18px;height:18px;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 1px var(--kr-card-line);transition:background-color .3s,box-shadow .3s;color:#fff}
.kr-checks li.is-done{color:var(--kr-card-ink)}
.kr-checks li.is-done i{background:var(--kr-agent);box-shadow:none}
.kr-checks li.is-busy i{box-shadow:inset 0 0 0 2px color-mix(in oklab,var(--kr-agent) 25%,transparent);border-top-color:var(--kr-agent);animation:kr-spin .8s linear infinite;background:conic-gradient(var(--kr-agent) 0 25%,transparent 0)}
.kr-golive{margin-top:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:10px;background:color-mix(in oklab,var(--success) 14%,transparent);font-size:12px}
.kr-golive b{display:flex;align-items:center;gap:8px;color:#8cc4a6;font-weight:600}
.kr-golive b::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--success);box-shadow:0 0 0 3px color-mix(in oklab,var(--success) 25%,transparent);animation:kr-pulse 1.8s ease-in-out infinite}
.kr-golive button{font-size:11.5px;color:var(--kr-card-mute);text-decoration:underline;text-underline-offset:3px}

.kr-call{padding:150px 24px 40px}
.kr-sec-head{text-align:center;display:flex;flex-direction:column;align-items:center}
.kr-sec-text{margin-top:20px;max-width:46ch;font-size:15px;line-height:1.8;color:var(--kr-mute)}
.kr-call-vista{max-width:1180px;margin:56px auto 0;height:640px}
.kr-call-in{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:18px;padding:40px}
.kr-player{width:440px;background:color-mix(in oklab,var(--ink-950) 92%,transparent);color:var(--mist);box-shadow:inset 0 0 0 1px var(--ink-700);border-radius:16px;padding:16px;box-shadow:0 40px 90px -30px rgba(0,0,0,.7);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.kr-player-head{display:flex;align-items:center;gap:11px}
.kr-avatar{position:relative;width:34px;height:34px;border-radius:50%;overflow:hidden;flex:none;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;background:#2a2c2b;color:#fff}
.kr-avatar img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;max-width:none}
.kr-player-who{min-width:0;flex:1}
.kr-player-who b{display:block;font-size:13.5px;font-weight:600}
.kr-player-who span{display:block;font-size:11.5px;color:rgba(255,255,255,.55)}
.kr-clock{display:inline-flex;align-items:center;gap:7px;font:500 11px/1 var(--kr-mono);color:rgba(255,255,255,.7);font-variant-numeric:tabular-nums}
.kr-clock::before{content:"";width:6px;height:6px;border-radius:50%;background:#555}
.kr-clock.is-live::before{background:var(--kr-accent);animation:kr-pulse 1.4s ease-in-out infinite}
.kr-icon-btn{width:32px;height:32px;border-radius:9px;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,.75);transition:background-color .2s,color .2s}
.kr-icon-btn:hover{background:rgba(255,255,255,.08);color:#fff}
.kr-icon-btn[aria-pressed=true]{color:#fff;background:rgba(255,255,255,.12)}
.kr-wave{display:flex;align-items:center;justify-content:space-between;height:46px;margin:16px 2px 6px}
.kr-wave i{width:3px;height:100%;border-radius:3px;background:rgba(255,255,255,.85);transform:scaleY(.08);transform-origin:50% 50%;transition:background-color .3s}
.kr-wave[data-who=caller] i{background:color-mix(in oklab,var(--kr-accent) 75%,#fff)}
.kr-wave[data-who=agent] i{background:color-mix(in oklab,var(--kr-agent) 55%,#fff)}
.kr-tx{position:relative;height:196px;overflow:hidden;margin-top:8px;-webkit-mask-image:linear-gradient(180deg,transparent,#000 12%,#000 78%,transparent);mask-image:linear-gradient(180deg,transparent,#000 12%,#000 78%,transparent)}
.kr-tx-track{padding:18px 2px 80px}
.kr-tx-line{padding:7px 0;transition:opacity .5s}
.kr-tx-line small{display:block;font:500 9.5px/1 var(--kr-mono);letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.45);margin-bottom:6px}
.kr-tx-line[data-who=agent] small{color:color-mix(in oklab,var(--kr-agent) 60%,#fff)}
.kr-tx-line[data-who=caller] small{color:color-mix(in oklab,var(--kr-accent) 65%,#fff)}
.kr-tx-line p{font-size:13.5px;line-height:1.6}
.kr-tx-line p span{color:rgba(255,255,255,.32);transition:color .25s}
.kr-tx-line p span.is-lit{color:#fff}
.kr-tx-line.is-past p span{color:rgba(255,255,255,.55)}
.kr-tx-line.is-next{opacity:.35}
.kr-controls{display:flex;align-items:center;gap:10px;margin-top:10px}
.kr-play{width:36px;height:36px;border-radius:50%;background:var(--ivory);color:var(--ink-950);display:flex;align-items:center;justify-content:center;flex:none;transition:transform .2s var(--kr-ease)}
.kr-play:hover{transform:scale(1.06)}
.kr-scrub{flex:1;accent-color:#fff;height:18px;margin:0}
.kr-time{font:500 11px/1 var(--kr-mono);color:rgba(255,255,255,.6);font-variant-numeric:tabular-nums;min-width:74px;text-align:right}
.kr-outcome{display:flex;align-items:center;gap:8px;margin-top:12px;padding:9px 12px;border-radius:10px;background:color-mix(in oklab,var(--success) 16%,transparent);color:#8cc4a6;font-size:12px;animation:kr-rise .5s var(--kr-ease) both}
.kr-mem{width:270px;background:var(--kr-card);color:var(--kr-card-ink);border-radius:16px;padding:16px;box-shadow:0 40px 90px -30px rgba(0,0,0,.6),inset 0 0 0 1px var(--ink-700);align-self:center}
.kr-mem h4{margin:0;font:500 10px/1 var(--kr-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--kr-card-mute)}
.kr-mem-list{display:flex;flex-direction:column;gap:6px;margin:12px 0 18px;min-height:150px}
.kr-mem-list li{display:flex;align-items:center;gap:8px;font-size:12px;padding:7px 9px;border-radius:8px;background:var(--kr-card-soft);animation:kr-pop .55s var(--kr-ease) both}
.kr-mem-list li .kr-svg{color:var(--kr-agent)}
.kr-mem-list li.is-new{box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--kr-agent) 40%,transparent)}
.kr-mood{display:flex;align-items:baseline;justify-content:space-between;margin-top:6px}
.kr-mood b{font-family:var(--kr-serif);font-weight:400;font-size:22px;letter-spacing:-.02em}
.kr-mood span{font:500 10.5px/1 var(--kr-mono);color:var(--kr-card-mute)}
.kr-spark{display:block;max-width:none;margin-top:10px;overflow:visible}

.kr-stats{padding:120px 24px 40px;max-width:1240px;margin:0 auto}
.kr-stats-head{display:flex;align-items:end;justify-content:space-between;gap:24px;flex-wrap:wrap}
.kr-stats-head h2{margin-top:18px}
.kr-stat-grid{display:grid;grid-template-columns:repeat(4,1fr);margin-top:52px;border-top:1px solid var(--kr-line)}
.kr-stat{padding:28px 24px 8px 0}
.kr-stat+.kr-stat{padding-left:24px;border-left:1px solid var(--kr-line)}
.kr-stat small{display:block;height:16px;font:500 10.5px/1 var(--kr-mono);color:var(--kr-faint);letter-spacing:.04em;text-decoration:line-through;text-decoration-color:var(--kr-accent)}
.kr-stat b{display:block;margin-top:10px;font-family:var(--kr-serif);font-weight:400;font-size:clamp(46px,5.2vw,66px);line-height:1;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.kr-stat span{display:block;margin-top:12px;font-size:13.5px;color:var(--kr-mute);max-width:22ch}

.kr-quotes{padding:130px 24px 120px;max-width:1240px;margin:0 auto;display:grid;grid-template-columns:minmax(0,7fr) minmax(0,4fr);gap:72px;align-items:center}
.kr-quote{position:relative;margin-top:26px;min-height:4.9em;font-family:var(--kr-serif);font-size:clamp(28px,3.3vw,40px);line-height:1.22;letter-spacing:-.02em}
.kr-quote>span{display:inline-block;animation:kr-word .8s var(--kr-ease) both}
.kr-quote::before{content:"\\201C";position:absolute;left:-.5em;top:0;color:var(--kr-accent)}
.kr-cite{margin-top:24px;font-size:13.5px;color:var(--kr-mute);animation:kr-fade .6s .3s both}
.kr-cite b{color:var(--kr-ink);font-weight:600}
.kr-people{display:flex;flex-direction:column;border-top:1px solid var(--kr-line)}
.kr-person{position:relative;display:flex;align-items:center;gap:14px;padding:16px 4px;border-bottom:1px solid var(--kr-line);opacity:.5;transition:opacity .35s}
.kr-person:hover,.kr-person[aria-current=true]{opacity:1}
.kr-person .kr-avatar{display:flex;width:42px;height:42px;background:var(--kr-soft);color:var(--kr-ink);font-size:12.5px}
.kr-person b{display:block;font-size:14px;font-weight:600}
.kr-person span{display:block;font-size:12.5px;color:var(--kr-mute)}
.kr-person i{position:absolute;left:0;right:0;bottom:-1px;height:1px;background:var(--kr-ink);transform-origin:0 50%;transform:scaleX(0)}
.kr-person[aria-current=true] i{animation:kr-bar 7s linear both}
.kr-people:hover .kr-person i{animation-play-state:paused}

.kr-cta{padding:40px 24px 0}
.kr-cta-vista{height:clamp(540px,86svh,780px)}
.kr-cta-in{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:40px 22px;color:#fff}
.kr-cta-in .kr-kicker{color:#fff}
.kr-cta-in .kr-h2{font-size:clamp(42px,6.4vw,76px);text-shadow:0 2px 30px rgba(0,0,0,.25)}
.kr-cta-in .kr-sec-text{color:rgba(255,255,255,.78)}
.kr-form{margin-top:30px;display:flex;align-items:center;gap:6px;width:min(440px,100%);height:52px;padding:5px 5px 5px 18px;border-radius:999px;background:rgba(255,255,255,.12);box-shadow:inset 0 0 0 1px rgba(255,255,255,.25);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);transition:box-shadow .25s}
.kr-form:focus-within{box-shadow:inset 0 0 0 1px rgba(255,255,255,.6)}
.kr-form.is-error{animation:kr-shake .4s}
.kr-form input{flex:1;min-width:0;height:100%;border:0;background:transparent;outline:none;color:#fff;font-size:14.5px}
.kr-form input::placeholder{color:rgba(255,255,255,.6)}
.kr-form .kr-pill{height:42px}
.kr-form-msg{margin-top:12px;min-height:20px;font-size:12.5px;color:rgba(255,255,255,.8)}
.kr-sent{margin-top:30px;display:inline-flex;align-items:center;gap:10px;height:52px;padding:0 22px;border-radius:999px;background:var(--ivory);color:var(--ink-950);font-size:14px;animation:kr-pop .6s var(--kr-ease) both}
.kr-assure{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 22px;margin-top:22px;font:500 10.5px/1 var(--kr-mono);letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.7)}
.kr-assure li{display:flex;align-items:center;gap:7px}

.kr-foot{padding:90px 28px 0;overflow:hidden}
.kr-foot-top{display:grid;grid-template-columns:minmax(0,1.3fr) repeat(3,minmax(0,1fr));gap:40px;max-width:1240px;margin:0 auto}
.kr-foot-brand p{margin-top:16px;max-width:30ch;font-size:13.5px;line-height:1.75;color:var(--kr-mute)}
.kr-status{display:inline-flex;align-items:center;gap:8px;margin-top:20px;font-size:12px;color:var(--kr-mute)}
.kr-status::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--kr-accent)}
.kr-foot h4{margin:0 0 14px;font:500 10.5px/1 var(--kr-mono);letter-spacing:.1em;text-transform:uppercase;color:var(--kr-faint)}
.kr-foot-col li+li{margin-top:9px}
.kr-foot-col a,.kr-foot-col button{font-size:13.5px;color:var(--kr-mute);transition:color .2s}
.kr-foot-col a:hover,.kr-foot-col button:hover{color:var(--kr-ink)}
.kr-foot-word{margin-top:70px;height:clamp(110px,19vw,290px);overflow:hidden;text-align:center;-webkit-mask-image:linear-gradient(180deg,#000 55%,transparent);mask-image:linear-gradient(180deg,#000 55%,transparent)}
.kr-foot-word span{display:inline-flex;align-items:center;gap:.08em;font-family:var(--kr-serif);font-size:clamp(150px,27vw,420px);line-height:.92;letter-spacing:-.05em;color:var(--kr-ink)}
.kr-foot-bottom{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;max-width:1240px;margin:0 auto;padding:22px 0 28px;border-top:1px solid var(--kr-line);font-size:12.5px;color:var(--kr-faint)}
.kr-foot-bottom nav{display:flex;gap:18px}

.kr-dialog{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;padding:20px;background:color-mix(in oklab,var(--ink-950) 70%,transparent);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);animation:kr-fade .3s both}
.kr-dialog-box{position:relative;width:min(460px,100%);max-height:calc(100vh - 40px);overflow:auto;background:var(--kr-card);color:var(--kr-card-ink);border-radius:18px;padding:26px;box-shadow:0 50px 120px -30px rgba(0,0,0,.6),inset 0 0 0 1px var(--ink-700);animation:kr-pop .5s var(--kr-ease) both}
.kr-dialog-box h2{font-family:var(--kr-serif);font-weight:400;font-size:34px;letter-spacing:-.025em;line-height:1.1}
.kr-dialog-box>p{margin-top:8px;font-size:13.5px;color:var(--kr-card-mute);line-height:1.6}
.kr-dialog-close{position:absolute;top:14px;right:14px;width:32px;height:32px;border-radius:9px;display:flex;align-items:center;justify-content:center;color:var(--kr-card-mute)}
.kr-dialog-close:hover{background:var(--kr-card-soft);color:var(--kr-card-ink)}
.kr-fields{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:20px}
.kr-field{display:flex;flex-direction:column;gap:6px;min-width:0;font-size:12px;font-weight:500}
.kr-field.is-wide{grid-column:1/-1}
.kr-field input,.kr-field textarea{width:100%;height:40px;padding:0 12px;border-radius:9px;border:0;background:var(--kr-card-soft);box-shadow:inset 0 0 0 1px var(--kr-card-line);font-size:13.5px;font-weight:400;outline:none;transition:box-shadow .2s}
.kr-field textarea{height:76px;padding:10px 12px;resize:none}
.kr-field input:focus,.kr-field textarea:focus{box-shadow:inset 0 0 0 1.5px var(--kr-agent)}
.kr-field.is-bad input{box-shadow:inset 0 0 0 1.5px var(--danger)}
.kr-field em{font-style:normal;font-weight:400;font-size:11px;color:#e08a7f}
.kr-vol{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:3px;border-radius:9px;background:var(--kr-card-soft)}
.kr-vol button{height:30px;border-radius:7px;font-size:11.5px;font-weight:500;color:var(--kr-card-mute);transition:background-color .25s,color .25s}
.kr-vol button[aria-checked=true]{background:var(--kr-card);color:var(--kr-card-ink);box-shadow:0 1px 3px rgba(0,0,0,.12)}
.kr-dialog-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:20px}
.kr-dialog-foot small{font-size:11.5px;color:var(--kr-card-mute)}
.kr-done{display:flex;flex-direction:column;align-items:center;text-align:center;padding:24px 4px 8px}
.kr-done i{width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--kr-agent);color:#fff;animation:kr-pop .6s var(--kr-ease) both}
.kr-done h2{margin-top:18px}
.kr-done p{margin-top:8px;font-size:13.5px;color:var(--kr-card-mute);max-width:32ch;line-height:1.6}

@keyframes kr-ping{0%{transform:scale(.6);opacity:.7}80%,100%{transform:scale(1.8);opacity:0}}
@keyframes kr-bob{0%,100%{transform:translateY(0);opacity:.5}50%{transform:translateY(-3px);opacity:1}}
@keyframes kr-eq{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}}
@keyframes kr-pulse{0%,100%{opacity:1}50%{opacity:.45}}
@keyframes kr-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes kr-spin{to{transform:rotate(360deg)}}
@keyframes kr-roll-in{from{transform:translateY(60%);opacity:0;filter:blur(4px)}to{transform:none;opacity:1;filter:none}}
@keyframes kr-rise{from{transform:translateY(8px);opacity:0}to{transform:none;opacity:1}}
@keyframes kr-pop{from{transform:translateY(10px) scale(.96);opacity:0}to{transform:none;opacity:1}}
@keyframes kr-fade{from{opacity:0}to{opacity:1}}
@keyframes kr-word{from{transform:translateY(.35em);opacity:0;filter:blur(6px)}to{transform:none;opacity:1;filter:none}}
@keyframes kr-bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes kr-shake{0%,100%{transform:none}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}

@media (max-width:1023px){
.kr-canvas-pin{grid-template-columns:1fr;gap:40px;padding:20px 24px}
.kr-canvas-vista{height:600px}
.kr-quotes{grid-template-columns:1fr;gap:40px}
.kr-stat-grid{grid-template-columns:repeat(2,1fr)}
.kr-stat:nth-child(3){padding-left:0;border-left:0}
.kr-stat:nth-child(n+3){border-top:1px solid var(--kr-line)}
.kr-call-vista{height:auto}
.kr-call-in{position:relative;flex-direction:column;padding:48px 20px}
.kr-player{width:min(440px,100%)}
.kr-mem{width:min(440px,100%)}
.kr-foot-top{grid-template-columns:repeat(3,1fr)}
.kr-foot-brand{grid-column:1/-1}
}
@media (max-width:860px){
.kr-links,.kr-signin{display:none}
.kr-burger{display:inline-flex}
.kr-nav{padding:0 16px;gap:12px}
.kr-nav-end{margin-left:auto;gap:10px}
.kr-brand{min-width:0}
}
@media (max-width:640px){
.kr-root{--kr-in:12px}
.kr-hero{padding-top:28px}
.kr-hero-stage{margin-top:52px}
.kr-chat{padding:64px 16px 80px;gap:16px}
.kr-b-alert,.kr-b-agent{margin:0;max-width:min(300px,100%)}
.kr-b-alert{align-self:flex-end}
.kr-b-agent{align-self:flex-start}
.kr-voice{font-size:12.5px}
.kr-live{top:12px;right:12px}
.kr-scene{padding:0 10px;font-size:11.5px}
.kr-mem-list{min-height:0}
.kr-logo{padding:0 28px}
.kr-way{padding:96px 20px 48px}
.kr-canvas-pin{padding:12px 16px}
.kr-canvas-vista{height:590px}
.kr-call{padding:110px 16px 24px}
.kr-call-in{padding:28px 12px}
.kr-player{padding:14px}
.kr-stats{padding:96px 20px 24px}
.kr-stat-grid{grid-template-columns:1fr}
.kr-stat,.kr-stat+.kr-stat{padding:24px 0 8px;border-left:0}
.kr-stat+.kr-stat{border-top:1px solid var(--kr-line)}
.kr-quotes{padding:96px 20px 90px}
.kr-quote{padding-left:.5em}
.kr-quote::before{left:0}
.kr-cta{padding:24px 12px 0}
.kr-form{height:auto;flex-direction:column;align-items:stretch;padding:6px;border-radius:22px}
.kr-form input{height:44px;padding:0 12px}
.kr-form .kr-pill{height:44px}
.kr-foot{padding:70px 20px 0}
.kr-foot-top{grid-template-columns:1fr 1fr}
.kr-fields{grid-template-columns:1fr}
.kr-vol{grid-template-columns:repeat(2,1fr)}
}
@media (prefers-reduced-motion:reduce){
.kr-track,.kr-orb::before,.kr-badge-dot::after,.kr-typing i,.kr-live::before,.kr-golive b::before,.kr-clock.is-live::before{animation:none}
.kr-quote>span,.kr-cite,.kr-file,.kr-feed li,.kr-mem-list li,.kr-app-title,.kr-sheet,.kr-sheet-links a,.kr-sheet-links button,.kr-outcome,.kr-sent,.kr-dialog,.kr-dialog-box,.kr-done i{animation-duration:.01ms}
.kr-person[aria-current=true] i{animation:none;transform:scaleX(1)}
.kr-roll>span,.kr-roll::after,.kr-img,.kr-step-body,.kr-step-body p,.kr-logo,.kr-drop-icons span,.kr-seg::before,.kr-switch::after{transition:none}
.kr-track{flex-wrap:wrap;justify-content:center;width:auto}
.kr-logo[aria-hidden=true]{display:none}
}
`

const useIso = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

function useReduced() {
  const [r, setR] = React.useState(false)
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return
    const m = window.matchMedia("(prefers-reduced-motion: reduce)")
    const f = () => setR(m.matches)
    f()
    m.addEventListener("change", f)
    return () => m.removeEventListener("change", f)
  }, [])
  return r
}

function useVisible(ref: React.RefObject<HTMLElement | null>, threshold = 0.2) {
  const [v, setV] = React.useState(false)
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setV(e.isIntersecting), { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, threshold])
  return v
}

const ICONS = {
  chev: <path d="m9 6 6 6-6 6" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  chat: <path d="M4 5h16v11H9l-5 4z" />,
  mic: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </>
  ),
  multi: (
    <>
      <rect x="3" y="8" width="12" height="12" rx="2" />
      <path d="M9 4h9a2 2 0 0 1 2 2v9" />
    </>
  ),
  folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  doc: (
    <>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v4h4" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="2" />
      <path d="m21 16-5-5-9 9" />
    </>
  ),
  music: (
    <>
      <path d="M9 18V5l11-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="17" cy="16" r="3" />
    </>
  ),
  play: <path d="M8 5v14l11-7z" fill="currentColor" stroke="none" />,
  pause: (
    <>
      <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" />
      <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" />
    </>
  ),
  restart: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </>
  ),
  sound: (
    <>
      <path d="M4 9v6h4l5 4V5L8 9z" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
    </>
  ),
  mute: (
    <>
      <path d="M4 9v6h4l5 4V5L8 9z" />
      <path d="m17 9 5 6M22 9l-5 6" />
    </>
  ),
  check: <path d="m5 12 5 5 9-10" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  menu: <path d="M4 9h16M4 15h16" />,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  whats: <path d="M4 20l1.4-4.2A8 8 0 1 1 8.6 19z" />,
  shield: <path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z" />,
  spark: <path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M6 18l3-3M15 9l3-3" />,
  memory: (
    <>
      <path d="M12 3a6 6 0 0 0-6 6c0 2.4 1.3 3.8 2.5 5 .8.8 1.5 1.7 1.5 3h4c0-1.3.7-2.2 1.5-3 1.2-1.2 2.5-2.6 2.5-5a6 6 0 0 0-6-6z" />
      <path d="M10 21h4" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  bolt: <path d="M13 3 5 14h6l-1 7 8-11h-6z" />,
}

type KrIconName = keyof typeof ICONS

function Icon({ name, size = 16, stroke = 1.7 }: { name: KrIconName; size?: number; stroke?: number }) {
  return (
    <svg className="kr-svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  )
}

/** The Keiro badge mark: the provided brand asset, never redrawn. */
function Mark({ size = 26 }: { size?: number }) {
  return <RouteMark size={size} className="kr-svg" />
}

function Ridges({ tones }: { tones: string[] }) {
  const id = "kr" + React.useId().replace(/[^a-zA-Z0-9]/g, "")
  const t = tones.length >= 6 ? tones : PALETTES.keiro.ridges
  return (
    <svg className="kr-ridges" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={id + "s"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t[0]} />
          <stop offset="0.7" stopColor={t[1]} />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill={"url(#" + id + "s)"} />
      <path d={ridgePath(3, 470, 70)} fill={t[2]} opacity="0.75" />
      <path d={ridgePath(11, 560, 80)} fill={t[3]} opacity="0.85" />
      <path d={ridgePath(23, 660, 70)} fill={t[4]} />
      <path d={ridgePath(41, 780, 60)} fill={t[5]} />
    </svg>
  )
}

function Vista({
  src,
  tones,
  className,
  style,
  children,
  eager,
}: {
  src?: string
  tones: string[]
  className?: string
  style?: React.CSSProperties
  children?: React.ReactNode
  eager?: boolean
}) {
  const [state, setState] = React.useState("load")
  const img = React.useRef(null as HTMLImageElement | null)
  React.useEffect(() => {
    const el = img.current
    setState(el && el.complete && el.naturalWidth ? "ok" : "load")
  }, [src])
  return (
    <div className={"kr-vista" + (className ? " " + className : "")} style={style}>
      <div className="kr-vista-media" data-vista-media="">
        <div className="kr-vista-drift" data-vista-drift="">
          <Ridges tones={tones} />
          {src && state !== "fail" ? (
            <img
              ref={img}
              className="kr-img"
              src={src}
              alt=""
              decoding="async"
              loading={eager ? "eager" : "lazy"}
              data-ok={state === "ok" ? "true" : "false"}
              onLoad={() => setState("ok")}
              onError={() => setState("fail")}
            />
          ) : null}
        </div>
      </div>
      <div className="kr-vista-shade" aria-hidden="true" />
      {children}
    </div>
  )
}

function Pill({
  label,
  href,
  onClick,
  size,
  tone,
  type,
  disabled,
  reduced,
}: {
  label: string
  href?: string
  onClick?: (e: React.MouseEvent) => void
  size?: "lg"
  tone?: "light"
  type?: "submit" | "button"
  disabled?: boolean
  reduced?: boolean
}) {
  const ref = React.useRef(null as HTMLElement | null)
  const cls = "kr-pill" + (size ? " is-lg" : "") + (tone ? " is-light" : "")
  const move = (e: React.PointerEvent) => {
    const el = ref.current
    if (!el || reduced || e.pointerType !== "mouse") return
    const r = el.getBoundingClientRect()
    gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.22, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.4, ease: "power3.out" })
  }
  const leave = () => {
    if (ref.current) gsap.to(ref.current, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1,0.45)" })
  }
  const inner = (
    <span className="kr-roll" data-t={label}>
      <span>{label}</span>
    </span>
  )
  if (href)
    return (
      <a ref={(n) => { ref.current = n }} className={cls} href={href} onClick={onClick} onPointerMove={move} onPointerLeave={leave} data-magnetic="">
        {inner}
      </a>
    )
  return (
    <button ref={(n) => { ref.current = n }} className={cls} type={type || "button"} onClick={onClick} disabled={disabled} onPointerMove={move} onPointerLeave={leave} data-magnetic="">
      {inner}
    </button>
  )
}

function Avatar({ name, src }: { name: string; src?: string }) {
  const [failed, setFailed] = React.useState(false)
  return (
    <span className="kr-avatar">
      {initials(name)}
      {src && !failed ? <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} /> : null}
    </span>
  )
}

function Words({ text }: { text: string }) {
  const ws = splitWords(text)
  return (
    <>
      {ws.map((w, k) => (
        <React.Fragment key={k}>
          <span data-w="">{w}</span>
          {k < ws.length - 1 ? " " : ""}
        </React.Fragment>
      ))}
    </>
  )
}

/* ------------------------------------------------------------------ nav */

function Nav({
  brand,
  nav,
  login,
  action,
  onAction,
  onNav,
  reduced,
}: {
  brand: string
  nav: KrLink[]
  login: KrLink | null
  action: KrLink
  onAction: () => void
  onNav: (href: string | undefined, e?: React.MouseEvent) => void
  reduced: boolean
}) {
  const [scrolled, setScrolled] = React.useState(false)
  const [hidden, setHidden] = React.useState(false)
  const [open, setOpen] = React.useState(false)
  const links = React.useRef(null as HTMLDivElement | null)

  React.useEffect(() => {
    let last = window.scrollY
    const on = () => {
      const y = window.scrollY
      setScrolled(y > 8)
      if (y > 640 && y - last > 6) setHidden(true)
      else if (last - y > 6 || y < 640) setHidden(false)
      last = y
    }
    on()
    window.addEventListener("scroll", on, { passive: true })
    return () => window.removeEventListener("scroll", on)
  }, [])

  React.useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", k)
    return () => window.removeEventListener("keydown", k)
  }, [open])

  const hover = (e: React.PointerEvent | React.FocusEvent) => {
    const box = links.current
    const el = e.currentTarget as HTMLElement
    if (!box) return
    box.style.setProperty("--kr-lx", el.offsetLeft + "px")
    box.style.setProperty("--kr-lw", el.offsetWidth + "px")
    box.style.setProperty("--kr-lo", "1")
  }
  const out = () => links.current && links.current.style.setProperty("--kr-lo", "0")
  const act = (e: React.MouseEvent) => {
    if (!action.href) {
      e.preventDefault()
      onAction()
    } else onNav(action.href, e)
  }

  return (
    <header className={"kr-nav" + (scrolled ? " is-scrolled" : "") + (hidden && !open ? " is-hidden" : "")}>
      <a className="kr-brand" href="#top" onClick={(e) => onNav("#top", e)} aria-label={brand + ", home"}>
        <Mark />
        <span>{brand}</span>
      </a>
      <nav className="kr-links" ref={links} aria-label="Main" onPointerLeave={out}>
        {nav.map((l) => (
          <a key={l.label} className="kr-link" href={l.href || "#"} onPointerEnter={hover} onFocus={hover} onBlur={out} onClick={(e) => onNav(l.href, e)}>
            {l.label}
          </a>
        ))}
      </nav>
      <div className="kr-nav-end">
        {login ? (
          <a className="kr-signin" href={login.href || "#"}>
            {login.label}
          </a>
        ) : null}
        <Pill label={action.label} href={action.href} onClick={act} reduced={reduced} />
        <button className="kr-burger" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
          <Icon name="menu" size={18} />
        </button>
      </div>
      {open ? (
        <div className="kr-sheet" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="kr-sheet-top">
            <span className="kr-brand">
              <Mark />
              <span>{brand}</span>
            </span>
            <button className="kr-burger" aria-label="Close menu" onClick={() => setOpen(false)} autoFocus>
              <Icon name="x" size={18} />
            </button>
          </div>
          <div className="kr-sheet-links">
            {nav.map((l, k) => (
              <a
                key={l.label}
                href={l.href || "#"}
                style={{ animationDelay: 60 + k * 50 + "ms" }}
                onClick={(e) => {
                  setOpen(false)
                  onNav(l.href, e)
                }}
              >
                {l.label}
              </a>
            ))}
          </div>
          <div className="kr-sheet-end">
            <Pill
              label={action.label}
              size="lg"
              onClick={(e) => {
                setOpen(false)
                act(e)
              }}
            />
            {login ? (
              <a className="kr-signin" style={{ display: "inline" }} href={login.href || "#"}>
                {login.label}
              </a>
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  )
}

/* ------------------------------------------------------------------ hero */

function HeroChat({ scenarios, brand, reduced, liveCalls, onNav }: { scenarios: KrScenario[]; brand: string; reduced: boolean; liveCalls: number | null; onNav: (href: string | undefined, e?: React.MouseEvent) => void }) {
  const [i, setI] = React.useState(0)
  const [hover, setHover] = React.useState(false)
  const [live, setLive] = React.useState(liveCalls || 0)
  const wrap = React.useRef(null as HTMLDivElement | null)
  const alert = React.useRef(null as HTMLDivElement | null)
  const agent = React.useRef(null as HTMLDivElement | null)
  const typing = React.useRef(null as HTMLDivElement | null)
  const body = React.useRef(null as HTMLDivElement | null)
  const voice = React.useRef(null as HTMLDivElement | null)
  const tl = React.useRef(null as gsap.core.Timeline | null)
  const visible = useVisible(wrap, 0.15)
  const n = scenarios.length
  const s = scenarios[i % n]

  useIso(() => {
    const a = agent.current
    const c = alert.current
    const v = voice.current
    const t = typing.current
    const b = body.current
    const w = wrap.current
    if (!a || !c || !v || !t || !b || !w) return
    const ctx = gsap.context(() => {
      if (reduced) {
        w.style.setProperty("--kr-cp", "1")
        return
      }
      const aw = a.offsetWidth
      const ah = a.offsetHeight
      const vw = v.offsetWidth
      const vh = v.offsetHeight
      const x = gsap.timeline({
        onUpdate: () => w.style.setProperty("--kr-cp", String(x.progress())),
        onComplete: () => setI((k) => (k + 1) % n),
      })
      x.set([c, a, v, b], { autoAlpha: 0 })
      x.set(t, { autoAlpha: 1 })
      x.fromTo(c, { y: 26, scale: 0.92, filter: "blur(10px)" }, { autoAlpha: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 0.85, ease: "expo.out" }, 0.25)
      x.fromTo(a, { width: 64, height: 40, y: 18, scale: 0.86 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: "back.out(1.7)" }, 1.2)
      x.to(t, { autoAlpha: 0, duration: 0.2 }, 2.6)
      x.to(a, { width: aw, height: ah, duration: 0.85, ease: "expo.inOut" }, 2.55)
      x.set(b, { autoAlpha: 1 }, 2.95)
      x.fromTo(b.querySelectorAll("[data-w],[data-link]"), { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.024, ease: "power2.out" }, 2.95)
      x.fromTo(v, { width: vh, y: 16, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.6)" }, 4.35)
      x.to(v, { width: vw, duration: 0.8, ease: "expo.inOut" }, 4.7)
      x.fromTo(v.querySelectorAll("[data-w]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.18, stagger: 0.07 }, 5.05)
      x.add(() => {
        gsap.set([a, v], { clearProps: "width,height" })
      }, 5.6)
      x.to({}, { duration: 3.6 })
      x.to([c, a, v], { autoAlpha: 0, y: -18, filter: "blur(8px)", duration: 0.5, stagger: 0.07, ease: "power2.in" })
      tl.current = x
    }, w)
    return () => {
      ctx.revert()
      tl.current = null
    }
  }, [i, reduced, n, s.alert, s.reply, s.voice])

  React.useEffect(() => {
    const x = tl.current
    if (!x) return
    if (hover || !visible) x.pause()
    else x.resume()
  }, [hover, visible, i, reduced])

  React.useEffect(() => {
    if (liveCalls == null || reduced || !visible) return
    const id = window.setInterval(() => setLive((v) => Math.max(0, v + Math.round(Math.random() * 15 - 4))), 1400)
    return () => window.clearInterval(id)
  }, [liveCalls, reduced, visible])

  return (
    <div className="kr-chat" ref={wrap} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)} data-chat="">
      {liveCalls != null ? (
        <p className="kr-live" aria-label={live.toLocaleString("en-US") + " prospects in sequence now"}>
          <b>{live.toLocaleString("en-US")}</b> in sequence
        </p>
      ) : null}
      <div className="kr-b kr-b-alert" ref={alert} data-depth="1.4">
        <span className="kr-b-dot" aria-hidden="true" />
        <p>{s.alert}</p>
      </div>
      <div className="kr-b kr-b-agent" ref={agent} data-depth="0.8">
        <div className="kr-typing" ref={typing} aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className="kr-b-in" ref={body}>
          <span className="kr-b-dot" aria-hidden="true" />
          <div>
            <p className="kr-b-text">
              <Words text={s.reply} />
            </p>
            {s.replyLink ? (
              <a className="kr-b-link" data-link="" href={s.replyLink.href || "#"} onClick={(e) => onNav(s.replyLink ? s.replyLink.href : undefined, e)}>
                {s.replyLink.label}
              </a>
            ) : null}
          </div>
        </div>
      </div>
      <div className="kr-voice" ref={voice} data-depth="0.4">
        <Icon name="mail" size={14} />
        <span>
          <Words text={s.voice} />
        </span>
      </div>
      <p className="kr-powered">
        Powered by <Mark size={14} />
        <b>{brand}</b>
      </p>
      {n > 1 ? (
        <div className="kr-scenes" role="group" aria-label="Scenarios">
          {scenarios.map((sc, k) => (
            <button key={sc.label + k} className="kr-scene" aria-pressed={k === i} onClick={() => setI(k)}>
              {sc.label}
              <i aria-hidden="true" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

function Hero({
  announcement,
  title,
  subtitle,
  primary,
  onPrimary,
  image,
  tones,
  height,
  scenarios,
  brand,
  reduced,
  liveCalls,
  onNav,
}: {
  announcement: KrLink | null
  title: string
  subtitle: string
  primary: KrLink
  onPrimary: () => void
  image?: string
  tones: string[]
  height: string
  scenarios: KrScenario[]
  brand: string
  reduced: boolean
  liveCalls: number | null
  onNav: (href: string | undefined, e?: React.MouseEvent) => void
}) {
  const lines = splitTitle(title)
  return (
    <section className="kr-hero" data-sec="top">
      <div className="kr-hero-copy">
        {announcement ? (
          <a className="kr-badge" data-intro="" href={announcement.href || "#"} onClick={(e) => onNav(announcement.href, e)}>
            <span className="kr-badge-dot" aria-hidden="true" />
            <span>{announcement.label}</span>
            <Icon name="chev" size={12} stroke={2} />
          </a>
        ) : null}
        <h1 className="kr-title" aria-label={lines.join(" ")}>
          {lines.map((l, k) => (
            <span key={k} className="kr-line" aria-hidden="true">
              <span className="kr-line-in" data-line="">
                {l}
              </span>
            </span>
          ))}
        </h1>
        <p className="kr-sub" data-intro="">
          {subtitle}
        </p>
        <div className="kr-hero-cta" data-intro="">
          <Pill
            label={primary.label}
            href={primary.href}
            reduced={reduced}
            onClick={(e) => {
              if (!primary.href) {
                e.preventDefault()
                onPrimary()
              } else onNav(primary.href, e)
            }}
          />
        </div>
      </div>
      <div className="kr-hero-stage" data-hero-stage="">
        <Vista className="kr-hero-vista" src={image} tones={tones} eager style={{ height: "clamp(460px, calc(" + height + " * 0.66), 860px)" }}>
          <HeroChat scenarios={scenarios} brand={brand} reduced={reduced} liveCalls={liveCalls} onNav={onNav} />
        </Vista>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ logos */

function Wordmark({ logo }: { logo: KrLogo }) {
  const c = logo.color || "currentColor"
  if (logo.src) return <img className="kr-logo-img" src={logo.src} alt={logo.name} loading="lazy" />
  switch (logo.style) {
    case "script":
      return (
        <span className="kr-wm kr-wm-script" style={{ color: c }}>
          {logo.name}
          <svg className="kr-svg" width="74" height="10" viewBox="0 0 74 10" aria-hidden="true">
            <path d="M2 7c18-5 44-7 70-3" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </span>
      )
    case "badge":
      return (
        <span className="kr-wm kr-wm-badge" style={{ color: c }}>
          <i style={{ background: c }}>
            <svg className="kr-svg" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M3 11 11 3M7 11l4-4" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </i>
          {logo.name.toUpperCase()}
        </span>
      )
    case "heavy":
      return (
        <span className="kr-wm kr-wm-heavy" style={{ color: logo.color }}>
          {logo.name}
        </span>
      )
    case "round":
      return (
        <span className="kr-wm kr-wm-round" style={{ color: c }}>
          {logo.name}
        </span>
      )
    case "mono":
      return (
        <span className="kr-wm kr-wm-mono" style={{ color: c }}>
          <svg className="kr-svg" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M10 1 19 10 10 19 1 10z" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M10 6v8M6 10h8" stroke="currentColor" strokeWidth="2" />
          </svg>
          {logo.name.toUpperCase()}
        </span>
      )
    default:
      return (
        <span className="kr-wm kr-wm-serif" style={{ color: c }}>
          {logo.name}
        </span>
      )
  }
}

function Logos({ logos, label }: { logos: KrLogo[]; label: string }) {
  return (
    <section className="kr-logos" data-sec="bangladesh" aria-label="Divisions of Bangladesh">
      {label ? (
        <p className="kr-logos-label" data-reveal="">
          {label}
        </p>
      ) : null}
      <div className="kr-marquee" data-reveal="">
        <ul className="kr-track">
          {logos.concat(logos).map((l, k) => (
            <li key={k} className="kr-logo" aria-hidden={k >= logos.length ? true : undefined} title={l.name}>
              <Wordmark logo={l} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ agent canvas */

function Canvas({ data, image, tones, reduced }: { data: KrCanvas; image?: string; tones: string[]; reduced: boolean }) {
  const steps = data.steps
  const n = steps.length
  const uid = "kr" + React.useId().replace(/[^a-zA-Z0-9]/g, "")
  const [active, setActive] = React.useState(0)
  const [pinned, setPinned] = React.useState(false)
  const sec = React.useRef(null as HTMLElement | null)
  const pin = React.useRef(null as HTMLDivElement | null)
  const bodyRef = React.useRef(null as HTMLDivElement | null)
  const trig = React.useRef(null as ScrollTrigger | null)
  const prevH = React.useRef(0)

  // the app's own state, shared by every panel
  const [mode, setMode] = React.useState(1)
  const [files, setFiles] = React.useState([] as KrFile[])
  const [over, setOver] = React.useState(false)
  const [policies, setPolicies] = React.useState(() => data.policies.map((p) => ({ ...p, on: p.on !== false })))
  const [sensitivity, setSensitivity] = React.useState(45)
  const [personas, setPersonas] = React.useState(() => data.personas.slice(0, 2))
  const [sim, setSim] = React.useState({ state: "idle", done: 0, runs: 0, result: null as KrSimResult | null })
  const [channels, setChannels] = React.useState(() => data.channels.map((c) => ({ ...c, on: c.on !== false })))
  const [live, setLive] = React.useState(0)
  const fileId = React.useRef(1)

  useIso(() => {
    const s = sec.current
    const p = pin.current
    if (!s || !p) return
    const mm = gsap.matchMedia()
    mm.add("(min-width: 1024px)", () => {
      setPinned(true)
      const st = ScrollTrigger.create({
        trigger: s,
        start: "top top",
        end: () => "+=" + Math.round(window.innerHeight * n * 0.75),
        pin: p,
        anticipatePin: 1,
        onUpdate: (self) => {
          const k = stepAt(self.progress, n)
          setActive((a) => (a === k ? a : k))
          s.style.setProperty("--kr-sp", String(stepLocal(self.progress, n, k)))
        },
      })
      trig.current = st
      return () => {
        trig.current = null
        setPinned(false)
        s.style.removeProperty("--kr-sp")
      }
    })
    return () => mm.revert()
  }, [n])

  // the card morphs between panels: height tweens, content re-enters
  useIso(() => {
    const b = bodyRef.current
    if (!b) return
    const h = b.offsetHeight
    const from = prevH.current
    prevH.current = h
    if (reduced || !from) return
    const ctx = gsap.context(() => {
      if (Math.abs(from - h) > 1) gsap.fromTo(b, { height: from }, { height: h, duration: 0.7, ease: "expo.inOut", clearProps: "height" })
      gsap.fromTo(b.querySelectorAll("[data-st]"), { autoAlpha: 0, y: 14, filter: "blur(6px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.6, stagger: 0.045, delay: 0.1, ease: "power3.out", clearProps: "filter,transform,opacity,visibility" })
    }, b)
    return () => ctx.revert()
  }, [active])

  // indexing progress for uploaded files
  const indexing = files.some((f) => f.progress < 1)
  React.useEffect(() => {
    if (!indexing) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      setFiles((fs) => fs.map((f) => (f.progress >= 1 ? f : { ...f, progress: Math.min(1, f.progress + dt / (0.8 + Math.min(2.4, f.size / 300000))) })))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [indexing])

  // the simulation streams its calls in
  React.useEffect(() => {
    if (sim.state !== "running" || !sim.result) return
    const total = sim.result.calls.length
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      let fin = false
      setSim((s) => {
        const done = Math.min(total, s.done + dt * total * 0.45)
        fin = done >= total
        return { ...s, done, state: fin ? "done" : "running" }
      })
      if (!fin) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [sim.state, sim.runs, sim.result])

  // go-live sequence
  React.useEffect(() => {
    if (live < 1 || live > 4) return
    const id = window.setTimeout(() => setLive((l) => l + 1), reduced ? 0 : 700)
    return () => window.clearTimeout(id)
  }, [live, reduced])

  const choose = (k: number) => {
    const t = trig.current
    if (t) {
      const y = t.start + (t.end - t.start) * ((k + 0.12) / n)
      window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" })
      return
    }
    setActive(k)
  }

  const addFiles = (list: { name: string; size: number }[]) => {
    if (!list.length) return
    setFiles((fs) => fs.concat(list.map((f) => ({ id: fileId.current++, name: f.name, size: f.size, progress: reduced ? 1 : 0 }))).slice(-3))
  }

  const run = () => {
    const result = simulateCalls(500, {
      seed: 7 + sim.runs * 101,
      personas,
      intents: data.intents,
      policies: policies.filter((p) => p.on).length,
      sensitivity,
    })
    setSim((s) => ({ state: reduced ? "done" : "running", done: reduced ? result.calls.length : 0, runs: s.runs + 1, result }))
  }

  const tabs = [
    { label: "Companies", icon: "globe" as KrIconName },
    { label: "People", icon: "user" as KrIconName },
    { label: "Lists", icon: "multi" as KrIconName },
  ]
  const step = steps[active] || steps[0]
  const panel = step ? step.panel : "create"
  const heads = { create: "New campaign", policies: "Sequence rules", simulate: "Dry run", deploy: "Launch" }
  const t = sim.result ? tally(sim.result.calls, sim.done) : { done: 0, resolved: 0, handoff: 0, flagged: 0 }
  const feed = sim.result ? sim.result.calls.slice(Math.max(0, t.done - 4), t.done).reverse() : []
  const anyOn = channels.some((c) => c.on && c.icon === "mail")
  const checks = ["Connecting Gmail", "Verifying " + Math.max(1, files.length) + " prospect list" + (files.length === 1 ? "" : "s"), "Scheduling sends in business hours", "Watching for replies"]
  const lines = splitTitle(data.heading || "")

  let content: React.ReactNode = null
  if (panel === "create")
    content = (
      <>
        <div className="kr-seg" role="tablist" aria-label="Search type" style={{ "--kr-i": mode } as React.CSSProperties} data-st="">
          {tabs.map((tb, k) => (
            <button
              key={tb.label}
              role="tab"
              aria-selected={k === mode}
              tabIndex={k === mode ? 0 : -1}
              onClick={() => setMode(k)}
              onKeyDown={(e) => {
                const j = nextIndex(mode, e.key, tabs.length)
                if (j !== mode) {
                  e.preventDefault()
                  setMode(j)
                  const sib = (e.currentTarget.parentElement as HTMLElement).children[j] as HTMLElement
                  sib.focus()
                }
              }}
            >
              <Icon name={tb.icon} size={13} />
              {tb.label}
            </button>
          ))}
        </div>
        <div className="kr-lbl" data-st="">
          <b>Import a prospect list</b>
          <span>Drop a CSV or spreadsheet. Keiro matches and enriches every row</span>
        </div>
        <label
          className={"kr-drop" + (over ? " is-over" : "")}
          data-st=""
          onDragOver={(e) => {
            e.preventDefault()
            setOver(true)
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault()
            setOver(false)
            addFiles(Array.from(e.dataTransfer.files))
          }}
        >
          <input
            type="file"
            multiple
            className="kr-sr"
            onChange={(e) => {
              addFiles(Array.from(e.target.files || []))
              e.target.value = ""
            }}
          />
          <span className="kr-drop-icons" aria-hidden="true">
            <span>
              <Icon name="folder" size={13} />
            </span>
            <em />
            <span>
              <Icon name="doc" size={13} />
            </span>
            <span>
              <Icon name="user" size={13} />
            </span>
            <span>
              <Icon name="mail" size={13} />
            </span>
          </span>
          <span>
            Drag files here or <u>click to browse</u>
          </span>
        </label>
        {files.length ? (
          <ul className="kr-files" aria-live="polite">
            {files.map((f) => (
              <li key={f.id} className="kr-file">
                <span aria-hidden="true">
                  <Icon name={fileKind(f.name) as KrIconName} size={13} />
                </span>
                <span className="kr-file-name">
                  <b>{f.name}</b>
                  <span>{f.progress < 1 ? "Matching… " + Math.round(f.progress * 100) + "%" : chunksFor(f.size) + " companies matched · " + formatBytes(f.size)}</span>
                  {f.progress < 1 ? (
                    <span className="kr-file-bar">
                      <i style={{ transform: "scaleX(" + f.progress + ")" }} />
                    </span>
                  ) : null}
                </span>
                <button className="kr-x" aria-label={"Remove " + f.name} onClick={() => setFiles((fs) => fs.filter((x) => x.id !== f.id))}>
                  <Icon name="x" size={13} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <button className="kr-sample" data-st="" onClick={() => addFiles(data.samples)}>
            Use sample files
          </button>
        )}
      </>
    )
  else if (panel === "policies")
    content = (
      <>
        {policies.map((p) => (
          <div key={p.id} className="kr-row" data-st="">
            <div>
              <b>{p.title}</b>
              <span>{p.text}</span>
            </div>
            <button className="kr-switch" role="switch" aria-checked={p.on} aria-label={p.title} onClick={() => setPolicies((ps) => ps.map((x) => (x.id === p.id ? { ...x, on: !x.on } : x)))} />
          </div>
        ))}
        <div className="kr-range" data-st="">
          <div className="kr-range-top">
            <b>Follow-up pace</b>
            <span>{sensitivityLabel(sensitivity)}</span>
          </div>
          <input type="range" min={0} max={100} value={sensitivity} aria-label="Follow-up pace" onChange={(e) => setSensitivity(Number(e.target.value))} />
        </div>
        <p className="kr-rule" data-st="">
          {policies.filter((p) => p.on).length} of {policies.length} rules active. <em>When a prospect replies “not now”</em>, pause and remind you in 30 days.
        </p>
      </>
    )
  else if (panel === "simulate")
    content = (
      <>
        <div className="kr-lbl" data-st="" style={{ marginTop: 0 }}>
          <b>Segments</b>
          <span>Mix the industries in this campaign</span>
        </div>
        <div className="kr-chips" data-st="">
          {data.personas.map((p) => (
            <button key={p} className="kr-chip" aria-pressed={personas.includes(p)} onClick={() => setPersonas((ps) => (ps.includes(p) ? ps.filter((x) => x !== p) : ps.concat(p)))}>
              {p}
            </button>
          ))}
        </div>
        <button className="kr-run" data-st="" onClick={run} disabled={sim.state === "running"}>
          <Icon name="bolt" size={14} />
          {sim.state === "running" ? "Previewing…" : sim.state === "done" ? "Run again" : "Preview 500 sends"}
        </button>
        <div data-st="">
          <div className="kr-sim-top">
            <span>Sends previewed</span>
            <b>
              {t.done}
              <span style={{ fontSize: 12, color: "var(--kr-card-mute)" }}> / 500</span>
            </b>
          </div>
          <div className="kr-sim-bar">
            <i style={{ transform: "scaleX(" + t.done / 500 + ")" }} />
          </div>
          <div className="kr-tiles">
            <div className="kr-tile">
              <b>{t.done ? ((t.resolved / t.done) * 100).toFixed(1) + "%" : "–"}</b>
              <span>Ready</span>
            </div>
            <div className="kr-tile">
              <b>{t.handoff}</b>
              <span>Needs review</span>
            </div>
            <div className="kr-tile">
              <b>{t.flagged}</b>
              <span>Risky email</span>
            </div>
          </div>
        </div>
        <ul className="kr-feed" data-st="" aria-live="off">
          {feed.map((c) => (
            <li key={c.id}>
              <code>#{String(c.id).padStart(3, "0")}</code>
              <span>
                {c.persona} · {c.intent}
              </span>
              <em className="kr-tag" data-o={c.outcome}>
                {c.outcome === "resolved" ? "ready" : c.outcome === "handoff" ? "review" : "risky"}
              </em>
              <code>{(c.ms / 1000).toFixed(1)}s</code>
            </li>
          ))}
        </ul>
      </>
    )
  else
    content = (
      <>
        {channels.map((c) => (
          <div key={c.id} className="kr-row" data-st="">
            <div className="kr-row-ico">
              <i aria-hidden="true">
                <Icon name={(c.icon || "globe") as KrIconName} size={14} />
              </i>
              <div>
                <b>{c.label}</b>
                <span>{c.detail}</span>
              </div>
            </div>
            <button className="kr-switch" role="switch" aria-checked={c.on} aria-label={c.label} disabled={live > 0 && live < 5} onClick={() => setChannels((cs) => cs.map((x) => (x.id === c.id ? { ...x, on: !x.on } : x)))} />
          </div>
        ))}
        {live === 0 ? (
          <button className="kr-run" data-st="" disabled={!anyOn} onClick={() => setLive(1)}>
            <Icon name="bolt" size={14} />
            {anyOn ? "Launch campaign" : "Turn on Gmail first"}
          </button>
        ) : (
          <ul className="kr-checks" aria-live="polite" data-st="">
            {checks.map((c, k) => (
              <li key={c} className={live > k + 1 ? "is-done" : live === k + 1 ? "is-busy" : ""}>
                <i aria-hidden="true">{live > k + 1 ? <Icon name="check" size={11} stroke={2.6} /> : null}</i>
                {c}
              </li>
            ))}
          </ul>
        )}
        {live >= 5 ? (
          <div className="kr-golive" role="status">
            <b>Live · first sends go out at 9:00</b>
            <button onClick={() => setLive(0)}>Pause</button>
          </div>
        ) : null}
      </>
    )

  return (
    <>
      {data.heading ? (
        <section className="kr-way">
          {data.kicker ? (
            <p className="kr-kicker" data-reveal="">
              {data.kicker}
            </p>
          ) : null}
          <h2 className="kr-h2" data-scrub="">
            {lines.map((l, k) => (
              <span key={k}>
                {splitWords(l).map((w, j) => (
                  <React.Fragment key={j}>
                    <span data-word="">{w}</span>{" "}
                  </React.Fragment>
                ))}
              </span>
            ))}
          </h2>
        </section>
      ) : null}
      <section ref={sec} className={"kr-canvas" + (pinned ? " is-pinned" : "")} data-sec="product">
        <div ref={pin} className="kr-canvas-pin">
          <div className="kr-canvas-copy">
            <div className="kr-canvas-name" data-reveal="">
              <span className="kr-orb" aria-hidden="true" />
              <h3>{data.title}</h3>
            </div>
            <p className="kr-canvas-text" data-reveal="">
              {data.text}
            </p>
            <ol className="kr-steps" data-reveal="">
              {steps.map((st, k) => (
                <li key={st.title} className={k === active ? "is-on" : ""}>
                  <span className="kr-step-bar" aria-hidden="true">
                    <i />
                  </span>
                  <button className="kr-step-btn" aria-expanded={k === active} aria-controls={uid + "-app"} onClick={() => choose(k)}>
                    <span className="kr-step-num">{String(k + 1).padStart(2, "0")}</span>
                    {st.title}
                  </button>
                  <div className="kr-step-body">
                    <div>
                      <p>{st.text}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <Vista className="kr-canvas-vista" src={image} tones={tones}>
            <div className="kr-app" id={uid + "-app"} role="region" aria-label={data.title + ": " + heads[panel]}>
              <div className="kr-app-head">
                <span className="kr-orb is-sm" aria-hidden="true" />
                <span className="kr-app-title" key={panel}>
                  {heads[panel]}
                </span>
                <span className="kr-app-step">
                  {active + 1}/{n}
                </span>
              </div>
              <div className="kr-app-body" ref={bodyRef}>
                {content}
              </div>
            </div>
          </Vista>
        </div>
      </section>
    </>
  )
}

/* ------------------------------------------------------------------ the call */

function Call({ kicker, title, text, data, image, tones, reduced, brand }: { kicker?: string; title: string; text?: string; data: KrCall; image?: string; tones: string[]; reduced: boolean; brand: string }) {
  const { marks, total } = React.useMemo(() => callTimeline(data.lines), [data])
  const [t, setT] = React.useState(0)
  const [choice, setChoice] = React.useState(null as boolean | null)
  const box = React.useRef(null as HTMLDivElement | null)
  const wave = React.useRef(null as HTMLDivElement | null)
  const track = React.useRef(null as HTMLDivElement | null)
  const tRef = React.useRef(0)
  const visible = useVisible(box, 0.35)
  const idx = lineAt(marks, t)
  const playing = (choice ?? !reduced) && visible
  const BARS = 54

  const draw = React.useCallback(
    (tt: number) => {
      const w = wave.current
      if (!w) return
      const i = lineAt(marks, tt)
      const talking = i >= 0 && tt < marks[i].end
      w.dataset.who = talking ? data.lines[i].who : ""
      const bars = w.children
      for (let k = 0; k < bars.length; k++) {
        const env = Math.sin((k / (bars.length - 1)) * Math.PI) * 0.7 + 0.3
        const a = talking ? Math.abs(Math.sin(k * 0.73 + tt * 9.1) * Math.sin(k * 0.21 + tt * 4.7)) * env * 0.92 + 0.08 : 0.06 + 0.03 * Math.sin(k + tt * 2)
        ;(bars[k] as HTMLElement).style.transform = "scaleY(" + a.toFixed(3) + ")"
      }
    },
    [marks, data],
  )

  React.useEffect(() => {
    if (!playing) return
    let raf = 0
    let last = performance.now()
    let shown = tRef.current
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      let nt = tRef.current + dt
      if (nt >= total) {
        nt = total
        tRef.current = nt
        setT(nt)
        draw(nt)
        setChoice(false)
        return
      }
      tRef.current = nt
      if (!reduced) draw(nt)
      if (Math.floor(nt * 12) !== Math.floor(shown * 12)) {
        shown = nt
        setT(nt)
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [playing, marks, total, draw, reduced])

  // keep the active line near the top of the transcript
  useIso(() => {
    const tr = track.current
    if (!tr) return
    const el = tr.children[Math.max(0, idx)] as HTMLElement | undefined
    const y = el ? Math.max(0, el.offsetTop - 26) : 0
    if (reduced) gsap.set(tr, { y: -y })
    else gsap.to(tr, { y: -y, duration: 0.7, ease: "expo.out" })
  }, [idx, reduced])

  React.useEffect(() => draw(tRef.current), [draw])

  const seek = (v: number) => {
    tRef.current = v
    setT(v)
    draw(v)
  }
  const toggle = () => {
    if (!playing && tRef.current >= total - 0.01) seek(0)
    setChoice(!playing)
  }
  const mem = (data.memory || []).concat(data.lines.slice(0, idx + 1).filter((l) => l.memory).map((l) => l.memory as string))
  const known = (data.memory || []).length
  const mood = moodAt(data.lines, marks, t)
  const spark = sentimentPath(data.lines, marks, total, t, 238, 64)
  const ended = t >= total - 0.01
  const titleLines = splitTitle(title)

  return (
    <section className="kr-call" data-sec="demo">
      <div className="kr-sec-head">
        {kicker ? (
          <p className="kr-kicker" data-reveal="">
            {kicker}
          </p>
        ) : null}
        <h2 className="kr-h2" data-reveal="">
          {titleLines.map((l, k) => (
            <span key={k}>{l}</span>
          ))}
        </h2>
        {text ? (
          <p className="kr-sec-text" data-reveal="">
            {text}
          </p>
        ) : null}
      </div>
      <Vista className="kr-call-vista" src={image} tones={tones}>
        <div className="kr-call-in" ref={box}>
          <div className="kr-player" role="group" aria-label={"Email thread with " + data.caller}>
            <div className="kr-player-head">
              <Avatar name={data.caller} />
              <div className="kr-player-who">
                <b>{data.caller}</b>
                <span>
                  {data.topic} · via {brand}
                </span>
              </div>
              <span className={"kr-clock" + (playing ? " is-live" : "")}>{formatClock(t)}</span>
            </div>
            <div className="kr-wave" ref={wave} aria-hidden="true">
              {Array.from({ length: BARS }, (_, k) => (
                <i key={k} />
              ))}
            </div>
            <div className="kr-tx" aria-live="polite">
              <div className="kr-tx-track" ref={track}>
                {data.lines.map((l, k) => {
                  const local = k === idx ? (t - marks[k].start) / (marks[k].end - marks[k].start) : k < idx ? 1 : 0
                  const lit = litWords(l.text, local)
                  return (
                    <div key={k} className={"kr-tx-line" + (k < idx ? " is-past" : k > idx ? " is-next" : "")} data-who={l.who}>
                      <small>{l.who === "agent" ? data.sender : data.caller.split(" ")[0]}</small>
                      <p>
                        {splitWords(l.text).map((w, j) => (
                          <React.Fragment key={j}>
                            <span className={j < lit ? "is-lit" : ""}>{w}</span>{" "}
                          </React.Fragment>
                        ))}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="kr-controls">
              <button className="kr-play" aria-label={playing ? "Pause thread" : ended ? "Replay thread" : "Play thread"} onClick={toggle}>
                <Icon name={playing ? "pause" : ended ? "restart" : "play"} size={15} stroke={ended && !playing ? 2.2 : 1.7} />
              </button>
              <input className="kr-scrub" type="range" min={0} max={Math.round(total * 10)} value={Math.round(t * 10)} aria-label="Seek" onChange={(e) => seek(Number(e.target.value) / 10)} />
              <span className="kr-time">
                {formatClock(t)} / {formatClock(total)}
              </span>
            </div>
            {ended && data.outcome ? (
              <p className="kr-outcome" role="status">
                <Icon name="check" size={14} stroke={2.2} />
                {data.outcome}
              </p>
            ) : null}
          </div>
          <aside className="kr-mem" aria-label={"What " + brand + " knows"}>
            <h4>Context</h4>
            <ul className="kr-mem-list">
              {mem.map((m, k) => (
                <li key={m} className={k >= known ? "is-new" : ""}>
                  <Icon name={k >= known ? "memory" : "user"} size={13} />
                  {m}
                </li>
              ))}
            </ul>
            <h4>Intent</h4>
            <div className="kr-mood">
              <b>{moodLabel(mood)}</b>
              <span>{(mood > 0 ? "+" : "") + mood.toFixed(2)}</span>
            </div>
            <svg className="kr-spark" width="238" height="64" viewBox="0 0 238 64" aria-hidden="true">
              <line x1="0" y1="32" x2="238" y2="32" stroke="currentColor" strokeOpacity="0.15" strokeDasharray="2 4" />
              <path d={spark.d} fill="none" stroke="var(--kr-agent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={spark.x} cy={spark.y} r="4" fill="var(--kr-card)" stroke="var(--kr-agent)" strokeWidth="2" />
            </svg>
          </aside>
        </div>
      </Vista>
    </section>
  )
}

/* ------------------------------------------------------------------ stats */

function Stats({ kicker, title, items, reduced }: { kicker?: string; title?: string; items: KrStat[]; reduced: boolean }) {
  const box = React.useRef(null as HTMLDivElement | null)
  const fmt = (s: KrStat, v: number) => (s.clock ? formatClock(v) : (s.prefix || "") + formatStat(v, s.decimals || 0) + (s.suffix || ""))
  useIso(() => {
    const b = box.current
    if (!b || reduced) return
    const nums = Array.from(b.querySelectorAll("[data-num]")) as HTMLElement[]
    const ctx = gsap.context(() => {
      nums.forEach((el, k) => {
        const s = items[k]
        if (!s) return
        const o = { v: s.from != null ? s.from : 0 }
        el.textContent = fmt(s, o.v)
        gsap.to(o, {
          v: s.value,
          duration: s.clock ? 2.6 : 2.2,
          ease: s.clock ? "power2.inOut" : "power3.out",
          delay: k * 0.12,
          onUpdate: () => {
            el.textContent = fmt(s, o.v)
          },
          scrollTrigger: { trigger: b, start: "top 80%", once: true },
        })
      })
    }, b)
    return () => ctx.revert()
  }, [JSON.stringify(items), reduced])
  return (
    <section className="kr-stats" aria-label={kicker || "Numbers"}>
      <div className="kr-stats-head">
        <div>
          {kicker ? (
            <p className="kr-kicker" data-reveal="">
              {kicker}
            </p>
          ) : null}
          {title ? (
            <h2 className="kr-h2" data-reveal="">
              {title}
            </h2>
          ) : null}
        </div>
      </div>
      <div className="kr-stat-grid" ref={box}>
        {items.map((s, k) => (
          <div key={k} className="kr-stat" data-reveal="">
            <small>{s.note || ""}</small>
            <b data-num="">{fmt(s, s.value)}</b>
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ quotes */

function Quotes({ kicker, items }: { kicker?: string; items: KrQuote[] }) {
  const [i, setI] = React.useState(0)
  const q = items[i] || items[0]
  if (!q) return null
  return (
    <section className="kr-quotes" aria-label="Testimonials">
      <figure>
        {kicker ? (
          <p className="kr-kicker" data-reveal="">
            {kicker}
          </p>
        ) : null}
        <blockquote className="kr-quote" key={i} data-reveal="">
          {splitWords(q.quote).map((w, k) => (
            <React.Fragment key={k}>
              <span style={{ animationDelay: k * 22 + "ms" }}>{w}</span>{" "}
            </React.Fragment>
          ))}
        </blockquote>
        <figcaption className="kr-cite" key={"c" + i}>
          <b>{q.name}</b> · {q.role}, {q.company}
        </figcaption>
      </figure>
      <div className="kr-people" data-reveal="">
        {items.map((p, k) => (
          <button key={p.name} className="kr-person" aria-current={k === i} onClick={() => setI(k)}>
            <Avatar name={p.name} src={p.avatar} />
            <span>
              <b>{p.name}</b>
              <span>{p.company}</span>
            </span>
            <i aria-hidden="true" onAnimationEnd={() => setI((x) => (x + 1) % items.length)} />
          </button>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ cta */

function Cta({ data, image, tones, onSubscribe, onTalk, reduced }: { data: NonNullable<KeiroLandingProps["cta"]>; image?: string; tones: string[]; onSubscribe?: (email: string) => unknown; onTalk: () => void; reduced: boolean }) {
  const [email, setEmail] = React.useState("")
  const [state, setState] = React.useState("idle")
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isEmail(email)) {
      setState("error")
      return
    }
    setState("busy")
    try {
      if (onSubscribe) await onSubscribe(email.trim())
      setState("sent")
    } catch {
      setState("failed")
    }
  }
  const lines = splitTitle(data.title)
  return (
    <section className="kr-cta" data-sec="talk">
      <Vista className="kr-cta-vista" src={image} tones={tones}>
        <div className="kr-cta-in">
          {data.kicker ? (
            <p className="kr-kicker" data-reveal="">
              {data.kicker}
            </p>
          ) : null}
          <h2 className="kr-h2" data-reveal="">
            {lines.map((l, k) => (
              <span key={k}>{l}</span>
            ))}
          </h2>
          {data.text ? (
            <p className="kr-sec-text" data-reveal="">
              {data.text}
            </p>
          ) : null}
          {state === "sent" ? (
            <div className="kr-sent" role="status">
              <Icon name="check" size={16} stroke={2.2} />
              We’ll be in touch at {email.trim()} within one business day.
            </div>
          ) : (
            <>
              <form className={"kr-form" + (state === "error" ? " is-error" : "")} onSubmit={submit} noValidate data-reveal="">
                <label className="kr-sr" htmlFor="kr-cta-email">
                  Work email
                </label>
                <input
                  id="kr-cta-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={email}
                  aria-invalid={state === "error"}
                  aria-describedby="kr-cta-msg"
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (state === "error" || state === "failed") setState("idle")
                  }}
                />
                <Pill label={state === "busy" ? "Sending…" : data.action || "Get started"} type="submit" tone="light" disabled={state === "busy"} reduced={reduced} />
              </form>
              <p className="kr-form-msg" id="kr-cta-msg" aria-live="polite">
                {state === "error" ? "That doesn't look like a work email." : state === "failed" ? "Something went wrong. Try again in a moment." : (
                  <>
                    Rather pick a time?{" "}
                    <button style={{ textDecoration: "underline", textUnderlineOffset: 3 }} onClick={onTalk} type="button">
                      Book a demo
                    </button>
                  </>
                )}
              </p>
            </>
          )}
          {data.assurances && data.assurances.length ? (
            <ul className="kr-assure">
              {data.assurances.map((a) => (
                <li key={a}>
                  <Icon name="shield" size={12} />
                  {a}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </Vista>
    </section>
  )
}

/* ------------------------------------------------------------------ footer */

function Footer({ brand, data, onNav }: { brand: string; data: NonNullable<KeiroLandingProps["footer"]>; onNav: (href: string | undefined, e?: React.MouseEvent) => void }) {
  return (
    <footer className="kr-foot" data-sec="company">
      <div className="kr-foot-top">
        <div className="kr-foot-brand">
          <span className="kr-brand">
            <Mark />
            <span>{brand}</span>
          </span>
          {data.tagline ? <p>{data.tagline}</p> : null}
          <span className="kr-status">Dhaka, Bangladesh</span>
        </div>
        {(data.columns || []).map((c) => (
          <div key={c.title} className="kr-foot-col">
            <h4>{c.title}</h4>
            <ul>
              {c.links.map((l) => (
                <li key={l.label}>
                  <a href={l.href || "#"} onClick={(e) => onNav(l.href, e)}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="kr-foot-word" aria-hidden="true">
        <span data-foot-word="">{brand}</span>
      </div>
      <div className="kr-foot-bottom">
        <span>
          © {new Date().getFullYear()} Keiro
          {data.note ? " · " + data.note : ""}
        </span>
        <nav aria-label="Legal">
          <a href="#">Privacy</a>
          <a href="#">Terms</a>
          <a href="#">Security</a>
        </nav>
      </div>
    </footer>
  )
}

/* ------------------------------------------------------------------ dialog */

function TalkDialog({ volumes, onClose, onTalk }: { volumes: string[]; onClose: () => void; onTalk?: (d: KrTalkRequest) => unknown }) {
  const [f, setF] = React.useState({ name: "", email: "", company: "", volume: volumes[1] || volumes[0] || "", message: "" })
  const [tried, setTried] = React.useState(false)
  const [state, setState] = React.useState("idle")
  const box = React.useRef(null as HTMLDivElement | null)
  const opener = React.useRef(null as HTMLElement | null)

  React.useEffect(() => {
    opener.current = document.activeElement as HTMLElement | null
    const first = box.current && (box.current.querySelector("input") as HTMLInputElement | null)
    if (first) first.focus()
    return () => {
      if (opener.current && opener.current.focus) opener.current.focus()
    }
  }, [])

  const key = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation()
      onClose()
    }
    if (e.key === "Tab" && box.current) {
      const els = Array.from(box.current.querySelectorAll("button,input,textarea,a[href]")).filter((x) => !(x as HTMLButtonElement).disabled) as HTMLElement[]
      if (!els.length) return
      const a = els[0]
      const z = els[els.length - 1]
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault()
        z.focus()
      } else if (!e.shiftKey && document.activeElement === z) {
        e.preventDefault()
        a.focus()
      }
    }
  }
  const bad = { name: !f.name.trim(), email: !isEmail(f.email), company: !f.company.trim() }
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (bad.name || bad.email || bad.company) return
    setState("busy")
    try {
      if (onTalk) await onTalk({ ...f, email: f.email.trim() })
      setState("sent")
    } catch {
      setState("failed")
    }
  }
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((x) => ({ ...x, [k]: e.target.value }))

  return (
    <div className="kr-dialog" onMouseDown={(e) => e.target === e.currentTarget && onClose()} onKeyDown={key}>
      <div className="kr-dialog-box" ref={box} role="dialog" aria-modal="true" aria-labelledby="kr-dlg-t">
        <button className="kr-dialog-close" aria-label="Close" onClick={onClose}>
          <Icon name="x" size={16} />
        </button>
        {state === "sent" ? (
          <div className="kr-done" role="status">
            <i>
              <Icon name="check" size={22} stroke={2.4} />
            </i>
            <h2 id="kr-dlg-t">Talk soon, {f.name.trim().split(" ")[0]}.</h2>
            <p>
              We’ll reach {f.email.trim()} within one business day to walk you through Keiro on the companies you actually sell to.
            </p>
            <div style={{ marginTop: 20 }}>
              <Pill label="Done" onClick={onClose} />
            </div>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <h2 id="kr-dlg-t">Book a demo</h2>
            <p style={{ marginTop: 8, fontSize: 13.5, color: "var(--kr-card-mute)", lineHeight: 1.6 }}>Tell us about your market and your team. We’ll show you Keiro on the industries and divisions you sell into.</p>
            <div className="kr-fields">
              <label className={"kr-field" + (tried && bad.name ? " is-bad" : "")}>
                Name
                <input value={f.name} onChange={set("name")} autoComplete="name" aria-invalid={tried && bad.name} />
              </label>
              <label className={"kr-field" + (tried && bad.company ? " is-bad" : "")}>
                Company
                <input value={f.company} onChange={set("company")} autoComplete="organization" aria-invalid={tried && bad.company} />
              </label>
              <label className={"kr-field is-wide" + (tried && bad.email ? " is-bad" : "")}>
                Work email
                <input type="email" value={f.email} onChange={set("email")} autoComplete="email" aria-invalid={tried && bad.email} />
                {tried && bad.email ? <em>Enter an address like you@company.com</em> : null}
              </label>
              <div className="kr-field is-wide">
                <span id="kr-vol-l">Sales team size</span>
                <div className="kr-vol" role="radiogroup" aria-labelledby="kr-vol-l">
                  {volumes.map((v) => (
                    <button key={v} type="button" role="radio" aria-checked={f.volume === v} onClick={() => setF((x) => ({ ...x, volume: v }))}>
                      {v}
                    </button>
                  ))}
                </div>
              </div>
              <label className="kr-field is-wide">
                Anything we should know?
                <textarea value={f.message} onChange={set("message")} placeholder="Industries, divisions, the CRM you use today…" />
              </label>
            </div>
            <div className="kr-dialog-foot">
              <small>{state === "failed" ? "That didn't send. Try again." : "A person replies, not a sequence."}</small>
              <Pill label={state === "busy" ? "Sending…" : "Send"} type="submit" disabled={state === "busy"} />
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ page */

export default function KeiroLanding({
  brand = "keiro",
  nav = DEFAULT_NAV,
  login = { label: "Log in", href: "/dashboard" },
  action = { label: "Start prospecting", href: "/dashboard" },
  announcement = { label: "経路 · Find. Connect. Grow.", href: "#product" },
  title = "Find the businesses that matter.\nReach the people who decide.",
  subtitle = "Keiro maps Bangladesh's business landscape (companies, decision-makers, and the route between them) so your team spends time on conversations, not searches.",
  primaryAction = { label: "Start prospecting", href: "/dashboard" },
  scenarios = DEFAULT_SCENARIOS,
  liveCalls = 1284,
  logosLabel = "Mapping businesses across all eight divisions of Bangladesh",
  logos = DEFAULT_LOGOS as KrLogo[],
  canvas = DEFAULT_CANVAS as KrCanvas,
  call = DEFAULT_CALL as KeiroLandingProps["call"],
  stats = DEFAULT_STATS,
  quotes = DEFAULT_QUOTES,
  cta = DEFAULT_CTA,
  footer = DEFAULT_FOOTER,
  images,
  palette = "keiro",
  scheme = "dark",
  height = "100svh",
  volumes = DEFAULT_VOLUMES,
  onTalk,
  onSubscribe,
  className,
  style,
}: KeiroLandingProps) {
  const pal = resolvePalette(palette)
  const img = { ...DEFAULT_IMAGES, ...(images || {}) }
  const reduced = useReduced()
  const rootRef = React.useRef(null as HTMLDivElement | null)
  const [talk, setTalk] = React.useState(false)

  const go = React.useCallback(
    (href: string | undefined, e?: React.MouseEvent) => {
      if (!href || href.charAt(0) !== "#") return
      const root = rootRef.current
      const el = root && (root.querySelector('[data-sec="' + href.slice(1) + '"]') as HTMLElement | null)
      if (!el) return
      if (e) e.preventDefault()
      el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" })
    },
    [reduced],
  )

  useIso(() => {
    const r = rootRef.current
    if (!r) return
    const absTop = (el: HTMLElement) => {
      let y = 0
      let n: HTMLElement | null = el
      while (n) {
        y += n.offsetTop
        n = n.offsetParent as HTMLElement | null
      }
      return y
    }
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(r)
        // the intro: masked headline lines rise, the window lifts into place
        const intro = gsap.timeline({ defaults: { ease: "expo.out" } })
        intro
          .from(q(".kr-nav"), { y: -24, autoAlpha: 0, duration: 1, clearProps: "transform,opacity,visibility" })
          .from(q("[data-line]"), { yPercent: 115, rotate: 2.5, duration: 1.3, stagger: 0.1 }, 0.1)
          .from(q(".kr-hero-copy [data-intro]"), { y: 18, autoAlpha: 0, duration: 1.1, stagger: 0.08 }, 0.3)
          .from(q("[data-hero-stage]"), { y: 110, autoAlpha: 0, scale: 0.94, duration: 1.6 }, 0.35)

        // the hero window opens to full bleed as you scroll to it
        const hv = r.querySelector(".kr-hero-vista") as HTMLElement | null
        if (hv) {
          const st = { start: 0, end: () => Math.max(220, absTop(hv) - window.innerHeight * 0.08), scrub: 0.6 }
          gsap.to(hv, { "--kr-in": "0px", "--kr-r": "0px", ease: "none", scrollTrigger: st })
          gsap.fromTo(hv.querySelector("[data-vista-media]"), { scale: 1.16 }, { scale: 1, ease: "none", scrollTrigger: st })
          gsap.to(hv.querySelector("[data-chat]"), { y: -50, ease: "none", scrollTrigger: { trigger: hv, start: "top 40%", end: "bottom top", scrub: true } })
          // a little depth under the pointer
          const drift = hv.querySelector("[data-vista-drift]")
          const xTo = gsap.quickTo(drift, "x", { duration: 1.2, ease: "power3.out" })
          const yTo = gsap.quickTo(drift, "y", { duration: 1.2, ease: "power3.out" })
          const bubbles = Array.from(hv.querySelectorAll("[data-depth]")) as HTMLElement[]
          const move = (e: PointerEvent) => {
            if (e.pointerType !== "mouse") return
            const b = hv.getBoundingClientRect()
            const nx = (e.clientX - b.left) / b.width - 0.5
            const ny = (e.clientY - b.top) / b.height - 0.5
            xTo(nx * -26)
            yTo(ny * -16)
            bubbles.forEach((el) => {
              const d = Number(el.dataset.depth || 1)
              gsap.to(el, { xPercent: nx * d * 3, yPercent: ny * d * 4, duration: 1, ease: "power3.out", overwrite: "auto" })
            })
          }
          hv.addEventListener("pointermove", move)
          return () => hv.removeEventListener("pointermove", move)
        }
      })
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // every other window opens out of a smaller frame and drifts as it passes
        ;(Array.from(r.querySelectorAll(".kr-vista")) as HTMLElement[])
          .filter((v) => !v.classList.contains("kr-hero-vista"))
          .forEach((v) => {
            const pc = v.closest(".kr-canvas-pin") as HTMLElement | null
            const big = v.classList.contains("kr-cta-vista")
            gsap.fromTo(
              v,
              { clipPath: big ? "inset(12% 9% 12% 9% round 40px)" : "inset(7% 5% 7% 5% round 28px)" },
              { clipPath: "inset(0% 0% 0% 0% round 14px)", ease: "none", scrollTrigger: { trigger: v, start: "top 96%", end: big ? "top 25%" : "top 45%", scrub: 0.5, pinnedContainer: pc || undefined } },
            )
            gsap.fromTo(v.querySelector("[data-vista-media]"), { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: v, start: "top bottom", end: "bottom top", scrub: true, pinnedContainer: pc || undefined } })
          })

        // section headings brighten word by word as they scroll in
        ;(Array.from(r.querySelectorAll("[data-scrub]")) as HTMLElement[]).forEach((h) => {
          gsap.fromTo(h.querySelectorAll("[data-word]"), { opacity: 0.13 }, { opacity: 1, stagger: 0.12, ease: "none", scrollTrigger: { trigger: h, start: "top 85%", end: "top 40%", scrub: true } })
        })

        // everything else rises in once
        const items = Array.from(r.querySelectorAll("[data-reveal]")) as HTMLElement[]
        gsap.set(items, { autoAlpha: 0, y: 28 })
        ScrollTrigger.batch(items, {
          start: "top 90%",
          once: true,
          onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, overwrite: true }),
        })

        const fw = r.querySelector("[data-foot-word]")
        if (fw) gsap.fromTo(fw, { yPercent: 70 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: fw.parentElement, start: "top bottom", end: "bottom bottom", scrub: true } })
      })
    }, r)
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener("load", onLoad)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("load", onLoad)
      ctx.revert()
    }
  }, [])

  const vars = {
    "--kr-day": pal.bg,
    "--kr-night-bg": pal.night,
    "--kr-accent": pal.accent,
    "--kr-agent": pal.agent,
    ...(style || {}),
  } as React.CSSProperties

  return (
    <div ref={rootRef} className={"kr-root" + (className ? " " + className : "")} data-scheme={scheme} style={vars}>
      <style>{KR_CSS}</style>
      <Nav brand={brand} nav={nav} login={login} action={action} onAction={() => setTalk(true)} onNav={go} reduced={reduced} />
      <main>
        <Hero
          announcement={announcement}
          title={title}
          subtitle={subtitle}
          primary={primaryAction}
          onPrimary={() => setTalk(true)}
          image={img.hero}
          tones={pal.ridges}
          height={height}
          scenarios={scenarios.length ? scenarios : DEFAULT_SCENARIOS}
          brand={brand}
          reduced={reduced}
          liveCalls={liveCalls}
          onNav={go}
        />
        {logos && logos.length ? <Logos logos={logos} label={logosLabel} /> : null}
        {canvas && canvas.steps.length ? <Canvas data={canvas} image={img.canvas} tones={pal.ridges} reduced={reduced} /> : null}
        {call ? <Call kicker={call.kicker} title={call.title} text={call.text} data={call.data} image={img.call} tones={pal.ridges} reduced={reduced} brand={brand} /> : null}
        {stats && stats.items.length ? <Stats kicker={stats.kicker} title={stats.title} items={stats.items} reduced={reduced} /> : null}
        {quotes && quotes.items.length ? <Quotes kicker={quotes.kicker} items={quotes.items} /> : null}
        {cta ? <Cta data={cta} image={img.cta} tones={pal.ridges} onSubscribe={onSubscribe} onTalk={() => setTalk(true)} reduced={reduced} /> : null}
      </main>
      {footer ? <Footer brand={brand} data={footer} onNav={go} /> : null}
      {talk ? <TalkDialog volumes={volumes} onClose={() => setTalk(false)} onTalk={onTalk} /> : null}
    </div>
  )
}
