import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { profile, technicalSkills, softSkills, projects, contactLinks } from "@/content/portfolio";

export const Route = createFileRoute("/pro")({
  head: () => ({
    meta: [
      { title: `${profile.name} — Developer Portfolio` },
      { name: "description", content: `${profile.title}. ${profile.tagline}` },
      { property: "og:title", content: `${profile.name} — Developer Portfolio` },
      { property: "og:description", content: profile.tagline },
    ],
  }),
  component: ProPortfolio,
});

const ACCENT = "#38bdf8";
const BG = "#0a0f1c";

/* -----------------------  Laptop Assembly Animation  ----------------------- */
/* A 7-stage cinematic intro:
   0 fall  → 1 land  → 2 explode  → 3 parts scatter  → 4 hand swoops in
   5 hand grabs & recomposes  → 6 lid opens, screen lights up.            */

function LaptopAssembly({ onDone, onSkip }: { onDone: () => void; onSkip: () => void }) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const timings = [600, 350, 500, 800, 700, 700, 900];
    if (stage >= timings.length) {
      onDone();
      return;
    }
    const t = setTimeout(() => setStage((s) => s + 1), timings[stage]);
    return () => clearTimeout(t);
  }, [stage, onDone]);

  const fallen = stage >= 1;
  const exploded = stage >= 2;
  const scattered = stage >= 3;
  const handIn = stage >= 4;
  const reassembled = stage >= 5;
  const opened = stage >= 6;

  // helper: scatter positions if exploded but not reassembled
  const scatter = (dx: number, dy: number, rot: number) =>
    reassembled
      ? { x: 0, y: 0, rotate: 0 }
      : scattered
      ? { x: dx, y: dy, rotate: rot }
      : exploded
      ? { x: dx * 0.4, y: dy * 0.4, rotate: rot * 0.3 }
      : { x: 0, y: 0, rotate: 0 };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
      style={{ background: `radial-gradient(ellipse at center, #0e1830 0%, ${BG} 70%)` }}
    >
      <button
        onClick={onSkip}
        className="absolute top-6 right-6 text-xs uppercase tracking-widest px-4 py-2 rounded-full border border-white/20 text-white/70 hover:text-white hover:border-white/60 transition z-10"
      >
        skip intro →
      </button>

      {/* Floor shadow */}
      <motion.div
        className="absolute"
        style={{
          bottom: "30%",
          left: "50%",
          translateX: "-50%",
          width: 260,
          height: 24,
          borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(0,0,0,0.6), transparent 70%)",
          filter: "blur(8px)",
        }}
        animate={{ scaleX: fallen ? 1 : 0.3, opacity: fallen ? 1 : 0.2 }}
      />

      {/* Laptop assembly container */}
      <motion.div
        className="relative"
        style={{ width: 320, height: 220, perspective: 1200 }}
        initial={{ y: -700, rotate: -15 }}
        animate={
          fallen
            ? { y: 0, rotate: 0, transition: { duration: 0.55, type: "spring", damping: 9, stiffness: 110 } }
            : { y: -700, rotate: -15, transition: { duration: 0.6, ease: "easeIn" } }
        }
      >
        {/* Base / keyboard */}
        <motion.div
          className="absolute left-0 right-0 mx-auto"
          style={{
            bottom: 0,
            width: 320,
            height: 22,
            background: "linear-gradient(180deg, #cbd5e1, #94a3b8)",
            borderRadius: "4px 4px 16px 16px",
            boxShadow: "0 14px 30px rgba(0,0,0,0.5), inset 0 1px 0 #fff",
          }}
          animate={scatter(-30, 120, -8)}
          transition={{ duration: 0.55, type: "spring", damping: 14 }}
        />

        {/* Keyboard surface */}
        <motion.div
          className="absolute left-1/2"
          style={{
            bottom: 22,
            translateX: "-50%",
            width: 300,
            height: 8,
            background: "#475569",
            borderRadius: 2,
          }}
          animate={scatter(40, 90, 10)}
          transition={{ duration: 0.55, type: "spring", damping: 14 }}
        />

        {/* Keys grid (one piece) */}
        <motion.div
          className="absolute left-1/2 grid grid-cols-12 gap-[2px]"
          style={{ bottom: 30, translateX: "-50%", width: 250 }}
          animate={scatter(-90, 60, -20)}
          transition={{ duration: 0.55, type: "spring", damping: 14 }}
        >
          {Array.from({ length: 36 }).map((_, i) => (
            <div key={i} style={{ height: 6, background: "#1e293b", borderRadius: 1 }} />
          ))}
        </motion.div>

        {/* Trackpad */}
        <motion.div
          className="absolute left-1/2"
          style={{
            bottom: 4,
            translateX: "-50%",
            width: 80,
            height: 14,
            background: "#64748b",
            borderRadius: 3,
            border: "1px solid #475569",
          }}
          animate={scatter(80, 140, 25)}
          transition={{ duration: 0.55, type: "spring", damping: 14 }}
        />

        {/* Screen (lid) */}
        <motion.div
          className="absolute left-1/2"
          style={{
            bottom: 32,
            translateX: "-50%",
            width: 300,
            height: 180,
            background: "linear-gradient(180deg, #cbd5e1, #94a3b8)",
            borderRadius: "10px 10px 4px 4px",
            transformOrigin: "bottom center",
            padding: 8,
            boxShadow: "0 0 0 1px #fff inset",
          }}
          animate={
            reassembled
              ? { x: 0, y: 0, rotate: 0, rotateX: opened ? 0 : -110, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } }
              : scattered
              ? { x: -120, y: -80, rotate: -25, rotateX: 0, transition: { duration: 0.55 } }
              : exploded
              ? { x: -50, y: -30, rotate: -10, rotateX: 0, transition: { duration: 0.35 } }
              : { x: 0, y: 0, rotate: 0, rotateX: -110, transition: { duration: 0.5 } }
          }
        >
          <div
            className="w-full h-full rounded-sm relative overflow-hidden"
            style={{ background: opened ? `linear-gradient(135deg, #0f172a, #1e3a5f)` : "#0a0f1c" }}
          >
            <AnimatePresence>
              {opened && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="absolute inset-0 flex flex-col items-center justify-center text-white"
                >
                  <motion.div
                    className="text-3xl font-bold tracking-wide"
                    initial={{ y: 8, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.25 }}
                    style={{ fontFamily: "'Inter', system-ui, sans-serif" }}
                  >
                    {profile.shortName}.dev
                  </motion.div>
                  <motion.div
                    className="text-[10px] mt-2 uppercase tracking-[0.4em]"
                    style={{ color: ACCENT }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.55 }}
                  >
                    online
                  </motion.div>
                  <motion.div
                    className="absolute inset-0 pointer-events-none"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    style={{ background: "radial-gradient(circle, #fff, transparent 60%)" }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Tiny chip parts that fly out */}
        {[
          { x: -160, y: -60, rot: 30, c: "#10b981" },
          { x: 170, y: -40, rot: -20, c: "#f59e0b" },
          { x: -90, y: 130, rot: 60, c: "#ef4444" },
          { x: 130, y: 120, rot: -50, c: "#a78bfa" },
        ].map((p, i) => (
          <motion.div
            key={i}
            className="absolute left-1/2 top-1/2"
            style={{
              width: 14,
              height: 10,
              background: p.c,
              borderRadius: 2,
              boxShadow: `0 0 12px ${p.c}aa`,
            }}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0 }}
            animate={
              reassembled
                ? { x: 0, y: 0, opacity: 0, scale: 0 }
                : scattered
                ? { x: p.x, y: p.y, rotate: p.rot, opacity: 1, scale: 1 }
                : exploded
                ? { x: p.x * 0.4, y: p.y * 0.4, rotate: p.rot * 0.4, opacity: 1, scale: 1 }
                : { opacity: 0, scale: 0 }
            }
            transition={{ duration: 0.5 }}
          />
        ))}
      </motion.div>

      {/* Hand — swoops in from right, grabs the laptop, swoops out */}
      <motion.div
        className="absolute"
        style={{ fontSize: 140, right: "50%", top: "50%", transformOrigin: "center" }}
        initial={{ x: 600, y: 0, rotate: -30, opacity: 0 }}
        animate={
          reassembled
            ? { x: 800, y: -200, rotate: 30, opacity: 0, transition: { duration: 0.5, delay: 0.1 } }
            : handIn
            ? { x: 60, y: 40, rotate: -10, opacity: 1, transition: { duration: 0.55, type: "spring", damping: 12 } }
            : { x: 600, y: 0, rotate: -30, opacity: 0 }
        }
      >
        🤚
      </motion.div>

      {/* Impact flash */}
      <AnimatePresence>
        {stage === 1 && (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{ background: "radial-gradient(circle at center 60%, #fff, transparent 30%)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.8, 0] }}
            transition={{ duration: 0.5 }}
          />
        )}
      </AnimatePresence>

      {/* Caption */}
      <motion.div
        className="absolute bottom-12 left-0 right-0 text-center"
        animate={{ opacity: stage < 6 ? 1 : 0 }}
      >
        <p className="text-xs uppercase tracking-[0.5em] text-white/40">
          {["dropping in…", "impact", "fragments", "scattered", "incoming", "rebuilding", "online"][stage] ?? ""}
        </p>
      </motion.div>
    </div>
  );
}

