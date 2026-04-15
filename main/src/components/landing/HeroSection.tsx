"use client";

import { motion, Variants, TargetAndTransition } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Play, TrendingUp, Users, Zap } from "lucide-react";

// ─── SVG icon paths (24×24 viewBox, Lucide-style) ────────────────────────────

const ICONS: Record<string, { d: string | string[]; viewBox?: string }> = {
  ai: {
    d: [
      "M12 3l1.912 5.813a2 2 0 001.275 1.275L21 12l-5.813 1.912a2 2 0 00-1.275 1.275L12 21l-1.912-5.813a2 2 0 00-1.275-1.275L3 12l5.813-1.912a2 2 0 001.275-1.275L12 3z",
    ],
  },
  clock: {
    d: [
      "M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z",
      "M12 6v6l4 2",
    ],
  },
  pencil: {
    d: ["M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7", "M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"],
  },
  chart: {
    d: ["M18 20V10", "M12 20V4", "M6 20v-6"],
  },
  instagram: {
    viewBox: "0 0 24 24",
    d: [
      "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z",
    ],
  },
  twitter: {
    viewBox: "0 0 24 24",
    d: ["M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"],
  },
  linkedin: {
    viewBox: "0 0 24 24",
    d: [
      "M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z",
      "M2 9h4v12H2z",
      "M4 6a2 2 0 100-4 2 2 0 000 4z",
    ],
  },
  music: {
    d: ["M9 18V5l12-2v13", "M6 21a3 3 0 100-6 3 3 0 000 6z", "M18 19a3 3 0 100-6 3 3 0 000 6z"],
  },
  zap: {
    d: ["M13 2L3 14h9l-1 8 10-12h-9l1-8z"],
  },
  message: {
    d: ["M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"],
  },
};

// ─── Node & Edge data ─────────────────────────────────────────────────────────

interface Node {
  id: string;
  x: number;
  y: number;
  r: number;
  label: string;
  sublabel: string;
  color: string;       // stroke + icon fill
  bg: string;          // circle fill
  iconKey: string;
  pulse: number;       // animation duration
}

interface Edge {
  from: string;
  to: string;
  delay: number;
}

const NODES: Node[] = [
  { id: "ai",      x: 190,  y: 185, r: 32, label: "AI Agent",    sublabel: "claude-sonnet",   color: "#6366f1", bg: "#eef2ff", iconKey: "ai",        pulse: 3.0 },
  { id: "sched",   x: 560,  y: 100, r: 26, label: "Scheduler",   sublabel: "cron & queue",    color: "#7c3aed", bg: "#f5f3ff", iconKey: "clock",     pulse: 3.6 },
  { id: "content", x: 370,  y: 355, r: 24, label: "Content Gen", sublabel: "copy & creative", color: "#9333ea", bg: "#faf5ff", iconKey: "pencil",    pulse: 2.8 },
  { id: "analytics",x: 800, y: 160, r: 24, label: "Analytics",   sublabel: "real-time",       color: "#0891b2", bg: "#ecfeff", iconKey: "chart",     pulse: 4.0 },
  { id: "ig",      x: 680,  y: 335, r: 21, label: "Instagram",   sublabel: "auto-post",       color: "#db2777", bg: "#fdf2f8", iconKey: "instagram",  pulse: 3.2 },
  { id: "tw",      x: 960,  y: 280, r: 21, label: "Twitter / X", sublabel: "threads & posts", color: "#0f172a", bg: "#f8fafc", iconKey: "twitter",   pulse: 2.6 },
  { id: "li",      x: 820,  y: 440, r: 21, label: "LinkedIn",    sublabel: "B2B reach",       color: "#0369a1", bg: "#f0f9ff", iconKey: "linkedin",  pulse: 3.8 },
  { id: "tk",      x: 1080, y: 190, r: 19, label: "TikTok",      sublabel: "short-form",      color: "#be185d", bg: "#fff1f2", iconKey: "music",     pulse: 2.4 },
  { id: "dash",    x: 1130, y: 400, r: 22, label: "Dashboard",   sublabel: "live feed",       color: "#059669", bg: "#ecfdf5", iconKey: "zap",       pulse: 3.4 },
  { id: "wa",      x: 190,  y: 390, r: 19, label: "WhatsApp",    sublabel: "task trigger",    color: "#16a34a", bg: "#f0fdf4", iconKey: "message",   pulse: 2.9 },
];

