import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Raghul Arumugam — Portfolio · Choose Your Experience" },
      { name: "description", content: "Three ways to explore the work of Raghul Arumugam — an RPG quest, a Y2K bubblegum scrapbook, and a cinematic professional showcase." },
      { property: "og:title", content: "Raghul Arumugam — Portfolio" },
      { property: "og:description", content: "Pick a portfolio experience: RPG, Bubblegum, or Cinematic Pro." },
    ],
  }),
  component: Chooser,
});

const variants = [
  {
    to: "/rpg",
    name: "RPG QUEST",
    tag: "16-bit · Pixel art",
    blurb: "Open the treasure chest. Slash through menus with a sword. Read my CV like a video-game stat sheet.",
    gradient: "linear-gradient(135deg, #f59e0b, #b45309 45%, #1e1b4b)",
    accent: "#f59e0b",
    art: "⚔️",
  },
  {
    to: "/bubblegum",
    name: "BUBBLEGUM",
    tag: "Y2K · Playful",
    blurb: "Hot pink, electric blue, sparkles and chrome. The portfolio that throws glitter at you.",
    gradient: "linear-gradient(135deg, #ff3d8b, #ff6bcb 45%, #4cc9f0)",
    accent: "#ff3d8b",
    art: "💖",
  },
  {
    to: "/pro",
    name: "CINEMATIC PRO",
    tag: "Single-page · Professional",
    blurb: "Watch a laptop fall, shatter into parts, and reassemble in a hand. Then scroll through the real work.",
    gradient: "linear-gradient(135deg, #0f172a, #1e293b 45%, #38bdf8)",
    accent: "#38bdf8",
    art: "💻",
  },
];

function Chooser() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6 py-16"
      style={{ background: "radial-gradient(ellipse at top, #1e1b4b, #050816 70%)" }}
    >
      <motion.div
        className="text-center mb-12 max-w-2xl"
        initial={{ opacity: 0, y: -24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
      >
        <p
          className="uppercase tracking-[0.4em] text-xs mb-4"
          style={{ color: "#94a3b8", fontFamily: "ui-monospace, 'SF Mono', monospace" }}
        >
          Raghul Arumugam · Portfolio
        </p>
        <h1
          className="text-4xl md:text-6xl font-bold text-white mb-4"
          style={{ fontFamily: "'Inter', system-ui, sans-serif", letterSpacing: "-0.03em" }}
        >
          Choose your experience.
        </h1>
        <p className="text-base md:text-lg" style={{ color: "#94a3b8" }}>
          Same person. Three completely different ways of showing the work.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl w-full">
        {variants.map((v, i) => (
          <motion.div
            key={v.to}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.12, type: "spring", damping: 18 }}
          >
            <Link
              to={v.to}
              className="block group relative overflow-hidden rounded-2xl p-8 h-full border border-white/10 transition-transform duration-300 hover:-translate-y-2"
              style={{ background: v.gradient, textDecoration: "none" }}
            >
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{ background: `radial-gradient(circle at 50% 0%, ${v.accent}55, transparent 60%)` }}
              />
              <div className="relative">
                <div className="text-6xl mb-6 drop-shadow-lg">{v.art}</div>
                <p
                  className="uppercase tracking-[0.3em] text-[10px] mb-2"
                  style={{ color: "rgba(255,255,255,0.7)" }}
                >
                  {v.tag}
                </p>
                <h2
                  className="text-2xl font-bold text-white mb-3"
                  style={{ fontFamily: "'Inter', system-ui, sans-serif", letterSpacing: "-0.02em" }}
                >
                  {v.name}
                </h2>
                <p className="text-sm leading-relaxed mb-8" style={{ color: "rgba(255,255,255,0.85)" }}>
                  {v.blurb}
                </p>
                <span
                  className="inline-flex items-center gap-2 text-sm font-semibold text-white"
                  style={{ textShadow: `0 0 14px ${v.accent}` }}
                >
                  Enter
                  <span className="transition-transform group-hover:translate-x-1">→</span>
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      <motion.p
        className="mt-12 text-xs"
        style={{ color: "#64748b" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        Crafted by Raghul Arumugam · Chennai
      </motion.p>
    </div>
  );
}
