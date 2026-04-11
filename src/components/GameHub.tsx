import { motion, useAnimation } from "framer-motion";
import { useRef, useState, useCallback } from "react";
import swordsmanImg from "@/assets/swordsman.png";

interface GameHubProps {
  onSelectOption: (option: string) => void;
  activeSection: string | null;
}

const menuOptions = [
  { id: "status", label: "STATUS", icon: "⚔️", description: "View character details", color: "oklch(0.55 0.2 25)" },
  { id: "skills", label: "SKILLS", icon: "🌀", description: "Ninja skill scrolls", color: "oklch(0.55 0.2 290)" },
  { id: "quests", label: "QUESTS", icon: "🗺️", description: "Completed adventures", color: "oklch(0.6 0.18 155)" },
  { id: "party", label: "JOIN PARTY", icon: "🤝", description: "Contact & connect", color: "oklch(0.78 0.15 80)" },
];

export function GameHub({ onSelectOption, activeSection }: GameHubProps) {
  const characterRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const containerRef = useRef<HTMLDivElement>(null);
  const characterControls = useAnimation();
  const [isAttacking, setIsAttacking] = useState(false);
  const [slashTarget, setSlashTarget] = useState<{ x: number; y: number } | null>(null);
  const [hitOption, setHitOption] = useState<string | null>(null);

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

    const charRect = charEl.getBoundingClientRect();
    const btnRect = btnEl.getBoundingClientRect();
    const containerRect = containerEl.getBoundingClientRect();

    // Calculate movement delta relative to character's current position
    const targetX = btnRect.left + btnRect.width / 2 - (charRect.left + charRect.width / 2);
    const targetY = btnRect.top + btnRect.height / 2 - (charRect.top + charRect.height / 2);

    // Flip character if moving left
    const flipX = targetX < 0;

    // Set slash position relative to container
    setSlashTarget({
      x: btnRect.left - containerRect.left + btnRect.width / 2,
      y: btnRect.top - containerRect.top + btnRect.height / 2,
    });

    // Phase 1: Run to target
    await characterControls.start({
      x: targetX,
      y: targetY - 20,
      scaleX: flipX ? -1 : 1,
      transition: { duration: 0.4, ease: "easeIn" },
    });

    // Phase 2: Attack slash
    setHitOption(optionId);
    await characterControls.start({
      rotate: flipX ? -30 : 30,
      scale: 1.3,
      transition: { duration: 0.1 },
    });

    // Phase 3: Hold briefly
    await new Promise((r) => setTimeout(r, 200));

    // Phase 4: Reset and trigger
    await characterControls.start({
      rotate: 0,
      scale: 1,
      transition: { duration: 0.1 },
    });

    // Small delay then navigate
    await new Promise((r) => setTimeout(r, 150));
    setIsAttacking(false);
    setSlashTarget(null);
    setHitOption(null);
    characterControls.set({ x: 0, y: 0, scaleX: 1 });
    onSelectOption(optionId);
  }, [isAttacking, characterControls, onSelectOption]);

  return (
    <div ref={containerRef} className="min-h-screen flex flex-col items-center justify-center relative px-4 py-16">
      {/* Title */}
      <motion.div
        className="text-center mb-12"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, type: "spring" }}
      >
        <h2
          className="pixel-text text-sm md:text-base mb-2"
          style={{ color: "oklch(0.6 0.04 260)" }}
        >
          ═══ MAIN MENU ═══
        </h2>
        <h3
          className="pixel-text text-lg md:text-2xl glow-gold"
          style={{ color: "oklch(0.78 0.15 80)" }}
        >
          SELECT YOUR PATH
        </h3>
      </motion.div>

      {/* Character */}
      <motion.div
        ref={characterRef}
        className="mb-10 float-animation relative z-20"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3, type: "spring", damping: 12 }}
        style={{ willChange: "transform" }}
      >
        <motion.div animate={characterControls}>
          <img
            src={swordsmanImg}
            alt="Knight character"
            className="w-24 h-24 md:w-32 md:h-32 object-contain"
            style={{ imageRendering: "pixelated" }}
          />
        </motion.div>
      </motion.div>

      {/* Slash effect */}
      {slashTarget && (
        <motion.div
          className="absolute z-30 pointer-events-none"
          style={{ left: slashTarget.x, top: slashTarget.y, transform: "translate(-50%, -50%)" }}
          initial={{ opacity: 0, scale: 0, rotate: -45 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.5, 1.5, 2, 2.5], rotate: [0, 15, 30, 45] }}
          transition={{ duration: 0.4 }}
        >
          <span className="text-5xl md:text-7xl">💥</span>
        </motion.div>
      )}

      {/* Menu Options Grid */}
      <div className="grid grid-cols-2 gap-4 md:gap-6 max-w-xl w-full">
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
              scale: hitOption === option.id ? [1, 0.9, 1.05, 0.95] : 1,
            }}
            transition={{
              delay: hitOption === option.id ? 0 : 0.5 + index * 0.15,
              type: hitOption === option.id ? "tween" : "spring",
              duration: hitOption === option.id ? 0.3 : undefined,
              damping: 15,
            }}
            whileHover={isAttacking ? {} : { scale: 1.08, y: -5 }}
            whileTap={isAttacking ? {} : { scale: 0.95 }}
            style={{
              borderColor: activeSection === option.id ? option.color : undefined,
            }}
          >
            {/* Glow on hover */}
            <motion.div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{
                background: `radial-gradient(circle at center, ${option.color.replace(")", " / 0.15)")}, transparent 70%)`,
              }}
            />

            {/* Hit flash */}
            {hitOption === option.id && (
              <motion.div
                className="absolute inset-0 z-10"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.8, 0] }}
                transition={{ duration: 0.3 }}
                style={{ background: `radial-gradient(circle, white 0%, ${option.color.replace(")", " / 0.5)")} 50%, transparent 80%)` }}
              />
            )}

            <div className="relative z-10">
              <span className="text-3xl md:text-4xl block mb-2">{option.icon}</span>
              <span
                className="pixel-text text-xs md:text-sm block"
                style={{ color: option.color }}
              >
                {option.label}
              </span>
              <span
                className="pixel-body text-sm mt-1 block"
                style={{ color: "oklch(0.6 0.04 260)" }}
              >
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

      {/* Hint text */}
      <motion.p
        className="pixel-body text-base mt-8"
        style={{ color: "oklch(0.5 0.03 260)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.7, 0.3, 0.7] }}
        transition={{ delay: 1.5, duration: 2, repeat: Infinity }}
      >
        ▶ Click an option to explore ◀
      </motion.p>
    </div>
  );
}