const EDGES: Edge[] = [
  { from: "ai",       to: "sched",     delay: 0   },
  { from: "ai",       to: "content",   delay: 0.5 },
  { from: "ai",       to: "wa",        delay: 0.9 },
  { from: "sched",    to: "ig",        delay: 0.2 },
  { from: "sched",    to: "tw",        delay: 0.6 },
  { from: "sched",    to: "li",        delay: 0.8 },
  { from: "sched",    to: "tk",        delay: 1.1 },
  { from: "content",  to: "ig",        delay: 0.3 },
  { from: "content",  to: "sched",     delay: 0.7 },
  { from: "analytics",to: "dash",      delay: 0.1 },
  { from: "ig",       to: "analytics", delay: 0.4 },
  { from: "tw",       to: "analytics", delay: 0.6 },
  { from: "li",       to: "analytics", delay: 0.9 },
  { from: "tk",       to: "analytics", delay: 1.1 },
];

function getNode(id: string) {
  return NODES.find((n) => n.id === id)!;
}

// ─── Inline SVG icon renderer ─────────────────────────────────────────────────

function NodeIcon({ iconKey, color, size }: { iconKey: string; color: string; size: number }) {
  const icon = ICONS[iconKey];
  if (!icon) return null;
  const paths = Array.isArray(icon.d) ? icon.d : [icon.d];
  const vb = icon.viewBox ?? "0 0 24 24";
  const s = size;

  return (
    <g transform={`translate(${-s / 2},${-s / 2})`}>
      <svg width={s} height={s} viewBox={vb} fill="none">
        {paths.map((d, i) => (
          <path
            key={i}
            d={d}
            stroke={color}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill={iconKey === "instagram" || iconKey === "twitter" ? color : "none"}
            fillOpacity={iconKey === "instagram" || iconKey === "twitter" ? 1 : 0}
          />
        ))}
      </svg>
    </g>
  );
}

// ─── Dot that travels along a line ───────────────────────────────────────────

function FlowDot({ x1, y1, x2, y2, color, delay }: { x1:number; y1:number; x2:number; y2:number; color:string; delay:number }) {
  const path = `M ${x1} ${y1} L ${x2} ${y2}`;
  return (
    <motion.circle
      r={2.5}
      fill={color}
      opacity={0}
      animate={{ opacity: [0, 1, 1, 0], offsetDistance: ["0%", "100%"] } as never}
      transition={{ duration: 2, delay, repeat: Infinity, repeatDelay: 2, ease: "easeInOut" }}
      style={{ offsetPath: `path("${path}")`, offsetRotate: "0deg" } as React.CSSProperties}
    />
  );
}

// ─── Workflow SVG ─────────────────────────────────────────────────────────────

