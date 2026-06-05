import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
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
      { title: "Bubblegum Portfolio — Raghul Arumugam" },
      { name: "description", content: "A Y2K bubblegum portfolio: hot pink, electric blue, sparkles, stickers and chrome." },
      { property: "og:title", content: "Bubblegum Portfolio — Raghul Arumugam" },
      { property: "og:description", content: "Hot pink + electric blue Y2K developer portfolio." },
    ],
  }),
  component: Bubblegum,
});

const PINK = "#ff3d8b";
const PINK_SOFT = "#ff6bcb";
const BLUE = "#4cc9f0";
const PURPLE = "#7209b7";

function Sparkle({ delay = 0, x = "50%", y = "50%", size = 14 }: { delay?: number; x?: string; y?: string; size?: number }) {
  return (
    <motion.div
      className="absolute pointer-events-none"
      style={{ left: x, top: y, width: size, height: size, color: "#fff" }}
      animate={{ scale: [0, 1.2, 0], rotate: [0, 90, 180], opacity: [0, 1, 0] }}
      transition={{ duration: 1.8, delay, repeat: Infinity, repeatDelay: Math.random() * 2 }}
    >
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" />
      </svg>
    </motion.div>
  );
}

function ChromeText({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={className}
      style={{
        backgroundImage: `linear-gradient(180deg, #fff 0%, ${PINK_SOFT} 35%, ${BLUE} 55%, #fff 65%, ${PINK} 100%)`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        WebkitTextStroke: "1.5px " + PURPLE,
        textShadow: `0 4px 0 ${PURPLE}, 0 6px 30px ${PINK}aa`,
        fontFamily: "'Bungee', 'Bagel Fat One', sans-serif",
      }}
    >
      {children}
    </span>
  );
}

function StickerBadge({ children, color, rotate = 0 }: { children: React.ReactNode; color: string; rotate?: number }) {
  return (
    <motion.div
      className="inline-block px-4 py-2 font-bold text-white relative"
      style={{
        background: color,
        transform: `rotate(${rotate}deg)`,
        borderRadius: "14px",
        border: "3px solid #fff",
        boxShadow: `0 4px 0 ${PURPLE}, 0 0 0 5px ${color}, 0 0 25px ${color}aa`,
        fontFamily: "'Bungee', sans-serif",
        fontSize: "0.85rem",
        letterSpacing: "0.05em",
      }}
      whileHover={{ scale: 1.1, rotate: rotate + 5 }}
    >
      {children}
    </motion.div>
  );
}

