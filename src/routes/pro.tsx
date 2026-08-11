import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { profile, projects, technicalSkills, softSkills, contactLinks } from "@/content/portfolio";

export const Route = createFileRoute("/pro")({
  head: () => ({
    meta: [
      { title: `${profile.name} — The Sketch Museum Portfolio` },
      {
        name: "description",
        content:
          "Walk through a hand-drawn museum of projects, skills and experiments by Raghul Arumugam — a 3D sketchbook portfolio you explore room by room.",
      },
      { property: "og:title", content: `${profile.name} — The Sketch Museum` },
      {
        property: "og:description",
        content: "A hand-drawn 3D museum portfolio: gallery of projects, studio, lab and guestbook.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SketchMuseum,
});

/* ---------------- shared sketch styling ---------------- */

const hand = "'Architects Daughter', 'Patrick Hand', cursive";
const script = "'Caveat', cursive";
const ink = "#1f1f1f";
const paper = "#f7f5f0";

const paperTexture =
  "repeating-linear-gradient(102deg, rgba(0,0,0,0.018) 0 1px, transparent 1px 4px), repeating-linear-gradient(6deg, rgba(0,0,0,0.014) 0 1px, transparent 1px 6px)";

function SketchFrame({
  children,
  className = "",
  rotate = 0,
}: {
  children: React.ReactNode;
  className?: string;
  rotate?: number;
}) {
  return (
    <div
      className={`relative ${className}`}
      style={{
        background: paper,
        backgroundImage: paperTexture,
        border: `2px solid ${ink}`,
        borderRadius: "14px 10px 16px 8px",
        boxShadow: `3px 4px 0 ${ink}`,
        transform: `rotate(${rotate}deg)`,
      }}
    >
      <div
        className="pointer-events-none absolute inset-[3px]"
        style={{ border: `1px dashed rgba(31,31,31,0.35)`, borderRadius: "12px 8px 14px 6px" }}
      />
      {children}
    </div>
  );
}

/* ---------------- rooms ---------------- */

type RoomId = "gallery" | "studio" | "lab" | "guestbook";

const doors: { id: RoomId; label: string; sub: string; x: number; side: "left" | "right"; icon: string }[] = [
  { id: "studio", label: "THE STUDIO", sub: "who I am", x: -1, side: "left", icon: "✎" },
  { id: "gallery", label: "THE GALLERY", sub: "my projects", x: 1, side: "right", icon: "▣" },
  { id: "lab", label: "THE LAB", sub: "skills & tools", x: -1, side: "left", icon: "⚗" },
  { id: "guestbook", label: "THE GUESTBOOK", sub: "say hello", x: 1, side: "right", icon: "✉" },
];

function SketchMuseum() {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [room, setRoom] = useState<RoomId | null>(null);
  const [depth, setDepth] = useState(0); // corridor walk 0..1
  const [entering, setEntering] = useState<RoomId | null>(null);

  useEffect(() => {
    let raf = 0;
    let v = 0;
    const tick = () => {
      v += Math.random() * 3.4;
      setProgress(Math.min(100, v));
      if (v < 100) raf = requestAnimationFrame(tick);
      else setTimeout(() => setLoading(false), 700);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // corridor walk via wheel / keys
  useEffect(() => {
    if (loading || room) return;
    const onWheel = (e: WheelEvent) => {
      setDepth((d) => Math.max(0, Math.min(1, d + e.deltaY * 0.0011)));
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        setDepth((d) => Math.max(0, Math.min(1, d + (e.key === "ArrowDown" ? 0.12 : -0.12))));
      }
      if (e.key === "Escape") setRoom(null);
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
    };
  }, [loading, room]);

  const enter = (id: RoomId) => {
    setEntering(id);
    setTimeout(() => {
      setRoom(id);
      setEntering(null);
    }, 750);
  };

  return (
    <div
      className="relative min-h-screen overflow-hidden"
      style={{ background: paper, backgroundImage: paperTexture, color: ink, fontFamily: hand }}
    >
      {/* grain + vignette */}
      <div
        className="pointer-events-none fixed inset-0 z-40"
        style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(31,31,31,0.16) 100%)" }}
      />

      <AnimatePresence>{loading && <Preloader progress={progress} />}</AnimatePresence>

      {/* top bar */}
      {!loading && (
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="fixed left-0 right-0 top-0 z-30 flex items-center justify-between px-5 py-4"
        >
          <Link to="/" style={{ color: ink, textDecoration: "none" }} className="text-sm">
            <span style={{ borderBottom: `2px solid ${ink}` }}>← leave the museum</span>
          </Link>
          <p className="hidden text-xs tracking-[0.3em] sm:block" style={{ opacity: 0.6 }}>
            {profile.name.toUpperCase()} · SKETCH MUSEUM
          </p>
          {room ? (
            <button onClick={() => setRoom(null)} className="text-sm" style={{ borderBottom: `2px solid ${ink}` }}>
              back to corridor
            </button>
          ) : (
            <span className="text-xs" style={{ opacity: 0.5 }}>
              scroll to walk
            </span>
          )}
        </motion.div>
      )}

      {/* corridor */}
      <AnimatePresence>
        {!loading && !room && (
          <motion.div
            key="corridor"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Corridor depth={depth} entering={entering} onEnter={enter} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* rooms */}
      <AnimatePresence mode="wait">
        {room === "gallery" && <GalleryRoom key="gallery" />}
        {room === "studio" && <StudioRoom key="studio" />}
        {room === "lab" && <LabRoom key="lab" />}
        {room === "guestbook" && <GuestbookRoom key="guestbook" />}
      </AnimatePresence>
    </div>
  );
}

/* ---------------- preloader ---------------- */

function Preloader({ progress }: { progress: number }) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center"
      style={{ background: paper, backgroundImage: paperTexture }}
      exit={{ y: "-100%" }}
      transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
    >
      <svg viewBox="0 0 300 120" className="w-[70vw] max-w-md">
        <motion.path
          d="M8 96 C 40 96, 44 22, 74 30 C 104 38, 100 100, 132 92 C 164 84, 158 18, 192 26 C 226 34, 220 98, 252 90 C 274 85, 282 60, 292 44"
          fill="none"
          stroke={ink}
          strokeWidth="2.4"
          strokeLinecap="round"
          style={{ pathLength: progress / 100 }}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: progress / 100 }}
          transition={{ duration: 0.2 }}
        />
      </svg>
      <p className="mt-2 text-5xl" style={{ fontFamily: script }}>
        {Math.round(progress)}%
      </p>
      <p className="mt-1 text-xs tracking-[0.4em]" style={{ opacity: 0.55 }}>
        SKETCHING THE MUSEUM
      </p>
    </motion.div>
  );
}

/* ---------------- corridor (CSS 3D) ---------------- */

const wallArt = [
  { z: -300, side: "left" as const, w: 150, h: 110, label: "sketch #1" },
  { z: -640, side: "right" as const, w: 190, h: 130, label: "study of light" },
  { z: -900, side: "left" as const, w: 130, h: 170, label: "self portrait" },
  { z: -1400, side: "right" as const, w: 160, h: 120, label: "wireframes" },
  { z: -1750, side: "left" as const, w: 200, h: 140, label: "night notes" },
  { z: -2100, side: "right" as const, w: 140, h: 180, label: "the plan" },
  { z: -2500, side: "left" as const, w: 170, h: 120, label: "loose lines" },
];

const arches = [-200, -560, -920, -1280, -1640, -2000, -2360, -2720];
const lamps = [-380, -740, -1100, -1460, -1820, -2180, -2540];
const props3d = [
  { z: -450, side: "right" as const, kind: "plant" as const },
  { z: -1000, side: "left" as const, kind: "bench" as const },
  { z: -1600, side: "right" as const, kind: "plant" as const },
  { z: -2200, side: "left" as const, kind: "bench" as const },
];

function SketchDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <filter id="wobble">
        <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" result="n" seed="7" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}

function Corridor({
  depth,
  entering,
  onEnter,
}: {
  depth: number;
  entering: RoomId | null;
  onEnter: (id: RoomId) => void;
}) {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      setMouse({ x: (e.clientX / window.innerWidth - 0.5) * 2, y: (e.clientY / window.innerHeight - 0.5) * 2 });
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  const walk = depth * 2400;

  return (
    <div
      className="relative flex h-screen items-center justify-center"
      style={{ perspective: "820px", perspectiveOrigin: "50% 48%" }}
    >
      <SketchDefs />

      {/* static room shell — floor, walls, end-of-hall light (never walks away) */}
      <div className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
        {/* floor */}
        <div
          className="absolute left-1/2 top-1/2 origin-top"
          style={{
            width: "300vw",
            height: "600vh",
            marginLeft: "-150vw",
            transform: "rotateX(78deg) translateZ(-140px)",
            background: paper,
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(31,31,31,0.45) 0 1.5px, transparent 1.5px 84px), repeating-linear-gradient(0deg, rgba(31,31,31,0.14) 0 1px, transparent 1px 150px)",
          }}
        />
        {/* ceiling */}
        <div
          className="absolute bottom-1/2 left-1/2 origin-bottom"
          style={{
            width: "300vw",
            height: "600vh",
            marginLeft: "-150vw",
            transform: "rotateX(-78deg) translateZ(-140px)",
            background: paper,
            backgroundImage: "repeating-linear-gradient(0deg, rgba(31,31,31,0.10) 0 1px, transparent 1px 180px)",
          }}
        />
        <SideWall side="left" />
        <SideWall side="right" />

        {/* vanishing light at end of hall */}
        <motion.div
          className="absolute left-1/2 top-[40%]"
          style={{
            width: 150,
            height: 110,
            marginLeft: -75,
            transform: "translateZ(-1200px)",
            background: "#ffffff",
            boxShadow: "0 0 120px 80px rgba(255,255,255,0.95)",
            border: `2px solid ${ink}`,
          }}
          animate={{ opacity: [0.85, 1, 0.85] }}
          transition={{ duration: 3, repeat: Infinity }}
        />
      </div>

      {/* everything that walks toward you: architecture, art, props, doors */}
      <motion.div
        className="absolute inset-0"
        style={{ transformStyle: "preserve-3d" }}
        animate={{
          rotateY: entering ? 0 : -mouse.x * 3,
          rotateX: entering ? 0 : mouse.y * 2,
          translateZ: entering ? 900 : walk,
          translateX: entering ? 0 : -mouse.x * 18,
          scale: entering ? 1.4 : 1,
          opacity: entering ? 0 : 1,
        }}
        transition={{
          type: entering ? "tween" : "spring",
          duration: entering ? 0.75 : undefined,
          damping: 24,
          stiffness: 80,
        }}
      >
        {arches.map((z) => (
          <Arch key={`a${z}`} z={z} />
        ))}
        {lamps.map((z, i) => (
          <Lamp key={`l${z}`} z={z} delay={i * 0.35} />
        ))}
        {wallArt.map((a, i) => (
          <WallArt key={`w${i}`} {...a} />
        ))}
        {props3d.map((p, i) => (
          <FloorProp key={`p${i}`} {...p} />
        ))}
        {doors.map((d, i) => (
          <Door key={d.id} door={d} z={-1050 - i * 460} onEnter={onEnter} />
        ))}
      </motion.div>

      {/* floating doodles / dust */}
      <div className="pointer-events-none absolute inset-0 z-10">
        {Array.from({ length: 14 }).map((_, i) => (
          <motion.span
            key={i}
            className="absolute text-xs"
            style={{
              left: `${(i * 37) % 96}%`,
              top: `${(i * 53) % 90}%`,
              opacity: 0.25,
            }}
            animate={{ y: [0, -26, 0], rotate: [0, 18, 0] }}
            transition={{ duration: 6 + (i % 5), repeat: Infinity, delay: i * 0.4 }}
          >
            {["✦", "·", "✧", "◦"][i % 4]}
          </motion.span>
        ))}
      </div>

      {/* headline overlay */}
      <motion.div
        className="pointer-events-none relative z-20 -translate-y-36 text-center"
        animate={{ opacity: depth > 0.05 ? 0 : 1, y: depth > 0.05 ? -40 : 0 }}
        transition={{ duration: 0.4 }}
      >
        <p className="text-xs tracking-[0.5em]" style={{ opacity: 0.6 }}>
          WELCOME TO
        </p>
        <h1 className="mt-2 text-5xl leading-[0.95] sm:text-7xl" style={{ fontFamily: script }}>
          {profile.shortName}'s
          <br />
          Sketch Museum
        </h1>
        <p className="mx-auto mt-4 max-w-sm text-sm" style={{ opacity: 0.7 }}>
          {profile.title} · {profile.location}. Four rooms, all drawn by hand. Scroll to walk in, click a door to enter.
        </p>
        <motion.p className="mt-6 text-2xl" animate={{ y: [0, 8, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>
          ↓
        </motion.p>
      </motion.div>

      {/* depth meter */}
      <div className="absolute bottom-6 left-1/2 z-20 -translate-x-1/2 text-center">
        <div className="h-[3px] w-40" style={{ border: `1.5px solid ${ink}` }}>
          <motion.div style={{ height: "100%", background: ink }} animate={{ width: `${depth * 100}%` }} />
        </div>
        <p className="mt-2 text-[10px] tracking-[0.3em]" style={{ opacity: 0.5 }}>
          HALL DEPTH
        </p>
      </div>
    </div>
  );
}

function SideWall({ side }: { side: "left" | "right" }) {
  return (
    <div
      className="absolute top-1/2"
      style={{
        [side]: "50%",
        width: "300vh",
        height: "150vh",
        marginTop: "-75vh",
        transformOrigin: side === "left" ? "right center" : "left center",
        transform: `rotateY(${side === "left" ? 90 : -90}deg) translateZ(${side === "left" ? -1 : -1}px)`,
        background: paper,
        backgroundImage:
          "repeating-linear-gradient(0deg, rgba(31,31,31,0.10) 0 1px, transparent 1px 120px), repeating-linear-gradient(90deg, rgba(31,31,31,0.10) 0 1px, transparent 1px 120px)",
      } as React.CSSProperties}
    />
  );
}

/* architectural rib arch spanning the hallway */
function Arch({ z }: { z: number }) {
  return (
    <div
      className="pointer-events-none absolute left-1/2 top-1/2"
      style={{ transform: `translateZ(${z}px) translate(-50%, -50%)` }}
    >
      <svg width="1100" height="620" viewBox="0 0 1100 620" filter="url(#wobble)" style={{ overflow: "visible" }}>
        <path
          d="M60 600 L60 190 Q 550 40 1040 190 L1040 600"
          fill="none"
          stroke={ink}
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.5"
        />
        <path d="M60 600 L1040 600" fill="none" stroke={ink} strokeWidth="1.6" opacity="0.28" />
        <path d="M96 600 L96 210" fill="none" stroke={ink} strokeWidth="1.2" opacity="0.22" />
        <path d="M1004 600 L1004 210" fill="none" stroke={ink} strokeWidth="1.2" opacity="0.22" />
      </svg>
    </div>
  );
}

/* pendant lamp hanging from ceiling */
function Lamp({ z, delay }: { z: number; delay: number }) {
  return (
    <motion.div
      className="pointer-events-none absolute left-1/2 top-1/2"
      style={{ transform: `translateZ(${z}px) translate(-50%, -320px)`, transformOrigin: "top center" }}
      animate={{ rotate: [-1.6, 1.6, -1.6] }}
      transition={{ duration: 5, repeat: Infinity, delay, ease: "easeInOut" }}
    >
      <svg width="120" height="200" viewBox="0 0 120 200" filter="url(#wobble)">
        <path d="M60 0 L60 74" stroke={ink} strokeWidth="1.6" />
        <path d="M24 122 L60 74 L96 122 Z" fill={paper} stroke={ink} strokeWidth="2.2" strokeLinejoin="round" />
        <ellipse cx="60" cy="122" rx="36" ry="7" fill="#fff" stroke={ink} strokeWidth="1.6" />
        <path d="M32 132 L18 176 M60 134 L60 182 M88 132 L102 176" stroke={ink} strokeWidth="1" opacity="0.3" />
      </svg>
    </motion.div>
  );
}

/* framed drawing hung on a side wall */
function WallArt({
  z,
  side,
  w,
  h,
  label,
}: {
  z: number;
  side: "left" | "right";
  w: number;
  h: number;
  label: string;
}) {
  return (
    <div
      className="pointer-events-none absolute left-1/2 top-1/2"
      style={{
        transform: `translateZ(${z}px) translateX(${side === "left" ? -520 : 520}px) translateY(-150px) rotateY(${
          side === "left" ? 62 : -62
        }deg)`,
      }}
    >
      <div
        className="relative"
        style={{
          width: w,
          height: h,
          background: paper,
          border: `2.5px solid ${ink}`,
          boxShadow: `4px 5px 0 rgba(31,31,31,0.55)`,
        }}
      >
        <div className="absolute inset-2" style={{ border: `1px solid rgba(31,31,31,0.35)` }} />
        <svg viewBox="0 0 100 100" className="absolute inset-3 h-[calc(100%-24px)] w-[calc(100%-24px)]">
          <path
            d="M6 82 C 24 40, 38 70, 52 34 C 64 6, 80 60, 94 26"
            fill="none"
            stroke={ink}
            strokeWidth="2"
            opacity="0.5"
          />
          <circle cx="72" cy="22" r="9" fill="none" stroke={ink} strokeWidth="1.6" opacity="0.4" />
        </svg>
        <p className="absolute -bottom-6 left-0 text-[11px]" style={{ fontFamily: script, opacity: 0.55 }}>
          {label}
        </p>
      </div>
    </div>
  );
}

/* small sketched furniture along the hall */
function FloorProp({ z, side, kind }: { z: number; side: "left" | "right"; kind: "plant" | "bench" }) {
  return (
    <div
      className="pointer-events-none absolute left-1/2 top-1/2"
      style={{ transform: `translateZ(${z}px) translateX(${side === "left" ? -330 : 330}px) translateY(120px)` }}
    >
      {kind === "plant" ? (
        <svg width="120" height="180" viewBox="0 0 120 180" filter="url(#wobble)">
          <path d="M40 176 L36 118 L84 118 L80 176 Z" fill={paper} stroke={ink} strokeWidth="2.2" />
          <path
            d="M60 118 C 60 80, 40 70, 30 44 M60 118 C 60 76, 84 66, 96 40 M60 118 C 58 88, 60 60, 62 30"
            fill="none"
            stroke={ink}
            strokeWidth="2"
          />
          <path d="M30 44 q -12 -18 8 -22 q 16 6 -8 22 Z M96 40 q 14 -18 -6 -22 q -16 8 6 22 Z" fill={paper} stroke={ink} strokeWidth="1.8" />
        </svg>
      ) : (
        <svg width="220" height="120" viewBox="0 0 220 120" filter="url(#wobble)">
          <path d="M10 52 L210 52 L210 66 L10 66 Z" fill={paper} stroke={ink} strokeWidth="2.2" />
          <path d="M28 66 L28 112 M192 66 L192 112" stroke={ink} strokeWidth="2.2" />
          <path d="M10 78 L210 78" stroke={ink} strokeWidth="1" opacity="0.3" />
        </svg>
      )}
    </div>
  );
}

function Door({
  door,
  z,
  onEnter,
}: {
  door: (typeof doors)[number];
  z: number;
  onEnter: (id: RoomId) => void;
}) {
  return (
    <div
      className="absolute left-1/2 top-1/2"
      style={{
        transform: `translateZ(${z}px) translateX(${door.side === "left" ? -430 : 430}px) translateY(-120px) rotateY(${
          door.side === "left" ? 22 : -22
        }deg)`,
        transformStyle: "preserve-3d",
      }}
    >
      <button onClick={() => onEnter(door.id)} className="group block text-left" style={{ cursor: "pointer" }}>
        <SketchFrame className="mb-3 px-4 py-1" rotate={door.side === "left" ? -1.5 : 1.5}>
          <p className="text-center text-sm tracking-[0.2em]">{door.label}</p>
        </SketchFrame>
        <div
          className="relative flex h-[270px] w-[180px] flex-col items-center justify-center transition-transform duration-300 group-hover:scale-[1.04]"
          style={{
            background: paper,
            border: `2.5px solid ${ink}`,
            borderRadius: "6px 6px 2px 2px",
            boxShadow: `4px 5px 0 ${ink}`,
          }}
        >
          <div className="absolute inset-3" style={{ border: `1px dashed rgba(31,31,31,0.4)` }} />
          <span className="text-5xl" style={{ opacity: 0.75 }}>
            {door.icon}
          </span>
          <p className="mt-3 text-xs tracking-[0.25em]" style={{ opacity: 0.6 }}>
            {door.sub.toUpperCase()}
          </p>
          <span
            className="absolute right-4 top-1/2 h-3 w-3 rounded-full"
            style={{ border: `2px solid ${ink}`, background: paper }}
          />
          <span
            className="absolute bottom-4 text-[11px] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ borderBottom: `1.5px solid ${ink}` }}
          >
            push to open
          </span>
        </div>
      </button>
    </div>
  );
}


/* ---------------- room shell ---------------- */

function RoomShell({
  title,
  caption,
  children,
}: {
  title: string;
  caption: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      className="relative z-20 min-h-screen px-5 pb-24 pt-24"
      initial={{ opacity: 0, scale: 1.1, filter: "blur(6px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="mx-auto max-w-5xl">
        <SketchFrame className="mx-auto mb-10 w-fit px-6 py-2" rotate={-0.8}>
          <p className="text-center text-sm tracking-[0.35em]">{title}</p>
        </SketchFrame>
        <p className="mb-10 text-center text-3xl" style={{ fontFamily: script }}>
          {caption}
        </p>
        {children}
      </div>
    </motion.div>
  );
}

/* ---------------- gallery ---------------- */

function GalleryRoom() {
  const [open, setOpen] = useState<string | null>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const active = projects.find((p) => p.id === open);

  return (
    <RoomShell title="THE GALLERY" caption="Six things I built, framed on the wall.">
      {/* skyline + wall */}
      <div className="relative">
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
          style={{
            backgroundImage: `repeating-linear-gradient(90deg, ${ink} 0 2px, transparent 2px 46px)`,
            opacity: 0.25,
          }}
        />
        <div
          ref={railRef}
          className="flex snap-x gap-8 overflow-x-auto pb-16 pt-4"
          style={{ scrollbarWidth: "none" }}
        >
          {projects.map((p, i) => (
            <motion.button
              key={p.id}
              onClick={() => setOpen(p.id)}
              className="shrink-0 snap-center"
              initial={{ opacity: 0, y: 30, rotate: i % 2 ? 2 : -2 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.08 }}
              whileHover={{ y: -10, rotate: 0 }}
            >
              {/* hanging string */}
              <div className="mx-auto h-8 w-px" style={{ background: ink, opacity: 0.5 }} />
              <SketchFrame className="w-[240px] p-3" rotate={i % 2 ? 1.2 : -1.2}>
                <div
                  className="mb-3 flex h-[150px] items-center justify-center"
                  style={{
                    border: `1.5px solid ${ink}`,
                    backgroundImage:
                      "repeating-linear-gradient(45deg, rgba(31,31,31,0.10) 0 1px, transparent 1px 9px)",
                  }}
                >
                  <span className="px-4 text-center text-lg leading-tight" style={{ fontFamily: script }}>
                    {p.title.split("—")[0]}
                  </span>
                </div>
                <p className="text-[11px] tracking-[0.2em]" style={{ opacity: 0.6 }}>
                  {p.tech.slice(0, 3).join(" · ").toUpperCase()}
                </p>
              </SketchFrame>
            </motion.button>
          ))}
        </div>
        <p className="text-center text-xs" style={{ opacity: 0.5 }}>
          drag / scroll sideways · click a frame for details
        </p>
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            className="fixed inset-0 z-40 flex items-center justify-center px-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ background: "rgba(31,31,31,0.35)", backdropFilter: "blur(3px)" }}
            onClick={() => setOpen(null)}
          >
            <motion.div
              initial={{ scale: 0.85, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg"
            >
              <SketchFrame className="p-6" rotate={-0.6}>
                <p className="text-xs tracking-[0.3em]" style={{ opacity: 0.55 }}>
                  PROJECT DETAILS
                </p>
                <h3 className="mt-2 text-3xl leading-tight" style={{ fontFamily: script }}>
                  {active.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed" style={{ opacity: 0.8 }}>
                  {active.description}
                </p>
                <p className="mt-5 text-xs tracking-[0.3em]" style={{ opacity: 0.55 }}>
                  TECH STACK
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {active.tech.map((t) => (
                    <span
                      key={t}
                      className="px-3 py-1 text-xs"
                      style={{ border: `1.5px solid ${ink}`, borderRadius: "10px 6px 12px 5px" }}
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <div className="mt-6 flex gap-3">
                  {active.liveUrl && (
                    <a
                      href={active.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 py-2 text-center text-sm"
                      style={{ border: `2px solid ${ink}`, boxShadow: `3px 3px 0 ${ink}`, color: ink, textDecoration: "none" }}
                    >
                      OPEN PROJECT ↗
                    </a>
                  )}
                  <button
                    onClick={() => setOpen(null)}
                    className="px-4 py-2 text-sm"
                    style={{ border: `2px dashed ${ink}` }}
                  >
                    close
                  </button>
                </div>
              </SketchFrame>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </RoomShell>
  );
}

/* ---------------- studio ---------------- */

function StudioRoom() {
  const notes = [
    { k: "SCHOOL", v: profile.school },
    { k: "PROGRAM", v: profile.program },
    { k: "CGPA", v: profile.cgpa },
    { k: "HSC", v: profile.hsc },
  ];
  return (
    <RoomShell title="THE STUDIO" caption={`Hi, I'm ${profile.name}.`}>
      <div className="grid gap-8 md:grid-cols-[1fr_1.2fr]">
        <SketchFrame className="p-5" rotate={-1.4}>
          <div
            className="flex h-[240px] items-center justify-center"
            style={{
              border: `1.5px solid ${ink}`,
              backgroundImage: "repeating-linear-gradient(45deg, rgba(31,31,31,0.08) 0 1px, transparent 1px 8px)",
            }}
          >
            <span className="text-center text-sm" style={{ opacity: 0.6 }}>
              self-portrait
              <br />
              (photo placeholder)
            </span>
          </div>
          <p className="mt-3 text-center text-2xl" style={{ fontFamily: script }}>
            {profile.shortName}
          </p>
        </SketchFrame>

        <div className="space-y-5">
          <p className="text-lg leading-relaxed">{profile.tagline}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {notes.map((n, i) => (
              <motion.div
                key={n.k}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.08 }}
              >
                <SketchFrame className="p-4" rotate={i % 2 ? 1 : -1}>
                  <p className="text-[10px] tracking-[0.3em]" style={{ opacity: 0.55 }}>
                    {n.k}
                  </p>
                  <p className="mt-1 text-sm">{n.v}</p>
                </SketchFrame>
              </motion.div>
            ))}
          </div>
          <a
            href={profile.resumeUrl}
            download
            className="inline-block px-6 py-2 text-sm"
            style={{ border: `2px solid ${ink}`, boxShadow: `3px 3px 0 ${ink}`, color: ink, textDecoration: "none" }}
          >
            DOWNLOAD RESUME ↓
          </a>
        </div>
      </div>
    </RoomShell>
  );
}

/* ---------------- lab ---------------- */

function LabRoom() {
  return (
    <RoomShell title="THE LAB" caption="Tools on the bench, sketched to scale.">
      <div className="grid gap-10 md:grid-cols-2">
        {[
          { title: "TECHNICAL", list: technicalSkills },
          { title: "HUMAN", list: softSkills },
        ].map((group, gi) => (
          <SketchFrame key={group.title} className="p-6" rotate={gi ? 1 : -1}>
            <p className="mb-5 text-xs tracking-[0.35em]" style={{ opacity: 0.55 }}>
              {group.title}
            </p>
            <div className="space-y-4">
              {group.list.map((s, i) => (
                <div key={s.name}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{s.name}</span>
                    <span style={{ opacity: 0.55 }}>{s.level}</span>
                  </div>
                  <div style={{ border: `1.5px solid ${ink}`, height: 12, borderRadius: 3 }}>
                    <motion.div
                      style={{
                        height: "100%",
                        backgroundImage: `repeating-linear-gradient(45deg, ${ink} 0 1.5px, transparent 1.5px 6px)`,
                      }}
                      initial={{ width: 0 }}
                      animate={{ width: `${s.level}%` }}
                      transition={{ delay: 0.2 + i * 0.07, duration: 0.8, ease: "easeOut" }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </SketchFrame>
        ))}
      </div>
    </RoomShell>
  );
}

/* ---------------- guestbook ---------------- */

function GuestbookRoom() {
  return (
    <RoomShell title="THE GUESTBOOK" caption="Sign in — or just say hello.">
      <div className="grid gap-6 sm:grid-cols-2">
        {contactLinks.map((c, i) => (
          <motion.a
            key={c.label}
            href={c.href}
            target={c.href.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
            initial={{ opacity: 0, y: 22, rotate: i % 2 ? 2 : -2 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.09 }}
            whileHover={{ y: -6, rotate: 0 }}
            style={{ color: ink, textDecoration: "none" }}
          >
            <SketchFrame className="flex items-center gap-4 p-5">
              <span className="text-3xl">{c.icon}</span>
              <div>
                <p className="text-[10px] tracking-[0.3em]" style={{ opacity: 0.55 }}>
                  {c.label.toUpperCase()}
                </p>
                <p className="text-sm">{c.value}</p>
              </div>
            </SketchFrame>
          </motion.a>
        ))}
      </div>
      <p className="mt-12 text-center text-3xl" style={{ fontFamily: script }}>
        Thanks for walking through.
      </p>
    </RoomShell>
  );
}
