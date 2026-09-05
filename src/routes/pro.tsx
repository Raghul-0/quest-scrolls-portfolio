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
const wood = "#d3a26a";
const woodInk = "#6b4420";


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
  const [stage, setStage] = useState<"outside" | "hall">("outside");
  const [room, setRoom] = useState<RoomId | null>(null);
  const [depth, setDepth] = useState(0); // corridor walk 0..1
  const [entering, setEntering] = useState<RoomId | null>(null);
  const [walkingIn, setWalkingIn] = useState(false);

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
    if (loading || room || stage !== "hall") return;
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
  }, [loading, room, stage]);

  const enter = (id: RoomId) => {
    setEntering(id);
    setTimeout(() => {
      setRoom(id);
      setEntering(null);
    }, 750);
  };

  const goInside = () => {
    setWalkingIn(true);
    setTimeout(() => {
      setStage("hall");
      setWalkingIn(false);
    }, 1100);
  };

  return (
    <div
      className="relative min-h-screen overflow-hidden"
      style={{ background: paper, backgroundImage: paperTexture, color: ink, fontFamily: hand }}
    >
      <SketchDefs />
      {/* vignette */}
      <div
        className="pointer-events-none fixed inset-0 z-40"
        style={{ background: "radial-gradient(ellipse at center, transparent 62%, rgba(31,31,31,0.12) 100%)" }}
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
            <span style={{ borderBottom: `2px solid ${ink}` }}>← leave</span>
          </Link>
          <p className="hidden text-xs tracking-[0.3em] sm:block" style={{ opacity: 0.5 }}>
            {profile.name.toUpperCase()} · PORTFOLIO
          </p>
          {room ? (
            <button onClick={() => setRoom(null)} className="text-sm" style={{ borderBottom: `2px solid ${ink}` }}>
              back to hall
            </button>
          ) : stage === "hall" ? (
            <button
              onClick={() => {
                setStage("outside");
                setDepth(0);
              }}
              className="text-sm"
              style={{ borderBottom: `2px solid ${ink}` }}
            >
              step outside
            </button>
          ) : (
            <span className="text-xs" style={{ opacity: 0.45 }}>
              click the door
            </span>
          )}
        </motion.div>
      )}

      {/* outside the house */}
      <AnimatePresence>
        {!loading && stage === "outside" && !room && (
          <Entrance key="entrance" walkingIn={walkingIn} onEnter={goInside} />
        )}
      </AnimatePresence>

      {/* corridor */}
      <AnimatePresence>
        {!loading && stage === "hall" && !room && (
          <motion.div
            key="corridor"
            initial={{ opacity: 0, scale: 1.15 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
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
        SKETCHING THE HOUSE
      </p>
    </motion.div>
  );
}

/* ---------------- sketch filter ---------------- */

function SketchDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <filter id="wobble">
        <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" result="n" seed="7" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}

/* ---------------- the exterior: brick facade + sticker door ---------------- */

const doorStickers = ["HTML", "CSS", "JS", "TS", "REACT", "PY", "AI", "SQL"];

function Entrance({ walkingIn, onEnter }: { walkingIn: boolean; onEnter: () => void }) {
  return (
    <motion.div
      className="relative flex h-screen w-full items-end justify-center overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      <motion.div
        className="relative h-full w-full"
        animate={walkingIn ? { scale: 3.4, opacity: 0 } : { scale: 1, opacity: 1 }}
        transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
        style={{ transformOrigin: "50% 68%" }}
      >
        {/* brick wall */}
        <div
          className="absolute inset-x-0 bottom-[16%] top-0"
          style={{
            background: paper,
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(31,31,31,0.20) 0 1.4px, transparent 1.4px 40px), repeating-linear-gradient(90deg, rgba(31,31,31,0.14) 0 1.4px, transparent 1.4px 90px)",
          }}
        />
        {/* ground + stone path */}
        <div
          className="absolute inset-x-0 bottom-0 h-[16%]"
          style={{
            background: paper,
            backgroundImage:
              "repeating-linear-gradient(72deg, rgba(31,31,31,0.16) 0 1.4px, transparent 1.4px 34px), repeating-linear-gradient(0deg, rgba(31,31,31,0.10) 0 1px, transparent 1px 26px)",
            borderTop: `2px solid ${ink}`,
          }}
        />

        {/* tree, left — trunk rooted in the ground */}
        <svg
          className="absolute bottom-[13%] left-[4%] h-[70%] w-[26%]"
          viewBox="0 0 300 520"
          filter="url(#wobble)"
          preserveAspectRatio="xMinYMax meet"
        >
          {/* soil mound */}
          <path d="M104 512 q 46 -20 92 0" stroke={ink} strokeWidth="2" fill="none" opacity="0.5" />
          {/* trunk, continuous into the canopy */}
          <path d="M138 514 C 140 420, 146 340, 150 232" stroke={ink} strokeWidth="5" fill="none" />
          <path d="M162 514 C 160 430, 156 350, 152 236" stroke={ink} strokeWidth="3" fill="none" opacity="0.6" />
          {/* branches, all starting on the trunk */}
          <path
            d="M148 300 C 124 282, 108 258, 92 240 M151 336 C 178 314, 198 292, 214 272 M149 258 C 134 236, 128 214, 130 192 M152 250 C 168 228, 176 208, 176 188"
            stroke={ink}
            strokeWidth="2.4"
            fill="none"
          />
          {/* canopy sitting on top of the trunk */}
          <path
            d="M150 234 C 78 234, 44 178, 78 138 C 70 92, 130 64, 168 90 C 220 68, 262 112, 240 154 C 266 194, 220 240, 150 234 Z"
            fill={paper}
            stroke={ink}
            strokeWidth="2.8"
          />
          <path
            d="M100 160 q 22 -18 40 6 M172 126 q 26 -12 40 14 M124 200 q 30 -16 52 8"
            stroke={ink}
            strokeWidth="1.4"
            fill="none"
            opacity="0.4"
          />
        </svg>


        {/* window, right */}
        <svg
          className="absolute bottom-[30%] right-[8%] h-[26%] w-[22%]"
          viewBox="0 0 200 160"
          filter="url(#wobble)"
          preserveAspectRatio="xMaxYMax meet"
        >
          <rect x="8" y="8" width="184" height="144" fill={paper} stroke={ink} strokeWidth="3" />
          <path d="M100 8 L100 152 M8 80 L192 80" stroke={ink} strokeWidth="2" />
          <path d="M20 60 L60 20 M20 130 L80 66" stroke={ink} strokeWidth="1.2" opacity="0.35" />
        </svg>

        {/* hanging PORTFOLIO sign */}
        <motion.div
          className="absolute left-1/2 top-[13%] -translate-x-1/2"
          animate={{ rotate: [-1.2, 1.2, -1.2] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "50% 0%" }}
        >
          <div className="mx-auto flex w-[210px] justify-between px-3">
            <div className="h-6 w-px" style={{ background: ink }} />
            <div className="h-6 w-px" style={{ background: ink }} />
          </div>
          <SketchFrame className="px-6 py-1.5">
            <p className="text-center text-lg tracking-[0.35em]">PORTFOLIO</p>
          </SketchFrame>
        </motion.div>

        {/* the door with stickers */}
        <button
          onClick={onEnter}
          className="group absolute bottom-[16%] left-1/2 -translate-x-1/2"
          style={{ cursor: "pointer" }}
        >
          <div
            className="relative flex h-[46vh] max-h-[430px] w-[min(30vw,220px)] flex-col items-center gap-2 pt-6 transition-transform duration-300 group-hover:-translate-y-1"
            style={{
              background: wood,
              backgroundImage:
                "repeating-linear-gradient(0deg, rgba(90,52,20,0.16) 0 1.5px, transparent 1.5px 22px), linear-gradient(100deg, rgba(255,255,255,0.35), rgba(120,72,30,0.14))",
              border: `3px solid ${woodInk}`,
              borderBottom: "none",
              borderRadius: "10px 10px 0 0",
              boxShadow: `5px 0 0 rgba(31,31,31,0.35)`,
            }}
          >
            <div
              className="pointer-events-none absolute inset-3 bottom-0"
              style={{ border: `1.5px solid ${woodInk}`, borderBottom: "none", borderRadius: "6px 6px 0 0", opacity: 0.6 }}
            />
            <div className="grid grid-cols-2 gap-2 px-5">
              {doorStickers.map((s, i) => (
                <motion.span
                  key={s}
                  className="flex h-9 items-center justify-center rounded-md text-[10px] tracking-[0.12em]"
                  style={{
                    border: `2px solid ${ink}`,
                    background: doorStickerColors[i % doorStickerColors.length],
                    color: ink,
                    transform: `rotate(${i % 2 ? 3 : -3}deg)`,
                  }}
                  animate={{ y: [0, -2, 0] }}
                  transition={{ duration: 3 + (i % 4), repeat: Infinity, delay: i * 0.2 }}
                >
                  {s}
                </motion.span>
              ))}
            </div>

            {/* knob */}
            <span
              className="absolute right-4 top-1/2 h-4 w-4 rounded-full"
              style={{ border: `2.5px solid ${ink}`, background: paper }}
            />
            <span
              className="absolute bottom-6 text-[11px] opacity-60 transition-opacity duration-300 group-hover:opacity-100"
              style={{ borderBottom: `1.5px solid ${ink}` }}
            >
              come in →
            </span>
          </div>
        </button>

        {/* handwritten intro, kept far from the door */}
        <div className="pointer-events-none absolute left-[5%] top-[6%] max-w-[220px]">
          <p className="text-[10px] tracking-[0.4em]" style={{ opacity: 0.5 }}>
            WELCOME
          </p>
          <h1 className="mt-1 text-4xl leading-[0.95]" style={{ fontFamily: script }}>
            {profile.shortName}'s house
          </h1>
          <p className="mt-2 text-xs" style={{ opacity: 0.6 }}>
            {profile.title}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ---------------- corridor (CSS 3D) ---------------- */

/* hall geometry, in px */
const HW = 560; // half width — wall x position
const FLOOR_Y = 190; // floor plane, below screen center
const WALL_TOP = -380; // ceiling plane
const HALL_LEN = 6000;

const wallArt = [
  { z: -520, side: "left" as const, w: 130, h: 100, label: "sketch #1" },
  { z: -700, side: "right" as const, w: 140, h: 110, label: "first commit" },
  { z: -1150, side: "right" as const, w: 120, h: 150, label: "wireframes" },
  { z: -1300, side: "left" as const, w: 140, h: 100, label: "hello world" },
  { z: -1500, side: "left" as const, w: 120, h: 150, label: "self portrait" },
  { z: -1750, side: "right" as const, w: 130, h: 100, label: "study" },
  { z: -2050, side: "left" as const, w: 150, h: 110, label: "late nights" },
  { z: -2400, side: "right" as const, w: 150, h: 110, label: "night notes" },
  { z: -2650, side: "left" as const, w: 140, h: 120, label: "blueprint" },
  { z: -2900, side: "right" as const, w: 130, h: 140, label: "the plan" },
  { z: -3200, side: "left" as const, w: 140, h: 110, label: "shipped" },
  { z: -3550, side: "right" as const, w: 130, h: 100, label: "notebook" },
  { z: -3900, side: "left" as const, w: 150, h: 120, label: "next up" },
];


/* the big hand-drawn name that greets you inside the hall */
function HallTitle() {
  return (
    <div
      className="pointer-events-none absolute left-1/2 top-1/2"
      style={{ transform: "translate(-50%, -50%) translateY(-90px) translateZ(-420px)" }}
    >
      <div className="relative flex flex-col items-center">
        <svg width="26" height="26" viewBox="0 0 26 26" className="mb-1" aria-hidden>
          <circle cx="13" cy="13" r="6" fill="none" stroke={ink} strokeWidth="1.6" />
          <path d="M13 0 v5 M13 21 v5 M0 13 h5 M21 13 h5" stroke={ink} strokeWidth="1.4" />
        </svg>
        <h1
          className="text-[68px] leading-none tracking-[0.06em]"
          style={{ fontFamily: hand, WebkitTextStroke: `1px ${ink}`, color: "transparent" }}
        >
          {profile.shortName.toUpperCase()}
        </h1>
        <p className="mt-1 text-lg tracking-[0.35em]" style={{ fontFamily: script, opacity: 0.6 }}>
          creative developer
        </p>
        <svg width="240" height="30" viewBox="0 0 240 30" className="mt-1" aria-hidden>
          <path d="M6 18 q 60 -14 114 0 q 54 14 114 -4" fill="none" stroke={ink} strokeWidth="1.6" opacity="0.45" />
        </svg>
      </div>
    </div>
  );
}

/* the little hand-drawn guy who waves hello in the middle of the hall */
function WaveGuy({ fade }: { fade: number }) {
  return (
    <motion.div
      className="pointer-events-none absolute left-1/2 top-1/2"
      style={{
        width: 140,
        height: 230,
        marginLeft: -70,
        transform: `translateY(${FLOOR_Y - 230}px) translateZ(-420px)`,
      }}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: fade, y: 0 }}
      transition={{ duration: 0.8, delay: 0.5 }}
    >
      <svg viewBox="0 0 140 230" className="h-full w-full" filter="url(#wobble)" aria-hidden>
        {/* head */}
        <circle cx="70" cy="34" r="24" fill={paper} stroke={ink} strokeWidth="2.6" />
        <path d="M62 30 h.01 M78 30 h.01" stroke={ink} strokeWidth="4" strokeLinecap="round" />
        <path d="M60 42 q 10 9 20 0" fill="none" stroke={ink} strokeWidth="2" />
        {/* body + legs */}
        <path d="M70 58 L70 142" stroke={ink} strokeWidth="2.6" fill="none" />
        <path d="M70 142 L52 210 M70 142 L88 210" stroke={ink} strokeWidth="2.6" fill="none" />
        <path d="M52 210 l -10 6 M88 210 l 10 6" stroke={ink} strokeWidth="2.6" fill="none" />
        {/* resting arm */}
        <path d="M70 78 L44 118" stroke={ink} strokeWidth="2.4" fill="none" />
        {/* waving arm */}
        <motion.g
          style={{ originX: "70px", originY: "78px" }}
          animate={{ rotate: [-8, 22, -8] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
        >
          <path d="M70 78 L100 46" stroke={ink} strokeWidth="2.4" fill="none" />
          <path
            d="M100 46 q 8 -12 14 -4 q 6 -10 10 0 q 6 -6 8 4 q 4 8 -6 14 q -12 6 -20 -2 Z"
            fill={paper}
            stroke={ink}
            strokeWidth="2.2"
          />
        </motion.g>
        {/* motion ticks next to the hand */}
        <path d="M126 26 l 8 -6 M130 40 l 9 -1" stroke={ink} strokeWidth="1.8" opacity="0.5" />
      </svg>
      <p
        className="absolute -right-4 top-2 rotate-[-6deg] text-lg"
        style={{ fontFamily: script, opacity: 0.65 }}
      >
        hi there!
      </p>
    </motion.div>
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
  const [fit, setFit] = useState(1);
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      setMouse({ x: (e.clientX / window.innerWidth - 0.5) * 2, y: (e.clientY / window.innerHeight - 0.5) * 2 });
    };
    /* the hall is drawn at a fixed size — scale it so the walls always
       reach the edges of whatever screen you're on */
    const onResize = () =>
      setFit(Math.max(window.innerWidth / (HW * 2), window.innerHeight / (FLOOR_Y - WALL_TOP)));
    onResize();
    window.addEventListener("mousemove", onMove);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const walk = depth * 2600;

  return (
    <div
      className="relative flex h-screen items-center justify-center overflow-hidden"
      style={{ perspective: "700px", perspectiveOrigin: "50% 38%", transform: `scale(${fit})` }}
    >

      {/* static shell — plank floor, blank walls, light at the end */}
      <div className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
        {/* wooden plank floor */}
        <div
          className="absolute left-1/2 top-1/2"
          style={{
            width: HW * 2,
            height: HALL_LEN,
            marginLeft: -HW,
            transformOrigin: "50% 0%",
            transform: `translateY(${FLOOR_Y}px) rotateX(90deg)`,
            background: "#efe8da",
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(31,31,31,0.42) 0 1.6px, transparent 1.6px 56px), repeating-linear-gradient(90deg, rgba(31,31,31,0.12) 0 1px, transparent 1px 14px), repeating-linear-gradient(0deg, rgba(31,31,31,0.08) 0 1.2px, transparent 1.2px 260px)",
          }}
        />
        {/* ceiling */}
        <div
          className="absolute left-1/2 top-1/2"
          style={{
            width: HW * 2,
            height: HALL_LEN,
            marginLeft: -HW,
            transformOrigin: "50% 0%",
            transform: `translateY(${WALL_TOP}px) rotateX(90deg)`,
            background: "#f5f1e8",
            backgroundImage:
              /* hand-drawn ceiling beams crossing the hall */
              "repeating-linear-gradient(0deg, rgba(31,31,31,0.22) 0 3px, rgba(31,31,31,0.05) 3px 8px, transparent 8px 300px)",
          }}
        />

        <SideWall side="left" />
        <SideWall side="right" />

        {/* glowing opening at the end of the hall */}
        <motion.div
          className="absolute left-1/2 top-1/2"
          style={{
            width: 180,
            height: 140,
            marginLeft: -90,
            transform: `translateY(-30px) translateZ(-1500px)`,
            background: "#ffffff",
            boxShadow: "0 0 120px 70px rgba(255,255,255,0.6)",
          }}
          animate={{ opacity: [0.5, 0.68, 0.5] }}
          transition={{ duration: 3.4, repeat: Infinity }}
        />
      </div>


      {/* things that come toward you: title, art + doors */}
      <motion.div
        className="absolute inset-0"
        style={{ transformStyle: "preserve-3d" }}
        animate={{
          rotateY: entering ? 0 : -mouse.x * 2.4,
          rotateX: entering ? 0 : mouse.y * 1.4,
          translateZ: entering ? 900 : walk,
          translateX: entering ? 0 : -mouse.x * 14,
          scale: entering ? 1.4 : 1,
          opacity: entering ? 0 : 1,
        }}
        transition={{
          type: entering ? "tween" : "spring",
          duration: entering ? 0.75 : undefined,
          damping: 26,
          stiffness: 70,
        }}
      >
        <HallTitle />
        <WaveGuy fade={depth > 0.06 ? 0 : 1} />

        {wallArt.map((a, i) => (
          <WallArt key={`w${i}`} {...a} />
        ))}
        {doors.map((d, i) => (
          <Door key={d.id} door={d} z={-1000 - i * 900} onEnter={onEnter} />
        ))}
      </motion.div>

      {/* one quiet hint */}
      <motion.p
        className="pointer-events-none absolute bottom-8 left-1/2 z-20 -translate-x-1/2 text-xs tracking-[0.35em]"
        animate={{ opacity: depth > 0.04 ? 0 : 0.55 }}
      >
        SCROLL TO WALK
      </motion.p>
    </div>
  );
}


function SideWall({ side }: { side: "left" | "right" }) {
  const h = FLOOR_Y - WALL_TOP;
  return (
    <div
      className="absolute left-1/2 top-1/2"
      style={{
        width: HALL_LEN,
        height: h,
        transformOrigin: "0% 0%",
        transform: `translateX(${side === "left" ? -HW : HW}px) translateY(${WALL_TOP}px) rotateY(90deg)`,
        background: "#f3efe6",
        backgroundImage:
          /* faint pencil hatching + evenly spaced wall panels */
          "repeating-linear-gradient(90deg, rgba(31,31,31,0.12) 0 1.4px, transparent 1.4px 320px), linear-gradient(to bottom, rgba(31,31,31,0.06), rgba(31,31,31,0.015))",
        borderBottom: `2px solid rgba(31,31,31,0.4)`,
        borderTop: `1px solid rgba(31,31,31,0.15)`,
      }}
    >
      {/* skirting board along the floor */}
      <div
        className="absolute inset-x-0"
        style={{
          bottom: 0,
          height: 26,
          background: "#e7dfd0",
          borderTop: `1.6px solid rgba(31,31,31,0.45)`,
        }}
      />
      {/* picture rail near the ceiling */}
      <div
        className="absolute inset-x-0"
        style={{ top: 74, height: 6, background: "#e7dfd0", borderTop: `1.4px solid rgba(31,31,31,0.3)` }}
      />
    </div>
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
        transform: `translateX(${side === "left" ? -HW : HW}px) translateY(-170px) translateZ(${z}px) rotateY(${
          side === "left" ? 90 : -90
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
          boxShadow: `4px 5px 0 rgba(31,31,31,0.35)`,
        }}
      >
        <div className="absolute inset-2" style={{ border: `1px solid rgba(31,31,31,0.3)` }} />
        <svg viewBox="0 0 100 100" className="absolute inset-3 h-[calc(100%-24px)] w-[calc(100%-24px)]">
          <path
            d="M6 82 C 24 40, 38 70, 52 34 C 64 6, 80 60, 94 26"
            fill="none"
            stroke={ink}
            strokeWidth="2"
            opacity="0.45"
          />
          <circle cx="72" cy="22" r="9" fill="none" stroke={ink} strokeWidth="1.6" opacity="0.35" />
        </svg>
        <p className="absolute -bottom-6 left-0 text-[11px]" style={{ fontFamily: script, opacity: 0.5 }}>
          {label}
        </p>
      </div>
    </div>
  );
}

const DOOR_H = 330;

const doorStickerColors = ["#e44d26", "#2965f1", "#f7df1e", "#61dafb", "#3c873a", "#777bb3"];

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
        width: 150,
        height: DOOR_H,
        transformOrigin: "0% 0%",
        transform: `translateX(${door.side === "left" ? -HW : HW}px) translateY(${
          FLOOR_Y - DOOR_H
        }px) translateZ(${z}px) rotateY(${door.side === "left" ? 90 : -90}deg)`,
        transformStyle: "preserve-3d",
      }}
    >
      <button onClick={() => onEnter(door.id)} className="group block text-left" style={{ cursor: "pointer" }}>
        {/* hanging signboard, angled toward the camera so the title reads clearly */}
        <div
          className="absolute -top-[86px] left-1/2 -translate-x-1/2"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateY(${door.side === "left" ? -62 : 62}deg)`,
          }}
        >
          <div className="relative flex justify-center">
            <span className="absolute -top-5 left-4 h-5 w-px" style={{ background: ink, opacity: 0.6 }} />
            <span className="absolute -top-5 right-4 h-5 w-px" style={{ background: ink, opacity: 0.6 }} />
            <div
              className="whitespace-nowrap px-5 py-1.5 text-center"
              style={{ background: paper, border: `2.5px solid ${ink}`, boxShadow: `3px 4px 0 rgba(31,31,31,0.35)` }}
            >
              <p className="text-[21px] leading-tight tracking-[0.14em]">{door.label}</p>
            </div>
          </div>
        </div>

        {/* the door itself — wooden, it lifts and colours up as you point at it */}
        <div
          className="relative transition-all duration-300 group-hover:scale-[1.04] group-hover:brightness-105"
          style={{
            height: DOOR_H,
            width: 150,
            background: wood,
            backgroundImage:
              "repeating-linear-gradient(0deg, rgba(90,52,20,0.16) 0 1.5px, transparent 1.5px 22px), linear-gradient(100deg, rgba(255,255,255,0.35), rgba(120,72,30,0.14))",
            border: `3px solid ${woodInk}`,
            borderRadius: "5px 5px 0 0",
            boxShadow: `4px 5px 0 rgba(31,31,31,0.35)`,
          }}
        >
          {/* carved panels */}
          <svg viewBox="0 0 150 330" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
            <rect x="14" y="16" width="122" height="140" fill="rgba(255,255,255,0.35)" stroke={woodInk} strokeWidth="2" />
            <rect x="24" y="26" width="102" height="120" fill="none" stroke={woodInk} strokeWidth="1" opacity="0.5" />
            <rect x="14" y="176" width="122" height="138" fill="rgba(255,255,255,0.28)" stroke={woodInk} strokeWidth="2" />
          </svg>
          {/* tech stickers stuck on the lower panel */}
          <div className="absolute inset-x-6 top-[192px] flex flex-wrap gap-1.5">
            {doorStickerColors.slice(0, door.side === "left" ? 6 : 4).map((c, i) => (
              <span
                key={i}
                className="h-7 w-7"
                style={{
                  background: c,
                  border: `1.5px solid ${ink}`,
                  borderRadius: 5,
                  transform: `rotate(${i % 2 ? 4 : -4}deg)`,
                }}
              />
            ))}
          </div>
          {/* knob */}
          <span
            className="absolute top-1/2 h-3.5 w-3.5 rounded-full"
            style={{
              left: door.side === "left" ? 10 : undefined,
              right: door.side === "left" ? undefined : 10,
              border: `2px solid ${woodInk}`,
              background: paper,
            }}
          />
          <p
            className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] tracking-[0.22em]"
            style={{ opacity: 0.5 }}
          >
            {door.sub.toUpperCase()}
          </p>
        </div>

        {/* hand-drawn arrow pointing at the door, like the reference */}
        <svg
          className="pointer-events-none absolute -top-8"
          style={{ [door.side === "left" ? "right" : "left"]: -96 } as React.CSSProperties}
          width="96"
          height="70"
          viewBox="0 0 96 70"
          aria-hidden
        >
          <g transform={door.side === "left" ? "scale(-1,1) translate(-96,0)" : undefined}>
            <path d="M8 12 C 40 6, 74 22, 82 52" fill="none" stroke={ink} strokeWidth="2" opacity="0.55" />
            <path d="M82 52 l -12 -10 M82 52 l 4 -15" fill="none" stroke={ink} strokeWidth="2" opacity="0.55" />
          </g>
        </svg>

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

/* ---------------- gallery: open-air terrace ---------------- */

const kraft = "#e8dcc1";
const kraftDark = "#cbb98f";

const techTiles: Record<string, { label: string; bg: string; fg: string }> = {
  HTML: { label: "5", bg: "#e44d26", fg: "#ffffff" },
  "HTML / CSS": { label: "5", bg: "#e44d26", fg: "#ffffff" },
  CSS: { label: "3", bg: "#2965f1", fg: "#ffffff" },
  JS: { label: "JS", bg: "#f7df1e", fg: "#1f1f1f" },
  JavaScript: { label: "JS", bg: "#f7df1e", fg: "#1f1f1f" },
  "React.js": { label: "⚛", bg: "#61dafb", fg: "#0b2b33" },
  "Node.js": { label: "N", bg: "#3c873a", fg: "#ffffff" },
  PHP: { label: "php", bg: "#777bb3", fg: "#ffffff" },
  Python: { label: "Py", bg: "#3776ab", fg: "#ffffff" },
  "Machine Learning": { label: "ML", bg: "#f9a825", fg: "#1f1f1f" },
  "Suno API": { label: "API", bg: "#2b2b2b", fg: "#ffffff" },
};

function TechTile({ tech }: { tech: string }) {
  const t = techTiles[tech] ?? { label: tech.slice(0, 3), bg: "#ffffff", fg: ink };
  return (
    <div
      title={tech}
      className="flex h-10 w-10 items-center justify-center text-sm font-bold"
      style={{
        background: t.bg,
        color: t.fg,
        border: `2px solid ${ink}`,
        borderRadius: 6,
        boxShadow: `2px 2px 0 rgba(31,31,31,0.4)`,
      }}
    >
      {t.label}
    </div>
  );
}

function Cloud({ x, y, s, o = 0.35 }: { x: string; y: string; s: number; o?: number }) {
  return (
    <svg
      className="pointer-events-none absolute"
      style={{ left: x, top: y, width: 150 * s, opacity: o }}
      viewBox="0 0 150 60"
      filter="url(#wobble)"
      aria-hidden
    >
      <path
        d="M14 50 C -4 50, 0 26, 20 28 C 24 8, 56 4, 66 22 C 80 8, 112 12, 114 30 C 138 26, 146 50, 126 50 Z"
        fill="none"
        stroke={ink}
        strokeWidth="2"
      />
    </svg>
  );
}

function Skyline() {
  const rand = (i: number, a: number, b: number) => a + (((i * 9301 + 49297) % 233280) / 233280) * (b - a);
  return (
    <svg className="absolute inset-x-0 bottom-0 h-[190px] w-full" preserveAspectRatio="none" viewBox="0 0 1600 190" aria-hidden>
      {Array.from({ length: 46 }).map((_, i) => {
        const w = rand(i + 3, 18, 46);
        const h = rand(i + 11, 34, 150);
        const x = i * 35 + rand(i, -6, 6);
        return (
          <g key={i} opacity={0.28}>
            <rect x={x} y={190 - h} width={w} height={h} fill="none" stroke={ink} strokeWidth="1.6" />
            {Array.from({ length: Math.max(1, Math.floor(h / 26)) }).map((__, r) => (
              <line
                key={r}
                x1={x + 3}
                x2={x + w - 3}
                y1={190 - h + 12 + r * 24}
                y2={190 - h + 12 + r * 24}
                stroke={ink}
                strokeWidth="1"
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
}

function Balustrade() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[110px] h-[130px]" aria-hidden>
      <div className="absolute inset-x-0 top-0 h-[7px]" style={{ border: `2px solid ${ink}`, background: paper, opacity: 0.85 }} />
      <div className="absolute inset-x-0 bottom-0 h-[7px]" style={{ border: `2px solid ${ink}`, background: paper, opacity: 0.85 }} />
      <div className="absolute inset-x-0 top-[7px] bottom-[7px] flex justify-between px-1">
        {Array.from({ length: 34 }).map((_, i) => (
          <svg key={i} viewBox="0 0 24 100" className="h-full w-[26px]" style={{ opacity: 0.5 }}>
            <path
              d="M4 0 h16 M6 6 C 20 20, 2 30, 18 44 C 4 58, 20 70, 6 84 M4 96 h16"
              fill="none"
              stroke={ink}
              strokeWidth="2"
            />
          </svg>
        ))}
      </div>
    </div>
  );
}

function GalleryRoom() {
  const [open, setOpen] = useState<string | null>(null);
  const active = projects.find((p) => p.id === open);
  const wall = [...projects, ...projects.slice(0, 2)];

  return (
    <motion.div
      className="fixed inset-0 z-20 overflow-hidden"
      style={{ background: paper, backgroundImage: paperTexture }}
      initial={{ opacity: 0, scale: 1.12, filter: "blur(8px)" }}
      animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* sky */}
      <Cloud x="4%" y="16%" s={1.1} />
      <Cloud x="26%" y="8%" s={0.8} o={0.25} />
      <Cloud x="52%" y="18%" s={1.4} o={0.3} />
      <Cloud x="76%" y="6%" s={1} o={0.22} />
      <Cloud x="88%" y="22%" s={1.6} o={0.3} />

      {/* city + terrace */}
      <div className="absolute inset-x-0 bottom-[150px] h-[190px]">
        <Skyline />
      </div>
      <Balustrade />
      {/* herringbone floor */}
      <div
        className="absolute inset-x-0 bottom-0 h-[118px]"
        style={{
          borderTop: `2px solid ${ink}`,
          backgroundImage:
            "repeating-linear-gradient(45deg, rgba(31,31,31,0.22) 0 1.4px, transparent 1.4px 26px), repeating-linear-gradient(-45deg, rgba(31,31,31,0.22) 0 1.4px, transparent 1.4px 26px)",
        }}
      />

      {/* horizontally scrollable wall of framed drawings hung on a wire */}
      <div
        className="absolute inset-x-0 top-[16%] overflow-x-auto overflow-y-hidden pb-6"
        style={{ scrollbarWidth: "none" }}
      >
        <div className="relative h-[340px]" style={{ width: wall.length * 260 + 160 }}>
          {/* sagging wire */}
          <svg className="absolute left-0 top-[26px] h-[70px]" style={{ width: wall.length * 260 + 160 }} preserveAspectRatio="none" viewBox={`0 0 ${wall.length * 260 + 160} 70`}>
            <path
              d={`M0 8 Q ${(wall.length * 260 + 160) / 2} 62, ${wall.length * 260 + 160} 8`}
              fill="none"
              stroke={ink}
              strokeWidth="2"
              opacity="0.7"
            />
          </svg>
          {wall.map((p, i) => {
            const t = wall.length > 1 ? i / (wall.length - 1) : 0.5;
            const sag = Math.sin(Math.PI * t) * 46;
            return (
              <motion.button
                key={`${p.id}-${i}`}
                onClick={() => setOpen(p.id)}
                className="absolute top-0 text-left"
                style={{ left: 80 + i * 260 }}
                initial={{ opacity: 0, y: -14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.06 }}
                whileHover={{ y: -8 }}
              >
                <div className="relative" style={{ marginTop: 8 + sag }}>
                  <div className="mx-auto h-6 w-px" style={{ background: ink, opacity: 0.6 }} />
                  <div
                    className="w-[210px] p-3"
                    style={{
                      background: paper,
                      border: `2.5px solid ${ink}`,
                      boxShadow: `4px 5px 0 rgba(31,31,31,0.28)`,
                      transform: `rotate(${i % 2 ? 0.8 : -0.8}deg)`,
                    }}
                  >
                    <p className="mb-2 text-center text-[11px] tracking-[0.22em]" style={{ opacity: 0.7 }}>
                      {p.title.split("—")[0].trim().toUpperCase()}
                    </p>
                    <div
                      className="flex h-[150px] items-center justify-center p-2"
                      style={{
                        border: `1.5px solid rgba(31,31,31,0.6)`,
                        backgroundImage: "repeating-linear-gradient(45deg, rgba(31,31,31,0.07) 0 1px, transparent 1px 9px)",
                      }}
                    >
                      <span className="text-center text-sm leading-snug" style={{ opacity: 0.65 }}>
                        {p.description.slice(0, 62)}…
                      </span>
                    </div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* art critic plaque */}
      <div className="absolute bottom-[18px] left-1/2 -translate-x-1/2">
        <div
          className="flex items-center gap-2 px-3 py-1"
          style={{ background: paper, border: `1.5px solid ${ink}` }}
        >
          <span className="h-3 w-3" style={{ border: `1.5px solid ${ink}` }} />
          <span className="text-[11px] leading-tight">
            <span style={{ fontFamily: script }}>ART CRITIC</span>
            <br />
            <span style={{ opacity: 0.6 }}>Click project to inspect</span>
          </span>
        </div>
      </div>

      {/* project details — kraft panel like the reference */}
      <AnimatePresence>
        {active && (
          <motion.div
            className="fixed inset-0 z-40 flex items-center justify-center px-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          >
            <motion.div
              initial={{ scale: 0.7, y: 40, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", damping: 20, stiffness: 220 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[420px] p-3"
              style={{
                background: kraft,
                border: `3px solid ${kraftDark}`,
                boxShadow: `6px 8px 0 rgba(31,31,31,0.3)`,
              }}
            >
              <div className="p-4" style={{ border: `2px solid ${kraftDark}`, background: "rgba(255,255,255,0.35)" }}>
                <p className="text-center text-lg font-bold tracking-wide">PROJECT DETAILS:</p>
                <p className="mt-3 text-center text-[13px] leading-relaxed">{active.description}</p>
              </div>

              <div className="mt-3 p-3" style={{ border: `2px solid ${kraftDark}`, background: "rgba(255,255,255,0.35)" }}>
                <p className="text-center text-sm font-bold tracking-[0.18em]">TECH STACK</p>
                <div className="mt-3 flex flex-wrap justify-center gap-3">
                  {active.tech.map((t) => (
                    <TechTile key={t} tech={t} />
                  ))}
                </div>
              </div>

              <a
                href={active.liveUrl ?? active.githubUrl ?? profile.github}
                target="_blank"
                rel="noreferrer"
                className="mt-3 block py-3 text-center text-base font-bold tracking-[0.12em]"
                style={{
                  border: `2px solid ${kraftDark}`,
                  background: "rgba(255,255,255,0.35)",
                  color: ink,
                  textDecoration: "none",
                }}
              >
                OPEN PROJECT
              </a>
              <button onClick={() => setOpen(null)} className="mt-2 w-full text-center text-[11px]" style={{ opacity: 0.6 }}>
                click anywhere to close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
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
