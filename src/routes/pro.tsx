import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  useMotionValueEvent,
} from "framer-motion";
import {
  profile,
  technicalSkills,
  softSkills,
  projects,
  contactLinks,
} from "@/content/portfolio";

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
const ACCENT2 = "#a78bfa";
const BG = "#070b15";

/* =========================================================================
   STAGE 1 — Cinematic preloader (0→100 with mask reveal)
   ========================================================================= */
function Preloader({ onDone }: { onDone: () => void }) {
  const [pct, setPct] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    let raf = 0;
    let start = 0;
    const duration = 1800;
    const tick = (t: number) => {
      if (!start) start = t;
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setPct(Math.round(eased * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        setExiting(true);
        setTimeout(onDone, 900);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-end justify-between px-10 pb-10"
      style={{ background: BG, color: "#fff" }}
      animate={exiting ? { y: "-100%" } : { y: 0 }}
      transition={{ duration: 0.9, ease: [0.83, 0, 0.17, 1] }}
    >
      {/* grid background */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          maskImage: "radial-gradient(ellipse at center, #000 30%, transparent 75%)",
        }}
      />
      <div className="absolute top-10 left-10 text-xs uppercase tracking-[0.5em] opacity-60">
        loading experience
      </div>
      <div className="absolute top-10 right-10 text-xs uppercase tracking-[0.5em]" style={{ color: ACCENT }}>
        v.2026
      </div>

      {/* Big counter */}
      <div className="relative z-10 flex items-end gap-2 leading-none">
        <motion.span
          className="font-bold tabular-nums"
          style={{ fontSize: "clamp(6rem, 22vw, 18rem)", letterSpacing: "-0.05em" }}
        >
          {String(pct).padStart(3, "0")}
        </motion.span>
        <span className="text-2xl pb-6 opacity-50">%</span>
      </div>

      {/* Right side text reveal */}
      <div className="relative z-10 text-right max-w-xs">
        <div className="overflow-hidden">
          <motion.p
            className="text-sm opacity-70"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            transition={{ delay: 0.4, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            an interactive portfolio
          </motion.p>
        </div>
        <div className="overflow-hidden mt-1">
          <motion.p
            className="text-sm"
            style={{ color: ACCENT }}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            transition={{ delay: 0.55, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            by {profile.name}
          </motion.p>
        </div>
      </div>

      {/* progress line */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px]" style={{ background: "rgba(255,255,255,0.08)" }}>
        <motion.div className="h-full" style={{ width: `${pct}%`, background: ACCENT }} />
      </div>
    </motion.div>
  );
}

/* =========================================================================
   STAGE 2 — Laptop Assembly cinematic
   ========================================================================= */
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

  const scatter = (dx: number, dy: number, rot: number) =>
    reassembled
      ? { x: 0, y: 0, rotate: 0 }
      : scattered
      ? { x: dx, y: dy, rotate: rot }
      : exploded
      ? { x: dx * 0.4, y: dy * 0.4, rotate: rot * 0.3 }
      : { x: 0, y: 0, rotate: 0 };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
      style={{ background: `radial-gradient(ellipse at center, #0e1830 0%, ${BG} 70%)` }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <button
        onClick={onSkip}
        className="absolute top-6 right-6 text-xs uppercase tracking-widest px-4 py-2 rounded-full border border-white/20 text-white/70 hover:text-white hover:border-white/60 transition z-10"
      >
        skip intro →
      </button>

      <motion.div
        className="absolute"
        style={{
          bottom: "30%", left: "50%", translateX: "-50%",
          width: 260, height: 24, borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(0,0,0,0.6), transparent 70%)",
          filter: "blur(8px)",
        }}
        animate={{ scaleX: fallen ? 1 : 0.3, opacity: fallen ? 1 : 0.2 }}
      />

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
        <motion.div
          className="absolute left-0 right-0 mx-auto"
          style={{
            bottom: 0, width: 320, height: 22,
            background: "linear-gradient(180deg, #cbd5e1, #94a3b8)",
            borderRadius: "4px 4px 16px 16px",
            boxShadow: "0 14px 30px rgba(0,0,0,0.5), inset 0 1px 0 #fff",
          }}
          animate={scatter(-30, 120, -8)}
          transition={{ duration: 0.55, type: "spring", damping: 14 }}
        />
        <motion.div
          className="absolute left-1/2"
          style={{ bottom: 22, translateX: "-50%", width: 300, height: 8, background: "#475569", borderRadius: 2 }}
          animate={scatter(40, 90, 10)}
          transition={{ duration: 0.55, type: "spring", damping: 14 }}
        />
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
        <motion.div
          className="absolute left-1/2"
          style={{
            bottom: 4, translateX: "-50%", width: 80, height: 14,
            background: "#64748b", borderRadius: 3, border: "1px solid #475569",
          }}
          animate={scatter(80, 140, 25)}
          transition={{ duration: 0.55, type: "spring", damping: 14 }}
        />
        <motion.div
          className="absolute left-1/2"
          style={{
            bottom: 32, translateX: "-50%", width: 300, height: 180,
            background: "linear-gradient(180deg, #cbd5e1, #94a3b8)",
            borderRadius: "10px 10px 4px 4px",
            transformOrigin: "bottom center", padding: 8,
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

        {[
          { x: -160, y: -60, rot: 30, c: "#10b981" },
          { x: 170, y: -40, rot: -20, c: "#f59e0b" },
          { x: -90, y: 130, rot: 60, c: "#ef4444" },
          { x: 130, y: 120, rot: -50, c: ACCENT2 },
        ].map((p, i) => (
          <motion.div
            key={i}
            className="absolute left-1/2 top-1/2"
            style={{ width: 14, height: 10, background: p.c, borderRadius: 2, boxShadow: `0 0 12px ${p.c}aa` }}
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

      <motion.div
        className="absolute"
        style={{ fontSize: 140, right: "50%", top: "50%" }}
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

      <motion.div className="absolute bottom-12 left-0 right-0 text-center" animate={{ opacity: stage < 6 ? 1 : 0 }}>
        <p className="text-xs uppercase tracking-[0.5em] text-white/40">
          {["dropping in…", "impact", "fragments", "scattered", "incoming", "rebuilding", "online"][stage] ?? ""}
        </p>
      </motion.div>
    </motion.div>
  );
}

/* =========================================================================
   REVEAL helpers — text mask reveal
   ========================================================================= */
function MaskReveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <span className={`inline-block overflow-hidden align-bottom ${className}`} style={{ lineHeight: 1.1 }}>
      <motion.span
        className="inline-block"
        initial={{ y: "110%" }}
        whileInView={{ y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ delay, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/* =========================================================================
   STAGE 3 — Pro Portfolio main
   ========================================================================= */
function ProPortfolio() {
  const [phase, setPhase] = useState<"preload" | "laptop" | "site">("preload");
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();

  // Smooth scroll progress for parallax
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 80, damping: 30, mass: 0.3 });

  // Mouse parallax for hero name
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 60, damping: 18 });
  const smy = useSpring(my, { stiffness: 60, damping: 18 });
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mx.set((e.clientX / window.innerWidth - 0.5) * 2);
      my.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [mx, my]);

  const heroRotateY = useTransform(smx, [-1, 1], [-8, 8]);
  const heroRotateX = useTransform(smy, [-1, 1], [5, -5]);
  const blob1X = useTransform(smx, [-1, 1], [-60, 60]);
  const blob1Y = useTransform(smy, [-1, 1], [-40, 40]);
  const blob2X = useTransform(smx, [-1, 1], [40, -40]);

  // Progress indicator
  const progressBar = useTransform(smoothScroll, [0, 1], ["0%", "100%"]);
  const [activeScene, setActiveScene] = useState(0);
  useMotionValueEvent(smoothScroll, "change", (v) => {
    const n = Math.min(4, Math.floor(v * 5));
    setActiveScene(n);
  });

  // Horizontal scroll projects
  const projRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: projProgress } = useScroll({ target: projRef, offset: ["start start", "end end"] });
  const horizontalX = useTransform(projProgress, [0, 1], ["0%", "-66%"]);

  const scrollToScene = (n: number) => {
    document.getElementById(`scene-${n}`)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div
      ref={containerRef}
      className="min-h-screen text-white"
      style={{ background: BG, fontFamily: "'Inter', system-ui, sans-serif", scrollBehavior: "smooth" }}
    >
      <AnimatePresence>
        {phase === "preload" && <Preloader key="preload" onDone={() => setPhase("laptop")} />}
        {phase === "laptop" && (
          <LaptopAssembly key="laptop" onDone={() => setPhase("site")} onSkip={() => setPhase("site")} />
        )}
      </AnimatePresence>

      {/* Top bar */}
      <div
        className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-6 py-4 backdrop-blur"
        style={{ background: "rgba(7,11,21,0.7)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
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

      {/* Global scroll progress line */}
      <motion.div
        className="fixed top-[57px] left-0 right-0 h-[2px] z-40 origin-left"
        style={{ background: ACCENT, scaleX: progressBar, transformOrigin: "left" }}
      />

      {/* HERO scene 0 — 3D parallax name */}
      <section
        id="scene-0"
        className="min-h-screen flex items-center justify-center px-6 relative overflow-hidden"
        style={{ perspective: 1200 }}
      >
        {/* parallax blobs */}
        <motion.div
          className="absolute pointer-events-none"
          style={{
            top: "10%", left: "5%", width: 500, height: 500, borderRadius: "50%",
            background: `radial-gradient(circle, ${ACCENT}44, transparent 65%)`,
            filter: "blur(40px)", x: blob1X, y: blob1Y,
          }}
        />
        <motion.div
          className="absolute pointer-events-none"
          style={{
            bottom: "10%", right: "5%", width: 460, height: 460, borderRadius: "50%",
            background: `radial-gradient(circle, ${ACCENT2}44, transparent 65%)`,
            filter: "blur(40px)", x: blob2X,
          }}
        />
        {/* grid */}
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
            backgroundSize: "80px 80px",
            maskImage: "radial-gradient(ellipse at center, #000 30%, transparent 75%)",
          }}
        />

        <motion.div
          className="max-w-5xl text-center relative z-10"
          style={{ rotateX: heroRotateX, rotateY: heroRotateY, transformStyle: "preserve-3d" }}
        >
          <p className="text-xs uppercase tracking-[0.6em] mb-6" style={{ color: ACCENT }}>
            <MaskReveal delay={0.1}>{profile.title}</MaskReveal>
          </p>
          <h1 className="font-bold mb-6" style={{ fontSize: "clamp(3.5rem, 11vw, 10rem)", letterSpacing: "-0.05em", lineHeight: 0.95 }}>
            <MaskReveal delay={0.2}>{profile.shortName}</MaskReveal>{" "}
            <MaskReveal delay={0.35}>
              <span
                style={{
                  backgroundImage: `linear-gradient(135deg, ${ACCENT}, ${ACCENT2})`,
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                Arumugam.
              </span>
            </MaskReveal>
          </h1>
          <p className="text-lg md:text-2xl mb-12 max-w-2xl mx-auto" style={{ color: "rgba(255,255,255,0.65)" }}>
            <MaskReveal delay={0.5}>{profile.tagline}</MaskReveal>
          </p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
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

        {/* scroll indicator */}
        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2 w-[1px] h-16"
          style={{ background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.4), transparent)" }}
          animate={{ y: [0, 20, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </section>

      {/* Scene 1 — About with parallax stats */}
      <ParallaxScene id={1} kicker="01 · about" title="Who's behind the keys.">
        <p className="text-lg leading-relaxed mb-4" style={{ color: "rgba(255,255,255,0.8)" }}>
          I'm a B.Tech student studying AI &amp; Data Science at {profile.school}. I build web apps end-to-end, with a soft spot for clean UI and animation. I'm comfortable across the stack — React, Node, Python — and I learn whatever the project needs next.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-10">
          {[
            { k: "CGPA", v: profile.cgpa },
            { k: "HSC", v: "91.5%" },
            { k: "Based in", v: profile.location.split(",")[0] },
            { k: "Available", v: "Internship" },
          ].map((s, i) => (
            <motion.div
              key={s.k}
              className="border-l-2 pl-4"
              style={{ borderColor: ACCENT }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="text-xs uppercase tracking-widest mb-1" style={{ color: "rgba(255,255,255,0.5)" }}>
                {s.k}
              </div>
              <div className="text-xl font-semibold">{s.v}</div>
            </motion.div>
          ))}
        </div>
      </ParallaxScene>

      {/* Scene 2 — Skills */}
      <ParallaxScene id={2} kicker="02 · craft" title="Tools I reach for.">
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
            <h3 className="text-sm uppercase tracking-widest mb-4" style={{ color: ACCENT2 }}>Soft</h3>
            <div className="space-y-3">
              {softSkills.map((s, i) => (
                <Bar key={s.name} name={s.name} level={s.level} delay={i * 0.05} color={ACCENT2} />
              ))}
            </div>
          </div>
        </div>
      </ParallaxScene>

      {/* Scene 3 — Projects (horizontal pinned scroll) */}
      <section id="scene-3" ref={projRef} style={{ height: `${projects.length * 70}vh`, position: "relative" }}>
        <div className="sticky top-0 h-screen flex flex-col justify-center overflow-hidden">
          <div className="px-6 mb-10 max-w-7xl mx-auto w-full">
            <p className="text-xs uppercase tracking-[0.5em] mb-4" style={{ color: ACCENT }}>
              <MaskReveal>03 · work</MaskReveal>
            </p>
            <h2 className="text-4xl md:text-6xl font-bold" style={{ letterSpacing: "-0.03em" }}>
              <MaskReveal delay={0.1}>Selected projects.</MaskReveal>
            </h2>
            <p className="mt-3 text-sm" style={{ color: "rgba(255,255,255,0.45)" }}>
              ↓ keep scrolling — projects slide across ↓
            </p>
          </div>
          <motion.div
            className="flex gap-6 pl-6 pr-[20vw]"
            style={{ x: horizontalX, willChange: "transform" }}
          >
            {projects.map((p, i) => (
              <motion.div
                key={p.id}
                className="flex-shrink-0 w-[80vw] md:w-[55vw] lg:w-[42vw] p-8 rounded-3xl border relative overflow-hidden"
                style={{
                  background: "rgba(255,255,255,0.03)",
                  borderColor: "rgba(255,255,255,0.08)",
                  minHeight: "55vh",
                }}
                whileHover={{ y: -8, borderColor: "rgba(255,255,255,0.25)" }}
              >
                <div className="text-xs uppercase tracking-[0.4em] mb-6" style={{ color: ACCENT }}>
                  / {String(i + 1).padStart(2, "0")}
                </div>
                <div
                  className="h-32 md:h-44 rounded-xl mb-6 flex items-center justify-center text-6xl"
                  style={{
                    background: `linear-gradient(135deg, ${["#1e3a5f", "#3b2a5f", "#1e5f4f", "#5f3a1e", "#5f1e3a", "#1e1e5f"][i % 6]}, ${BG})`,
                    border: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  {["💻", "💼", "👗", "📊", "🎵", "🎙️"][i % 6]}
                </div>
                <h3 className="text-2xl md:text-3xl font-semibold mb-3" style={{ letterSpacing: "-0.02em" }}>
                  {p.title.split("—")[0].trim()}
                </h3>
                <p className="text-sm mb-6" style={{ color: "rgba(255,255,255,0.65)" }}>
                  {p.description}
                </p>
                <div className="flex flex-wrap gap-2 mb-6">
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
                {p.liveUrl && (
                  <a
                    href={p.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-full"
                    style={{ background: ACCENT, color: BG, textDecoration: "none" }}
                  >
                    View live ↗
                  </a>
                )}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Scene 4 — Contact */}
      <ParallaxScene id={4} kicker="04 · contact" title="Let's build something.">
        <p className="text-lg mb-8" style={{ color: "rgba(255,255,255,0.7)" }}>
          Open to internships, freelance, and good ideas. The fastest way is email.
        </p>
        <div className="grid sm:grid-cols-2 gap-4">
          {contactLinks.map((l, i) => (
            <motion.a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-5 rounded-xl border group transition"
              style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.08)", textDecoration: "none" }}
              whileHover={{ x: 6, borderColor: "rgba(255,255,255,0.3)" }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <div>
                <div className="text-xs uppercase tracking-widest mb-1" style={{ color: ACCENT }}>{l.label}</div>
                <div className="text-base text-white">{l.value}</div>
              </div>
              <span className="text-white/40 group-hover:text-white transition">→</span>
            </motion.a>
          ))}
        </div>
      </ParallaxScene>

      <footer className="text-center py-12 text-xs relative z-10" style={{ color: "rgba(255,255,255,0.4)" }}>
        © 2026 {profile.name} · designed and built with care.
      </footer>

      {/* Scene dots */}
      <div className="fixed right-6 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-3">
        {[0, 1, 2, 3, 4].map((n) => (
          <button
            key={n}
            onClick={() => scrollToScene(n)}
            className="w-2.5 h-2.5 rounded-full transition-all hover:scale-150"
            style={{
              background: activeScene === n ? ACCENT : "rgba(255,255,255,0.3)",
              boxShadow: activeScene === n ? `0 0 12px ${ACCENT}` : "none",
            }}
            aria-label={`Scene ${n}`}
          />
        ))}
      </div>
    </div>
  );
}

/* =========================================================================
   Scene wrapper with parallax title
   ========================================================================= */
function ParallaxScene({
  id, kicker, title, children,
}: { id: number; kicker: string; title: string; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [80, -80]);
  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0.3, 1, 1, 0.3]);

  return (
    <section
      ref={ref}
      id={`scene-${id}`}
      className="min-h-screen flex items-center px-6 py-24 relative overflow-hidden"
    >
      <motion.div
        className="absolute inset-0 pointer-events-none opacity-30"
        style={{
          backgroundImage: `radial-gradient(circle at ${id % 2 ? "20% 30%" : "80% 70%"}, ${id % 2 ? ACCENT : ACCENT2}22, transparent 50%)`,
          y,
        }}
      />
      <motion.div className="max-w-5xl mx-auto w-full relative z-10" style={{ opacity }}>
        <p className="text-xs uppercase tracking-[0.5em] mb-4" style={{ color: ACCENT }}>
          <MaskReveal>{kicker}</MaskReveal>
        </p>
        <h2 className="text-4xl md:text-6xl font-bold mb-10" style={{ letterSpacing: "-0.03em" }}>
          <MaskReveal delay={0.1}>{title}</MaskReveal>
        </h2>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
        >
          {children}
        </motion.div>
      </motion.div>
    </section>
  );
}

function Bar({ name, level, delay, color = ACCENT }: { name: string; level: number; delay: number; color?: string }) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span style={{ color: "rgba(255,255,255,0.85)" }}>{name}</span>
        <span style={{ color: "rgba(255,255,255,0.45)" }}>{level}</span>
      </div>
      <div className="h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          whileInView={{ width: `${level}%` }}
          viewport={{ once: true }}
          transition={{ delay, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  );
}