/* ------------------------------ Pro Portfolio ----------------------------- */

function ProPortfolio() {
  const [introDone, setIntroDone] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef });
  const heroY = useTransform(scrollYProgress, [0, 0.2], [0, -80]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0.4]);

  const scrollToScene = (n: number) => {
    const el = document.getElementById(`scene-${n}`);
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div
      ref={containerRef}
      className="min-h-screen text-white"
      style={{ background: BG, fontFamily: "'Inter', system-ui, sans-serif" }}
    >
      <AnimatePresence>
        {!introDone && (
          <LaptopAssembly onDone={() => setIntroDone(true)} onSkip={() => setIntroDone(true)} />
        )}
      </AnimatePresence>

      {/* Top bar */}
      <div className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-6 py-4 backdrop-blur"
           style={{ background: "rgba(10,15,28,0.7)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <Link to="/" style={{ color: "rgba(255,255,255,0.7)", textDecoration: "none", fontSize: 13 }}>
          ← all portfolios
        </Link>
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest" style={{ color: ACCENT }}>
          <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: ACCENT }} />
          {profile.shortName}.dev
        </div>
        <a
          href={profile.resumeUrl}
          download
          className="text-xs px-4 py-2 rounded-full"
          style={{ border: `1px solid ${ACCENT}`, color: ACCENT, textDecoration: "none" }}
        >
          Résumé ↓
        </a>
      </div>

      {/* HERO scene 0 */}
      <section id="scene-0" className="min-h-screen flex items-center justify-center px-6 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-50"
          style={{
            background: `radial-gradient(circle at 30% 30%, ${ACCENT}33, transparent 50%), radial-gradient(circle at 70% 70%, #6366f133, transparent 50%)`,
          }}
        />
        <motion.div className="max-w-4xl text-center relative z-10" style={{ y: heroY, opacity: heroOpacity }}>
          <motion.p
            className="text-xs uppercase tracking-[0.6em] mb-6"
            style={{ color: ACCENT }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: introDone ? 1 : 0, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            {profile.title}
          </motion.p>
          <motion.h1
            className="text-5xl md:text-8xl font-bold mb-6 leading-tight"
            style={{ letterSpacing: "-0.04em" }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: introDone ? 1 : 0, y: 0 }}
            transition={{ delay: 0.5, type: "spring", damping: 18 }}
          >
            {profile.name}.
          </motion.h1>
          <motion.p
            className="text-lg md:text-2xl mb-12 max-w-2xl mx-auto"
            style={{ color: "rgba(255,255,255,0.65)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: introDone ? 1 : 0 }}
            transition={{ delay: 0.8 }}
          >
            {profile.tagline}
          </motion.p>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: introDone ? 1 : 0 }}
            transition={{ delay: 1 }}
            className="flex flex-col items-center gap-4"
          >
            <button
              onClick={() => scrollToScene(1)}
              className="px-8 py-4 rounded-full font-medium transition-transform hover:scale-105"
              style={{ background: ACCENT, color: BG }}
            >
              Begin the scene ↓
            </button>
            <p className="text-xs uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.4)" }}>
              or scroll
            </p>
          </motion.div>
        </motion.div>
      </section>

      {/* Scene 1 — About */}
      <Scene id={1} kicker="01 · about" title="Who's behind the keys.">
        <p className="text-lg leading-relaxed mb-4" style={{ color: "rgba(255,255,255,0.8)" }}>
          I'm a B.Tech student studying AI &amp; Data Science at {profile.school}. I build web apps end-to-end, with a soft spot for clean UI and animation. I'm comfortable across the stack — React, Node, Python — and I learn whatever the project needs next.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10">
          {[
            { k: "CGPA", v: profile.cgpa },
            { k: "HSC", v: "91.5%" },
            { k: "Based in", v: profile.location.split(",")[0] },
            { k: "Available", v: "Internship" },
          ].map((s) => (
            <div key={s.k} className="border-l-2 pl-4" style={{ borderColor: ACCENT }}>
              <div className="text-xs uppercase tracking-widest mb-1" style={{ color: "rgba(255,255,255,0.5)" }}>
                {s.k}
              </div>
              <div className="text-xl font-semibold">{s.v}</div>
            </div>
          ))}
        </div>
      </Scene>

      {/* Scene 2 — Skills */}
      <Scene id={2} kicker="02 · craft" title="Tools I reach for.">
        <div className="grid md:grid-cols-2 gap-12">
          <div>
            <h3 className="text-sm uppercase tracking-widest mb-4" style={{ color: ACCENT }}>Technical</h3>
            <div className="space-y-3">
              {technicalSkills.map((s, i) => (
                <Bar key={s.name} name={s.name} level={s.level} delay={i * 0.05} />
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-sm uppercase tracking-widest mb-4" style={{ color: ACCENT }}>Soft</h3>
            <div className="space-y-3">
              {softSkills.map((s, i) => (
                <Bar key={s.name} name={s.name} level={s.level} delay={i * 0.05} />
              ))}
            </div>
          </div>
        </div>
      </Scene>

      {/* Scene 3 — Projects */}
      <Scene id={3} kicker="03 · work" title="Selected projects.">
        <div className="grid md:grid-cols-2 gap-6">
          {projects.map((p, i) => (
            <motion.div
              key={p.id}
              className="p-6 rounded-2xl border group hover:border-white/30 transition-colors"
              style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.08)" }}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ delay: i * 0.06 }}
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-lg font-semibold">{p.title.split("—")[0].trim()}</h3>
                {p.liveUrl && (
                  <a
                    href={p.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs px-2 py-1 rounded"
                    style={{ background: ACCENT, color: BG, textDecoration: "none" }}
                  >
                    live ↗
                  </a>
                )}
              </div>
              <p className="text-sm mb-4" style={{ color: "rgba(255,255,255,0.65)" }}>
                {p.description}
              </p>
              <div className="flex flex-wrap gap-2">
                {p.tech.map((t) => (
                  <span
                    key={t}
                    className="text-[10px] uppercase tracking-widest px-2 py-1 rounded"
                    style={{ background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.6)" }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </Scene>

      {/* Scene 4 — Contact */}
      <Scene id={4} kicker="04 · contact" title="Let's build something.">
        <p className="text-lg mb-8" style={{ color: "rgba(255,255,255,0.7)" }}>
          Open to internships, freelance, and good ideas. The fastest way is email.
        </p>
        <div className="grid sm:grid-cols-2 gap-4">
          {contactLinks.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-5 rounded-xl border hover:border-white/30 group transition"
              style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.08)", textDecoration: "none" }}
            >
              <div>
                <div className="text-xs uppercase tracking-widest mb-1" style={{ color: ACCENT }}>{l.label}</div>
                <div className="text-base text-white">{l.value}</div>
              </div>
              <span className="text-white/40 group-hover:text-white group-hover:translate-x-1 transition">→</span>
            </a>
          ))}
        </div>
      </Scene>

      <footer className="text-center py-12 text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>
        © 2026 {profile.name} · designed and built with care.
      </footer>

      {/* Scene dots — click to jump */}
      <div className="fixed right-6 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-3">
        {[0, 1, 2, 3, 4].map((n) => (
          <button
            key={n}
            onClick={() => scrollToScene(n)}
            className="w-2.5 h-2.5 rounded-full transition hover:scale-150"
            style={{ background: "rgba(255,255,255,0.3)" }}
            aria-label={`Scene ${n}`}
          />
        ))}
      </div>
    </div>
  );
}

function Scene({ id, kicker, title, children }: { id: number; kicker: string; title: string; children: React.ReactNode }) {
  return (
    <section id={`scene-${id}`} className="min-h-screen flex items-center px-6 py-24">
      <div className="max-w-5xl mx-auto w-full">
        <motion.p
          className="text-xs uppercase tracking-[0.5em] mb-4"
          style={{ color: ACCENT }}
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
        >
          {kicker}
        </motion.p>
        <motion.h2
          className="text-4xl md:text-6xl font-bold mb-10"
          style={{ letterSpacing: "-0.03em" }}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          {title}
        </motion.h2>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          {children}
        </motion.div>
      </div>
    </section>
  );
}

function Bar({ name, level, delay }: { name: string; level: number; delay: number }) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span style={{ color: "rgba(255,255,255,0.85)" }}>{name}</span>
        <span style={{ color: "rgba(255,255,255,0.45)" }}>{level}</span>
      </div>
      <div className="h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: ACCENT }}
          initial={{ width: 0 }}
          whileInView={{ width: `${level}%` }}
          viewport={{ once: true }}
          transition={{ delay, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  );
}
