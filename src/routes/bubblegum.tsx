import { createFileRoute, Link } from "@tanstack/react-router";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
  AnimatePresence,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  profile,
  technicalSkills,
  softSkills,
  projects,
  contactLinks,
} from "@/content/portfolio";

export const Route = createFileRoute("/bubblegum")({
  head: () => ({
    meta: [
      { title: "Bubblegum — Raghul Arumugam" },
      { name: "description", content: "Y2K bubblegum portfolio: 3D hearts, parallax layers, draggable stickers and chrome type." },
      { property: "og:title", content: "Bubblegum — Raghul Arumugam" },
      { property: "og:description", content: "Hot pink + electric blue Y2K developer portfolio." },
    ],
  }),
  component: Bubblegum,
});

const PINK = "#ff3d8b";
const PINK_SOFT = "#ff6bcb";
const BLUE = "#4cc9f0";
const PURPLE = "#7209b7";
const YELLOW = "#ffd166";

/* ------------------------- Cursor trail (sparkles) ------------------------ */
function CursorTrail() {
  const [trail, setTrail] = useState<{ x: number; y: number; id: number; e: string }[]>([]);
  useEffect(() => {
    let id = 0;
    const emojis = ["✨", "💖", "⭐", "💫", "🌸", "🩷"];
    let last = 0;
    const onMove = (e: MouseEvent) => {
      const now = performance.now();
      if (now - last < 40) return;
      last = now;
      const item = { x: e.clientX, y: e.clientY, id: id++, e: emojis[id % emojis.length] };
      setTrail((t) => [...t.slice(-14), item]);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);
  return (
    <div className="fixed inset-0 pointer-events-none z-[60]">
      <AnimatePresence>
        {trail.map((p) => (
          <motion.span
            key={p.id}
            initial={{ opacity: 1, scale: 1, x: p.x, y: p.y }}
            animate={{ opacity: 0, scale: 0.4, y: p.y - 40 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9 }}
            style={{ position: "fixed", left: 0, top: 0, fontSize: 18 }}
          >
            {p.e}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------ Parallax blobs ---------------------------- */
function ParallaxBlobs() {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 50, damping: 20 });
  const sy = useSpring(my, { stiffness: 50, damping: 20 });
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mx.set((e.clientX / window.innerWidth - 0.5) * 2);
      my.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [mx, my]);

  const layers = [
    { color: PINK_SOFT, size: 520, depth: 80, top: "5%", left: "-8%" },
    { color: BLUE, size: 420, depth: 60, top: "30%", left: "75%" },
    { color: PURPLE, size: 360, depth: 100, top: "70%", left: "10%" },
    { color: YELLOW, size: 280, depth: 50, top: "85%", left: "70%" },
    { color: PINK, size: 340, depth: 90, top: "50%", left: "45%" },
  ];

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" style={{ filter: "blur(60px)", opacity: 0.55 }}>
      {layers.map((l, i) => {
        const x = useTransform(sx, [-1, 1], [-l.depth, l.depth]);
        const y = useTransform(sy, [-1, 1], [-l.depth, l.depth]);
        return (
          <motion.div
            key={i}
            style={{
              position: "absolute",
              top: l.top,
              left: l.left,
              width: l.size,
              height: l.size,
              background: l.color,
              borderRadius: "50%",
              x,
              y,
            }}
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 6 + i, repeat: Infinity, ease: "easeInOut" }}
          />
        );
      })}
    </div>
  );
}

/* ------------------------------ 3D tilt card ------------------------------ */
function TiltCard({ children, className = "", style = {} }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 15 });
  const sry = useSpring(ry, { stiffness: 200, damping: 15 });
  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = ref.current!.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * 18);
    rx.set(-py * 18);
  };
  const onLeave = () => { rx.set(0); ry.set(0); };
  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ rotateX: srx, rotateY: sry, transformStyle: "preserve-3d", perspective: 1000, ...style }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function ChromeText({ children, className = "", size = "8rem" }: { children: React.ReactNode; className?: string; size?: string }) {
  return (
    <span
      className={className}
      style={{
        fontSize: size,
        backgroundImage: `linear-gradient(180deg, #fff 0%, ${PINK_SOFT} 30%, ${BLUE} 50%, #fff 62%, ${PINK} 100%)`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        WebkitTextStroke: "2px " + PURPLE,
        textShadow: `0 6px 0 ${PURPLE}, 0 10px 40px ${PINK}aa`,
        fontFamily: "'Bungee', sans-serif",
        lineHeight: 0.9,
        display: "inline-block",
      }}
    >
      {children}
    </span>
  );
}