function Bubblegum() {
  return (
    <div
      className="min-h-screen relative overflow-hidden"
      style={{
        background: `
          radial-gradient(circle at 15% 20%, ${PINK_SOFT}55, transparent 40%),
          radial-gradient(circle at 85% 30%, ${BLUE}55, transparent 40%),
          radial-gradient(circle at 50% 80%, ${PURPLE}66, transparent 50%),
          linear-gradient(135deg, #fef0f8 0%, #e8f4ff 100%)
        `,
        fontFamily: "'Quicksand', system-ui, sans-serif",
        cursor: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'><text y='20' font-size='20'>💖</text></svg>\") 0 0, auto",
      }}
    >
      {/* Top nav */}
      <div className="flex justify-between items-center px-6 py-5 relative z-20">
        <Link to="/" className="font-bold" style={{ color: PURPLE, textDecoration: "none", fontFamily: "'Bungee', sans-serif" }}>
          ← back
        </Link>
        <span className="text-xs font-bold" style={{ color: PINK }}>
          ✦ bubblegum edition ✦
        </span>
      </div>

      {/* Floating sparkles */}
      {Array.from({ length: 14 }).map((_, i) => (
        <Sparkle
          key={i}
          delay={i * 0.2}
          x={`${(i * 67) % 100}%`}
          y={`${(i * 41) % 100}%`}
          size={6 + (i % 4) * 4}
        />
      ))}

      {/* Hero */}
      <section className="px-6 py-12 md:py-20 max-w-5xl mx-auto relative">
        <motion.div
          className="flex gap-2 mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <StickerBadge color={PINK} rotate={-4}>★ new ★</StickerBadge>
          <StickerBadge color={BLUE} rotate={3}>cool girl</StickerBadge>
          <StickerBadge color={PURPLE} rotate={-2}>2026</StickerBadge>
        </motion.div>
        <motion.h1
          className="text-5xl md:text-8xl leading-none mb-6"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, type: "spring" }}
        >
          <ChromeText>hi, i'm</ChromeText>
          <br />
          <ChromeText>{profile.shortName}!!</ChromeText>
        </motion.h1>
        <motion.p
          className="text-xl md:text-2xl font-bold max-w-2xl"
          style={{ color: PURPLE }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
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
          transition={{ delay: 0.6 }}
        >
          <a
            href={profile.resumeUrl}
            download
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
          </a>
          <a
            href={`mailto:${profile.email}`}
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
          </a>
        </motion.div>
      </section>

      {/* Marquee */}
      <div
        className="overflow-hidden py-4 my-8"
        style={{
          background: `linear-gradient(90deg, ${PINK} 0%, ${BLUE} 50%, ${PURPLE} 100%)`,
          borderTop: "4px solid #fff",
          borderBottom: "4px solid #fff",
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
              {["react.js ✿", "python ✿", "node.js ✿", "tailwind ✿", "framer motion ✿", "git ✿", "node ✿", "ux ✿"].map(
                (w, i) => (
                  <span key={i}>{w}</span>
                )
              )}
            </div>
          ))}
        </motion.div>
      </div>

      {/* Skills as stickers */}
      <section className="px-6 py-12 max-w-5xl mx-auto">
        <h2 className="text-4xl md:text-5xl mb-8">
          <ChromeText>skills 💅</ChromeText>
        </h2>
        <div className="flex flex-wrap gap-4">
          {[...technicalSkills, ...softSkills].map((s, i) => {
            const colors = [PINK, BLUE, PURPLE, PINK_SOFT];
            const c = colors[i % colors.length];
            return (
              <motion.div
                key={s.name}
                initial={{ opacity: 0, scale: 0 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04, type: "spring" }}
              >
                <StickerBadge color={c} rotate={(i % 2 === 0 ? -1 : 1) * (2 + (i % 4))}>
                  {s.name} · {s.level}
                </StickerBadge>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Projects as polaroids */}
      <section className="px-6 py-12 max-w-5xl mx-auto">
        <h2 className="text-4xl md:text-5xl mb-10">
          <ChromeText>my lil projects 📸</ChromeText>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((p, i) => (
            <motion.div
              key={p.id}
              className="bg-white p-4 pb-10"
              style={{
                transform: `rotate(${i % 2 === 0 ? -2 : 2}deg)`,
                boxShadow: `0 12px 30px ${PURPLE}33, 0 0 0 1px ${PINK_SOFT}55`,
                borderRadius: 6,
              }}
              initial={{ opacity: 0, y: 40, rotate: 0 }}
              whileInView={{ opacity: 1, y: 0, rotate: i % 2 === 0 ? -2 : 2 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ rotate: 0, scale: 1.04 }}
            >
              <div
                className="h-40 flex items-center justify-center text-6xl mb-4"
                style={{
                  background: `linear-gradient(135deg, ${[PINK, BLUE, PURPLE, PINK_SOFT][i % 4]}, #fff)`,
                  borderRadius: 4,
                }}
              >
                {["💻", "💼", "👗", "📊", "🎵", "🎙️"][i % 6]}
              </div>
              <h3 className="font-bold text-lg mb-2" style={{ color: PURPLE, fontFamily: "'Bungee', sans-serif" }}>
                {p.title.split("—")[0].trim()}
              </h3>
              <p className="text-sm mb-3" style={{ color: "#555" }}>{p.description}</p>
              <div className="flex flex-wrap gap-1 text-xs font-bold" style={{ color: PINK }}>
                {p.tech.map((t) => (
                  <span key={t}>#{t.toLowerCase().replace(/\s+/g, "")}</span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section className="px-6 py-16 max-w-3xl mx-auto text-center">
        <h2 className="text-4xl md:text-5xl mb-6">
          <ChromeText>let's be friends 💖</ChromeText>
        </h2>
        <p className="text-lg mb-8 font-bold" style={{ color: PURPLE }}>
          slide into my inbox · we'll build something cute together
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {contactLinks.map((l, i) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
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
            </a>
          ))}
        </div>
        <p className="mt-12 text-xs font-bold" style={{ color: PURPLE }}>
          made with 💖 by {profile.name}
        </p>
      </section>
    </div>
  );
}