function AutomationWorkflowBg() {
  return (
    <svg
      className="absolute inset-0 h-full w-full"
      viewBox="0 0 1380 600"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        {/* Dot grid */}
        <pattern id="dots" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="#6366f1" opacity="0.12" />
        </pattern>
        {/* Fade mask — visible centre, transparent edges */}
        <radialGradient id="rfade" cx="55%" cy="50%" r="55%">
          <stop offset="10%" stopColor="white" stopOpacity="1" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="mfade">
          <rect width="1380" height="600" fill="url(#rfade)" />
        </mask>
        {/* Node shadow filter */}
        <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="2" stdDeviation="4" floodOpacity="0.10" />
        </filter>
      </defs>

      <g mask="url(#mfade)">
        {/* Base dot grid */}
        <rect width="1380" height="600" fill="url(#dots)" />

        {/* ── Edges ── */}
        {EDGES.map((e) => {
          const a = getNode(e.from);
          const b = getNode(e.to);
          const len = Math.hypot(b.x - a.x, b.y - a.y);
          // midpoint for slight curve
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2 - 20;
          return (
            <g key={`${e.from}-${e.to}`}>
              {/* Static dashed connector */}
              <path
                d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                fill="none"
                stroke="#c7d2fe"
                strokeWidth="1.4"
                strokeDasharray="5 5"
              />
              {/* Travelling glow */}
              <motion.path
                d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                fill="none"
                stroke={a.color}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={`${len * 0.22} ${len}`}
                animate={{ strokeDashoffset: [0, -len * 1.4], strokeOpacity: [0, 0.8, 0] }}
                transition={{ duration: 2.0, delay: e.delay, repeat: Infinity, repeatDelay: 2.0, ease: "easeInOut" }}
              />
            </g>
          );
        })}

        {/* ── Travelling dots ── */}
        {EDGES.map((e) => {
          const a = getNode(e.from);
          const b = getNode(e.to);
          return (
            <FlowDot
              key={`dot-${e.from}-${e.to}`}
              x1={a.x} y1={a.y} x2={b.x} y2={b.y}
              color={a.color}
              delay={e.delay + 0.3}
            />
          );
        })}

        {/* ── Nodes ── */}
        {NODES.map((n) => (
          <g key={n.id} transform={`translate(${n.x},${n.y})`} filter="url(#shadow)">
            {/* Pulsing ring */}
            <motion.circle
              r={n.r + 8}
              fill="none"
              stroke={n.color}
              strokeWidth="1"
              animate={{ r: [n.r + 6, n.r + 14], opacity: [0.4, 0] }}
              transition={{ duration: n.pulse, repeat: Infinity, ease: "easeOut" }}
            />
            {/* Circle body */}
            <circle r={n.r} fill={n.bg} stroke={n.color} strokeWidth="1.8" strokeOpacity="0.7" />
            {/* SVG icon */}
            <NodeIcon iconKey={n.iconKey} color={n.color} size={n.r * 1.1} />
            {/* Label */}
            <text y={n.r + 14} textAnchor="middle" fontSize="9.5" fill="#374151" fontWeight="600" style={{ userSelect: "none" }}>
              {n.label}
            </text>
            <text y={n.r + 24} textAnchor="middle" fontSize="7.5" fill="#9ca3af" style={{ userSelect: "none" }}>
              {n.sublabel}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}

// ─── Existing variants ────────────────────────────────────────────────────────

const marketingImages = [
  { icon: TrendingUp, color: "from-indigo-500 to-blue-500",   label: "Analytics"  },
  { icon: Users,      color: "from-purple-500 to-pink-500",   label: "Audience"   },
  { icon: Zap,        color: "from-amber-500 to-orange-500",  label: "Automation" },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15, delayChildren: 0.3 } },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const floatAnimation: TargetAndTransition = {
  y: [0, -10, 0],
  transition: { duration: 4, repeat: Infinity, ease: "easeInOut" },
};

// ─── Hero Section ─────────────────────────────────────────────────────────────

export default function HeroSection() {
  return (
    <section className="relative min-h-screen overflow-hidden bg-gradient-to-b from-white via-indigo-50/30 to-white pt-24 md:pt-32">

      {/* Automation workflow background */}
      <div className="pointer-events-none absolute inset-0">
        <AutomationWorkflowBg />
        {/* Soft left vignette so left content stays crisp */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/80 via-white/20 to-transparent" />
        {/* Top & bottom fades */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/60 via-transparent to-white/70" />
      </div>

      {/* Ambient colour orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute -top-1/4 left-1/4 size-96 rounded-full bg-indigo-400/10 blur-3xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute top-1/3 right-1/4 size-80 rounded-full bg-purple-400/10 blur-3xl"
          animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.35, 0.2] }}
          transition={{ duration: 10, repeat: Infinity, delay: 2 }}
        />
      </div>

      <div className="container relative mx-auto px-4 md:px-6 lg:px-8">
        <motion.div
          className="flex flex-col items-center gap-12 lg:flex-row lg:gap-16"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Left content */}
          <div className="flex max-w-2xl flex-1 flex-col items-start gap-6 text-center lg:text-left">
            <motion.div
              variants={itemVariants}
              className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 text-sm font-medium text-indigo-600"
            >
              <SparkleIcon />
              AI-Powered Social Marketing
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl md:text-6xl lg:text-7xl"
            >
              <span className="block">Automate Your</span>
              <span className="block bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                Social Media
              </span>
              <span className="block">with AI Agents</span>
            </motion.h1>

            <motion.p variants={itemVariants} className="max-w-xl text-lg text-gray-500 md:text-xl">
              Deploy intelligent AI agents that create, schedule, and optimize your
              social media content across all platforms. Scale your marketing 10×
              faster with zero manual effort.
            </motion.p>

            <motion.div variants={itemVariants} className="flex flex-wrap gap-4">
              <Button
                size="lg"
                className="bg-gradient-to-r from-indigo-500 to-purple-600 px-8 text-base text-white hover:from-indigo-600 hover:to-purple-700 shadow-lg shadow-indigo-500/25"
              >
                Start Free Trial
                <ArrowRight className="ml-2 size-4" />
              </Button>
              <Button size="lg" variant="outline" className="px-8 text-base border-gray-200 text-gray-700 hover:bg-gray-50">
                <Play className="mr-2 size-4" />
                Watch Demo
              </Button>
            </motion.div>

            <motion.div variants={itemVariants} className="flex items-center gap-6 text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="size-8 rounded-full border-2 border-white bg-gradient-to-br from-indigo-400 to-purple-500" />
                  ))}
                </div>
                <span className="font-medium text-gray-900">2,500+</span> marketers
              </div>
              <div className="hidden h-4 w-px bg-gray-200 sm:block" />
              <div className="hidden items-center gap-1 sm:flex">
                <span className="font-semibold text-gray-900">4.9/5</span>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <svg key={i} className="size-4 fill-amber-400" viewBox="0 0 20 20">
                      <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                    </svg>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right — metric cards */}
          <motion.div variants={itemVariants} className="relative flex w-full max-w-lg flex-1 flex-col gap-4">
            <motion.div className="relative grid grid-cols-2 gap-4" animate={floatAnimation}>
              {/* Main large card */}
              <div className="col-span-2 rounded-2xl border border-gray-100 bg-white/80 p-6 shadow-xl backdrop-blur-sm">
                <div className="flex items-center gap-4">
                  <div className="flex size-14 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/25">
                    <TrendingUp className="size-7 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm text-gray-500">Engagement Rate</div>
                    <div className="text-2xl font-bold text-gray-900">+347%</div>
                  </div>
                </div>
                <div className="mt-4 flex items-end gap-1 h-12">
                  {[40, 65, 45, 80, 55, 90, 70, 95, 85, 100].map((h, i) => (
                    <motion.div
                      key={i}
                      className="flex-1 rounded-t-sm bg-gradient-to-t from-indigo-500 to-purple-400"
                      initial={{ height: 0 }}
                      animate={{ height: `${h}%` }}
                      transition={{ duration: 0.5, delay: 0.5 + i * 0.05 }}
                    />
                  ))}
                </div>
              </div>

              {/* Small cards */}
              {marketingImages.slice(1).map((img, i) => (
                <motion.div
                  key={img.label}
                  className="rounded-xl border border-gray-100 bg-white/80 p-4 shadow-lg backdrop-blur-sm"
                  whileHover={{ scale: 1.05, y: -5 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <div className={`mb-3 flex size-10 items-center justify-center rounded-lg bg-gradient-to-br ${img.color}`}>
                    <img.icon className="size-5 text-white" />
                  </div>
                  <div className="text-sm font-medium text-gray-900">{img.label}</div>
                  <div className="mt-1 text-xs text-gray-400">
                    {i === 0 ? "12.5K followers" : "98% automated"}
                  </div>
                </motion.div>
              ))}

              {/* Floating badge */}
              <motion.div
                className="absolute -right-4 top-1/4 rounded-full border border-gray-100 bg-white/90 px-4 py-2 shadow-xl backdrop-blur-sm"
                animate={{ y: [0, -15, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              >
                <div className="flex items-center gap-2">
                  <div className="size-2 rounded-full bg-green-500 shadow-sm shadow-green-400" />
                  <span className="text-xs font-medium text-gray-800">AI Active</span>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom fade */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent" />
    </section>
  );
}

function SparkleIcon() {
  return (
    <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 3l1.912 5.813a2 2 0 001.275 1.275L21 12l-5.813 1.912a2 2 0 00-1.275 1.275L12 21l-1.912-5.813a2 2 0 00-1.275-1.275L3 12l5.813-1.912a2 2 0 001.275-1.275L12 3z" />
    </svg>
  );
}