function Sticker({
  children, color, rotate = 0, draggable = false,
}: { children: React.ReactNode; color: string; rotate?: number; draggable?: boolean }) {
  return (
    <motion.div
      drag={draggable}
      dragMomentum={false}
      whileDrag={{ scale: 1.15, zIndex: 50 }}
      whileHover={{ scale: 1.1, rotate: rotate + 6 }}
      className="inline-block px-4 py-2 font-bold text-white relative select-none"
      style={{
        background: color,
        transform: `rotate(${rotate}deg)`,
        borderRadius: 14,
        border: "3px solid #fff",
        boxShadow: `0 4px 0 ${PURPLE}, 0 0 0 5px ${color}, 0 0 25px ${color}aa`,
        fontFamily: "'Bungee', sans-serif",
        fontSize: "0.85rem",
        letterSpacing: "0.05em",
        cursor: draggable ? "grab" : "pointer",
      }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------- Floating 3D hearts ----------------------- */
function FloatingHearts() {
  const { scrollYProgress } = useScroll();
  return (
    <div className="fixed inset-0 pointer-events-none" style={{ perspective: 800 }}>
      {Array.from({ length: 12 }).map((_, i) => {
        const yT = useTransform(scrollYProgress, [0, 1], [0, -300 - i * 40]);
        const rot = useTransform(scrollYProgress, [0, 1], [0, 360]);
        return (
          <motion.div
            key={i}
            style={{
              position: "absolute",
              left: `${(i * 83) % 100}%`,
              top: `${(i * 47) % 100}%`,
              fontSize: 18 + (i % 5) * 8,
              y: yT,
              rotate: rot,
              filter: "drop-shadow(0 6px 12px rgba(255,61,139,0.5))",
            }}
            animate={{ y: [0, -20, 0] }}
            transition={{ duration: 3 + i * 0.2, repeat: Infinity, ease: "easeInOut" }}
          >
            {["💖", "✨", "🩷", "⭐", "🌸", "💎"][i % 6]}
          </motion.div>
        );
      })}
    </div>
  );
}

function Bubblegum() {
  return (
    <div
      className="min-h-screen relative overflow-x-hidden"
      style={{
        background: `linear-gradient(135deg, #fef0f8 0%, #e8f4ff 50%, #fff0fa 100%)`,
        fontFamily: "'Quicksand', system-ui, sans-serif",
        cursor: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='28' height='28' viewBox='0 0 24 24'><text y='20' font-size='20'>💖</text></svg>\") 0 0, auto",
      }}
    >
      <ParallaxBlobs />
      <FloatingHearts />
      <CursorTrail />

      {/* Top nav */}
      <div className="flex justify-between items-center px-6 py-5 relative z-20">
        <Link to="/" className="font-bold" style={{ color: PURPLE, textDecoration: "none", fontFamily: "'Bungee', sans-serif" }}>
          ← back
        </Link>
        <span className="text-xs font-bold" style={{ color: PINK }}>✦ bubblegum.exe ✦</span>
      </div>

      {/* HERO - asymmetric magazine */}
      <section className="px-6 pt-8 pb-24 max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-12 gap-4 items-center">
          <motion.div
            className="col-span-12 md:col-span-7"
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex gap-2 mb-6 flex-wrap">
              <Sticker color={PINK} rotate={-4} draggable>★ new ★</Sticker>
              <Sticker color={BLUE} rotate={3} draggable>cool girl</Sticker>
              <Sticker color={PURPLE} rotate={-2} draggable>2026</Sticker>
              <Sticker color={YELLOW} rotate={5} draggable>drag me ✦</Sticker>
            </div>
            <h1 className="leading-none">
              <ChromeText size="clamp(3rem, 9vw, 8rem)">hi, i'm</ChromeText>
              <br />
              <ChromeText size="clamp(3.5rem, 11vw, 10rem)">{profile.shortName}!!</ChromeText>
            </h1>
            <motion.p
              className="text-xl md:text-2xl font-bold max-w-xl mt-8"
              style={{ color: PURPLE }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              a developer who codes with{" "}
              <span style={{ background: PINK, color: "#fff", padding: "0 8px", borderRadius: 6 }}>love</span>,
              ships with{" "}
              <span style={{ background: BLUE, color: "#fff", padding: "0 8px", borderRadius: 6 }}>vibes</span>,
              and debugs with{" "}
              <span style={{ background: PURPLE, color: "#fff", padding: "0 8px", borderRadius: 6 }}>glitter</span>. ✨
            </motion.p>

            <motion.div
              className="mt-10 flex flex-wrap gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <motion.a
                href={profile.resumeUrl}
                download
                whileHover={{ scale: 1.06, y: -3 }}
                whileTap={{ scale: 0.97 }}
                className="px-7 py-4 font-bold text-white"
                style={{
                  background: `linear-gradient(135deg, ${PINK}, ${PURPLE})`,
                  borderRadius: 999,
                  boxShadow: `0 6px 0 ${PURPLE}, 0 10px 25px ${PINK}77`,
                  textDecoration: "none",
                  fontFamily: "'Bungee', sans-serif",
                  letterSpacing: "0.05em",
                }}
              >
                💌 grab my resume
              </motion.a>
              <motion.a
                href={`mailto:${profile.email}`}
                whileHover={{ scale: 1.06, y: -3 }}
                whileTap={{ scale: 0.97 }}
                className="px-7 py-4 font-bold"
                style={{
                  background: "#fff",
                  color: PURPLE,
                  borderRadius: 999,
                  border: `3px solid ${BLUE}`,
                  boxShadow: `0 6px 0 ${BLUE}`,
                  textDecoration: "none",
                  fontFamily: "'Bungee', sans-serif",
                  letterSpacing: "0.05em",
                }}
              >
                ✉ say hi
              </motion.a>
            </motion.div>
          </motion.div>

          {/* 3D floating CD / avatar */}
          <motion.div
            className="col-span-12 md:col-span-5 flex justify-center"
            initial={{ opacity: 0, scale: 0.5, rotate: -30 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1, type: "spring" }}
          >
            <TiltCard className="relative" style={{ width: 320, height: 320 }}>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: "50%",
                  background: `conic-gradient(from 0deg, ${PINK}, ${BLUE}, ${PURPLE}, ${YELLOW}, ${PINK})`,
                  boxShadow: `0 30px 80px ${PINK}66, inset 0 0 60px rgba(255,255,255,0.4)`,
                  position: "relative",
                  transform: "translateZ(40px)",
                }}
              >
                <div style={{
                  position: "absolute", inset: "12%", borderRadius: "50%",
                  background: `radial-gradient(circle, #fff, ${PINK_SOFT}33)`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 80,
                }}>
                  💿
                </div>
                <div style={{
                  position: "absolute", top: "50%", left: "50%",
                  transform: "translate(-50%, -50%)",
                  width: 40, height: 40, borderRadius: "50%",
                  background: PURPLE, border: "4px solid #fff",
                }} />
              </motion.div>
              {/* floating stickers around CD */}
              <motion.div
                style={{ position: "absolute", top: -20, right: -10, transform: "translateZ(80px)" }}
                animate={{ y: [0, -10, 0], rotate: [0, 10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <Sticker color={PINK} rotate={-10}>♥ vibes</Sticker>
              </motion.div>
              <motion.div
                style={{ position: "absolute", bottom: -10, left: -20, transform: "translateZ(60px)" }}
                animate={{ y: [0, 10, 0], rotate: [0, -8, 0] }}
                transition={{ duration: 3.5, repeat: Infinity }}
              >
                <Sticker color={BLUE} rotate={8}>✦ y2k</Sticker>
              </motion.div>
            </TiltCard>
          </motion.div>
        </div>
      </section>

      {/* Marquee */}
      <div
        className="overflow-hidden py-4 relative z-10"
        style={{
          background: `linear-gradient(90deg, ${PINK} 0%, ${BLUE} 50%, ${PURPLE} 100%)`,
          borderTop: "4px solid #fff",
          borderBottom: "4px solid #fff",
          transform: "rotate(-2deg)",
          marginLeft: "-2%",
          width: "104%",
        }}
      >
        <motion.div
          className="flex gap-10 whitespace-nowrap"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
          style={{ fontFamily: "'Bungee', sans-serif" }}
        >
          {Array.from({ length: 2 }).map((_, dup) => (
            <div key={dup} className="flex gap-10 text-white text-xl">
              {["react.js ✿", "python ✿", "node.js ✿", "tailwind ✿", "framer motion ✿", "git ✿", "ai ✿", "ux ✿", "y2k ✿"].map(
                (w, i) => (<span key={i}>{w}</span>)
              )}
            </div>
          ))}
        </motion.div>
      </div>

      {/* SKILLS as draggable stickers */}
      <section className="px-6 py-20 max-w-6xl mx-auto relative z-10">
        <motion.h2
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="mb-4"
        >
          <ChromeText size="clamp(2.5rem, 6vw, 5rem)">skills 💅</ChromeText>
        </motion.h2>
        <p className="mb-10 font-bold text-sm" style={{ color: PURPLE }}>↓ drag them around, they're sticky ↓</p>
        <div className="flex flex-wrap gap-4">
          {[...technicalSkills, ...softSkills].map((s, i) => {
            const colors = [PINK, BLUE, PURPLE, PINK_SOFT, YELLOW];
            const c = colors[i % colors.length];
            return (
              <motion.div
                key={s.name}
                initial={{ opacity: 0, scale: 0 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04, type: "spring" }}
              >
                <Sticker color={c} rotate={(i % 2 === 0 ? -1 : 1) * (2 + (i % 4))} draggable>
                  {s.name} · {s.level}
                </Sticker>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* PROJECTS - 3D tilt polaroids in asymmetric grid */}
      <section className="px-6 py-20 max-w-7xl mx-auto relative z-10">
        <motion.h2
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="mb-12"
        >
          <ChromeText size="clamp(2.5rem, 6vw, 5rem)">my lil projects 📸</ChromeText>
        </motion.h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {projects.map((p, i) => {
            const tilt = i % 2 === 0 ? -3 : 3;
            const offset = i % 3 === 1 ? "translate-y-8" : "";
            return (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 60, rotate: 0 }}
                whileInView={{ opacity: 1, y: 0, rotate: tilt }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, type: "spring" }}
                className={offset}
                style={{ perspective: 1000 }}
              >
                <TiltCard
                  className="bg-white p-4 pb-10"
                  style={{
                    boxShadow: `0 20px 50px ${PURPLE}33, 0 0 0 1px ${PINK_SOFT}55`,
                    borderRadius: 6,
                  }}
                >
                  <div
                    className="h-44 flex items-center justify-center text-7xl mb-4 relative overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${[PINK, BLUE, PURPLE, PINK_SOFT, YELLOW][i % 5]}, #fff)`,
                      borderRadius: 4,
                      transform: "translateZ(40px)",
                    }}
                  >
                    <motion.span
                      animate={{ scale: [1, 1.1, 1], rotate: [0, 8, 0] }}
                      transition={{ duration: 4, repeat: Infinity }}
                    >
                      {["💻", "💼", "👗", "📊", "🎵", "🎙️"][i % 6]}
                    </motion.span>
                    <Sticker color={PINK} rotate={-12}><span style={{ fontSize: 10 }}>♥ pick me</span></Sticker>
                  </div>
                  <h3 className="font-bold text-lg mb-2" style={{ color: PURPLE, fontFamily: "'Bungee', sans-serif" }}>
                    {p.title.split("—")[0].trim()}
                  </h3>
                  <p className="text-sm mb-3" style={{ color: "#555" }}>{p.description}</p>
                  <div className="flex flex-wrap gap-1 text-xs font-bold" style={{ color: PINK }}>
                    {p.tech.map((t) => (<span key={t}>#{t.toLowerCase().replace(/\s+/g, "")}</span>))}
                  </div>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* CONTACT */}
      <section className="px-6 py-20 max-w-3xl mx-auto text-center relative z-10">
        <motion.h2
          initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="mb-6"
        >
          <ChromeText size="clamp(2.5rem, 6vw, 5rem)">let's be friends 💖</ChromeText>
        </motion.h2>
        <p className="text-lg mb-8 font-bold" style={{ color: PURPLE }}>
          slide into my inbox · we'll build something cute together
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {contactLinks.map((l, i) => (
            <motion.a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.08, y: -4, rotate: i % 2 ? 3 : -3 }}
              className="px-5 py-3 font-bold"
              style={{
                background: [PINK, BLUE, PURPLE, PINK_SOFT][i % 4],
                color: "#fff",
                borderRadius: 999,
                border: "3px solid #fff",
                boxShadow: `0 4px 0 ${PURPLE}`,
                textDecoration: "none",
                fontFamily: "'Bungee', sans-serif",
                fontSize: "0.85rem",
              }}
            >
              {l.icon} {l.label}
            </motion.a>
          ))}
        </div>
        <p className="mt-16 text-xs font-bold" style={{ color: PURPLE }}>
          made with 💖 by {profile.name}
        </p>
      </section>
    </div>
  );
}
