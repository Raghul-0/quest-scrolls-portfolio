import { motion, useAnimation, AnimatePresence } from "framer-motion";
import { useRef, useState, useCallback } from "react";
import swordsmanImg from "@/assets/swordsman.png";
import { playSwordSlash, playHitImpact } from "@/lib/sfx";

interface GameHubProps {
  onSelectOption: (option: string) => void;
  activeSection: string | null;
}

const menuOptions = [
  { id: "status", label: "STATUS", icon: "⚔️", description: "View character details", color: "oklch(0.55 0.2 25)", weapon: "🗡️" },
  { id: "skills", label: "SKILLS", icon: "🌀", description: "Ninja skill scrolls", color: "oklch(0.55 0.2 290)", weapon: "🏹" },
  { id: "quests", label: "QUESTS", icon: "🗺️", description: "Completed adventures", color: "oklch(0.6 0.18 155)", weapon: "🔨" },
  { id: "party", label: "JOIN PARTY", icon: "🤝", description: "Contact & connect", color: "oklch(0.78 0.15 80)", weapon: "🗡️🗡️" },
];

export function GameHub({ onSelectOption, activeSection }: GameHubProps) {
  const [currentWeapon, setCurrentWeapon] = useState("🗡️");
  const characterRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const containerRef = useRef<HTMLDivElement>(null);
  const characterControls = useAnimation();
  const swordControls = useAnimation();
  const [isAttacking, setIsAttacking] = useState(false);
  const [hitOption, setHitOption] = useState<string | null>(null);
  const [facingLeft, setFacingLeft] = useState(false);
  const [showSlash, setShowSlash] = useState(false);
  const [slashPos, setSlashPos] = useState({ x: 0, y: 0 });

  // Idle sword sway
  const idleSwordVariants = {
    idle: {
      rotate: [0, -5, 0, 5, 0],
      transition: { duration: 2.5, repeat: Infinity, ease: "easeInOut" as const },
    },
  };

  const handleOptionClick = useCallback(async (optionId: string) => {
    if (isAttacking) return;

    const charEl = characterRef.current;
    const btnEl = buttonRefs.current[optionId];
    const containerEl = containerRef.current;
    if (!charEl || !btnEl || !containerEl) {
      onSelectOption(optionId);
      return;
    }

    setIsAttacking(true);
    const option = menuOptions.find((o) => o.id === optionId);
    if (option) setCurrentWeapon(option.weapon);

    const charRect = charEl.getBoundingClientRect();
    const btnRect = btnEl.getBoundingClientRect();
    const containerRect = containerEl.getBoundingClientRect();

    const charCenterX = charRect.left + charRect.width / 2;
    const charCenterY = charRect.top + charRect.height / 2;
    const btnCenterX = btnRect.left + btnRect.width / 2;
    const btnCenterY = btnRect.top + btnRect.height / 2;

    const deltaX = btnCenterX - charCenterX;
    const deltaY = btnCenterY - charCenterY - 40; // Stop slightly above button center

    const movingLeft = deltaX < 0;
    setFacingLeft(movingLeft);

    // Phase 1: Run toward button
    await characterControls.start({
      x: deltaX,
      y: deltaY,
      transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] },
    });

    // Phase 2: Sword slash!
    setSlashPos({
      x: btnRect.left - containerRect.left + btnRect.width / 2,
      y: btnRect.top - containerRect.top + btnRect.height / 2,
    });
    setShowSlash(true);
    setHitOption(optionId);
    playSwordSlash();

    // Swing the sword
    await swordControls.start({
      rotate: movingLeft ? [-60, 60] : [60, -60],
      scale: [1, 1.4, 1],
      transition: { duration: 0.25, ease: "easeOut" },
    });

    // Hold + impact sound
    playHitImpact();
    await new Promise((r) => setTimeout(r, 250));

    // Phase 3: Reset sword
    await swordControls.start({
      rotate: 0,
      scale: 1,
      transition: { duration: 0.15 },
    });

    setShowSlash(false);
    setHitOption(null);

    // Phase 4: Small jump back
    await characterControls.start({
      x: deltaX + (movingLeft ? 30 : -30),
      y: deltaY - 15,
      transition: { duration: 0.15 },
    });

    await new Promise((r) => setTimeout(r, 100));

    // Reset
    setIsAttacking(false);
    setFacingLeft(false);
    characterControls.set({ x: 0, y: 0 });
    onSelectOption(optionId);
  }, [isAttacking, characterControls, swordControls, onSelectOption]);

  return (
    <div ref={containerRef} className="min-h-screen flex flex-col items-center justify-center relative px-4 py-16">
      {/* Title */}
      <motion.div
        className="text-center mb-12"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, type: "spring" }}
      >
        <h2 className="pixel-text text-sm md:text-base mb-2" style={{ color: "oklch(0.6 0.04 260)" }}>
          ═══ MAIN MENU ═══
        </h2>
        <h3 className="pixel-text text-lg md:text-2xl glow-gold" style={{ color: "oklch(0.78 0.15 80)" }}>
          SELECT YOUR PATH
        </h3>
      </motion.div>

      {/* Menu Options Grid */}
      <div className="grid grid-cols-2 gap-4 md:gap-6 max-w-xl w-full relative">
        {menuOptions.map((option, index) => (
          <motion.button
            key={option.id}
            ref={(el) => { buttonRefs.current[option.id] = el; }}
            onClick={() => handleOptionClick(option.id)}
            className="rpg-frame p-4 md:p-6 cursor-pointer group relative overflow-hidden"
            initial={{ opacity: 0, y: 40, scale: 0.8 }}
            animate={{
              opacity: 1,
              y: 0,
              scale: hitOption === option.id ? [1, 0.85, 1.1, 0.95, 1] : 1,
            }}
            transition={{
              delay: hitOption === option.id ? 0 : 0.5 + index * 0.15,
              type: hitOption === option.id ? "tween" : "spring",
              duration: hitOption === option.id ? 0.35 : undefined,
              damping: 15,
            }}
            whileHover={isAttacking ? {} : { scale: 1.08, y: -5 }}
            whileTap={isAttacking ? {} : { scale: 0.95 }}
            style={{ borderColor: activeSection === option.id ? option.color : undefined }}
          >
            {/* Glow on hover */}
            <motion.div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{
                background: `radial-gradient(circle at center, ${option.color.replace(")", " / 0.15)")}, transparent 70%)`,
              }}
            />

            {/* Hit flash */}
            <AnimatePresence>
              {hitOption === option.id && (
                <motion.div
                  className="absolute inset-0 z-10"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 0.6, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  style={{ background: `radial-gradient(circle, white 0%, ${option.color.replace(")", " / 0.6)")} 40%, transparent 80%)` }}
                />
              )}
            </AnimatePresence>

            <div className="relative z-10">
              <span className="text-3xl md:text-4xl block mb-2">{option.icon}</span>
              <span className="pixel-text text-xs md:text-sm block" style={{ color: option.color }}>
                {option.label}
              </span>
              <span className="pixel-body text-sm mt-1 block" style={{ color: "oklch(0.6 0.04 260)" }}>
                {option.description}
              </span>
            </div>

            {/* Corner decorations */}
            <div className="absolute top-1 left-1 w-2 h-2" style={{ borderTop: `1px solid ${option.color}`, borderLeft: `1px solid ${option.color}` }} />
            <div className="absolute top-1 right-1 w-2 h-2" style={{ borderTop: `1px solid ${option.color}`, borderRight: `1px solid ${option.color}` }} />
            <div className="absolute bottom-1 left-1 w-2 h-2" style={{ borderBottom: `1px solid ${option.color}`, borderLeft: `1px solid ${option.color}` }} />
            <div className="absolute bottom-1 right-1 w-2 h-2" style={{ borderBottom: `1px solid ${option.color}`, borderRight: `1px solid ${option.color}` }} />
          </motion.button>
        ))}
      </div>

      {/* Swordsman - positioned below options, right side */}
      <motion.div
        ref={characterRef}
        className="mt-8 relative z-20 self-end mr-8 md:mr-16"
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.6, type: "spring", damping: 12 }}
      >
        <motion.div
          animate={characterControls}
          style={{ willChange: "transform" }}
        >
          <div
            className="relative"
            style={{ transform: facingLeft ? "scaleX(-1)" : "scaleX(1)" }}
          >
            {/* Swordsman body */}
            <motion.img
              src={swordsmanImg}
              alt="Knight character"
              className="w-20 h-20 md:w-28 md:h-28 object-contain"
              style={{ imageRendering: "pixelated" }}
              animate={
                !isAttacking
                  ? { y: [0, -4, 0], rotate: [0, 1, 0, -1, 0] }
                  : {}
              }
              transition={
                !isAttacking
                  ? { duration: 2, repeat: Infinity, ease: "easeInOut" }
                  : {}
              }
            />
            {/* Sword */}
            <motion.div
              className="absolute -right-2 top-1/4 origin-bottom-left"
              animate={isAttacking ? swordControls : "idle"}
              variants={idleSwordVariants}
              style={{ fontSize: "1.5rem", filter: "drop-shadow(0 0 6px oklch(0.78 0.15 80 / 0.6))" }}
            >
              {currentWeapon}
            </motion.div>
          </div>
        </motion.div>
      </motion.div>

      {/* Slash VFX */}
      <AnimatePresence>
        {showSlash && (
          <motion.div
            className="absolute z-30 pointer-events-none"
            style={{ left: slashPos.x, top: slashPos.y, transform: "translate(-50%, -50%)" }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [0.3, 1.5, 2, 2.5] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            {/* Slash lines */}
            <svg width="120" height="120" viewBox="0 0 120 120" className="absolute -top-[60px] -left-[60px]">
              <motion.line
                x1="20" y1="20" x2="100" y2="100"
                stroke="oklch(0.78 0.15 80)" strokeWidth="3" strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: [0, 1, 0] }}
                transition={{ duration: 0.3 }}
              />
              <motion.line
                x1="100" y1="20" x2="20" y2="100"
                stroke="oklch(0.9 0.12 60)" strokeWidth="2" strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: [0, 1, 0] }}
                transition={{ duration: 0.3, delay: 0.05 }}
              />
              <motion.line
                x1="60" y1="10" x2="60" y2="110"
                stroke="white" strokeWidth="2" strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: [0, 0.8, 0] }}
                transition={{ duration: 0.25, delay: 0.08 }}
              />
            </svg>
            <motion.span
              className="text-4xl md:text-5xl block"
              initial={{ scale: 0.5, rotate: -30 }}
              animate={{ scale: [0.5, 1.2, 0.8], rotate: [0, 20, 0], opacity: [1, 1, 0] }}
              transition={{ duration: 0.35 }}
            >
              💥
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hint text */}
      <motion.p
        className="pixel-body text-base mt-6"
        style={{ color: "oklch(0.5 0.03 260)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.7, 0.3, 0.7] }}
        transition={{ delay: 1.5, duration: 2, repeat: Infinity }}
      >
        ▶ Click an option — the knight will strike! ◀
      </motion.p>
    </div>
  );
}
