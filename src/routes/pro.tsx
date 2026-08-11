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

        {/* tree, left */}
        <svg
          className="absolute bottom-[16%] left-[3%] h-[74%] w-[34%]"
          viewBox="0 0 300 500"
          filter="url(#wobble)"
          preserveAspectRatio="xMinYMax meet"
        >
          <path d="M150 500 L150 250" stroke={ink} strokeWidth="4" fill="none" />
          <path
            d="M150 300 C 110 268, 96 232, 70 210 M150 330 C 196 300, 214 264, 236 244 M150 268 C 132 236, 126 208, 132 178 M150 262 C 172 232, 182 208, 182 176"
            stroke={ink}
            strokeWidth="2.4"
            fill="none"
          />
          <path
            d="M150 190 C 70 190, 34 128, 74 88 C 66 42, 130 12, 168 40 C 224 18, 268 66, 244 110 C 274 152, 224 196, 150 190 Z"
            fill="none"
            stroke={ink}
            strokeWidth="2.6"
          />
          <path
            d="M96 110 q 22 -18 40 6 M170 76 q 26 -12 40 14 M120 152 q 30 -16 52 8"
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
              background: paper,
              border: `3px solid ${ink}`,
              borderBottom: "none",
              borderRadius: "10px 10px 0 0",
              boxShadow: `5px 0 0 rgba(31,31,31,0.35)`,
            }}
          >
            <div
              className="pointer-events-none absolute inset-3 bottom-0"
              style={{ border: `1.5px dashed rgba(31,31,31,0.35)`, borderBottom: "none", borderRadius: "6px 6px 0 0" }}
            />
            <div className="grid grid-cols-2 gap-2 px-5">
              {doorStickers.map((s, i) => (
                <motion.span
                  key={s}
                  className="flex h-9 items-center justify-center rounded-md text-[10px] tracking-[0.12em]"
                  style={{ border: `2px solid ${ink}`, background: paper, transform: `rotate(${i % 2 ? 3 : -3}deg)` }}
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
const HW = 620; // half width — wall x position
const FLOOR_Y = 250; // floor plane, below screen center
const WALL_TOP = -330; // ceiling plane
const HALL_LEN = 6000;

const wallArt = [
  { z: -520, side: "right" as const, w: 150, h: 120, label: "sketch #1" },
  { z: -1150, side: "left" as const, w: 130, h: 160, label: "self portrait" },
  { z: -1850, side: "right" as const, w: 160, h: 120, label: "night notes" },
  { z: -2500, side: "left" as const, w: 150, h: 120, label: "loose lines" },
];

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

  const walk = depth * 2600;

  return (
    <div
      className="relative flex h-screen items-center justify-center"
      style={{ perspective: "760px", perspectiveOrigin: "50% 46%" }}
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
            background: paper,
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(31,31,31,0.40) 0 1.4px, transparent 1.4px 62px), repeating-linear-gradient(90deg, rgba(31,31,31,0.10) 0 1px, transparent 1px 16px), repeating-linear-gradient(0deg, rgba(31,31,31,0.07) 0 1px, transparent 1px 220px)",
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
            background: paper,
          }}
        />
        <SideWall side="left" />
        <SideWall side="right" />

        {/* glowing opening at the end of the hall */}
        <motion.div
          className="absolute left-1/2 top-1/2"
          style={{
            width: 200,
            height: 150,
            marginLeft: -100,
            transform: `translateY(-40px) translateZ(-1500px)`,
            background: "#ffffff",
            boxShadow: "0 0 160px 120px rgba(255,255,255,0.95)",
          }}
          animate={{ opacity: [0.88, 1, 0.88] }}
          transition={{ duration: 3.4, repeat: Infinity }}
        />
      </div>


      {/* things that come toward you: art + doors */}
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
        {wallArt.map((a, i) => (
          <WallArt key={`w${i}`} {...a} />
        ))}
        {doors.map((d, i) => (
          <Door key={d.id} door={d} z={-900 - i * 620} onEnter={onEnter} />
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
  return (
    <div
      className="absolute left-1/2 top-1/2"
      style={{
        width: HALL_LEN,
        height: FLOOR_Y - WALL_TOP,
        transformOrigin: "0% 0%",
        transform: `translateX(${side === "left" ? -HW : HW}px) translateY(${WALL_TOP}px) rotateY(90deg)`,
        background: paper,
        backgroundImage: "linear-gradient(to bottom, rgba(31,31,31,0.05), rgba(31,31,31,0.015))",
        borderBottom: `2px solid rgba(31,31,31,0.4)`,
        borderTop: `1px solid rgba(31,31,31,0.15)`,
      }}
    />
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

const DOOR_H = 260;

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
        transform: `translateX(${door.side === "left" ? -HW : HW}px) translateY(${
          FLOOR_Y - DOOR_H
        }px) translateZ(${z}px) rotateY(${door.side === "left" ? 90 : -90}deg)`,
        transformStyle: "preserve-3d",
      }}
    >
      <button onClick={() => onEnter(door.id)} className="group block text-left" style={{ cursor: "pointer" }}>
        <div className="absolute -top-16 left-1/2 -translate-x-1/2">
          <SketchFrame className="whitespace-nowrap px-4 py-1" rotate={door.side === "left" ? -2 : 2}>
            <p className="text-center text-sm tracking-[0.2em]">{door.label}</p>
          </SketchFrame>
        </div>
        <div
          className="relative flex flex-col items-center justify-end pb-8 transition-transform duration-300 group-hover:scale-[1.03]"
          style={{
            height: DOOR_H,
            width: 156,
            background: paper,
            border: `2.5px solid ${ink}`,

            borderRadius: "6px 6px 2px 2px",
            boxShadow: `3px 4px 0 rgba(31,31,31,0.45)`,
          }}
        >
          <div className="absolute inset-3" style={{ border: `1px dashed rgba(31,31,31,0.35)` }} />
          <span
            className="absolute right-3 top-1/2 h-3 w-3 rounded-full"
            style={{ border: `2px solid ${ink}`, background: paper }}
          />
          <p className="text-[10px] tracking-[0.25em]" style={{ opacity: 0.55 }}>
            {door.sub.toUpperCase()}
          </p>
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
