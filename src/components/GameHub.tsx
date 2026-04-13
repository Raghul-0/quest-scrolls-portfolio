import { motion, useAnimation, AnimatePresence } from "framer-motion";
import { useRef, useState, useCallback } from "react";
import swordsmanImg from "@/assets/swordsman.png";
import { playSwordSlash, playHitImpact, playChestOpen, playDashSteps } from "@/lib/sfx";

interface GameHubProps {
  onSelectOption: (option: string) => void;
  activeSection: string | null;
}

const menuOptions = [
  { id: "status", label: "STATUS", icon: "⚔️", description: "Character details", color: "oklch(0.55 0.2 25)", weapon: "🗡️" },
  { id: "skills", label: "SKILLS", icon: "🌀", description: "Ninja skill scrolls", color: "oklch(0.55 0.2 290)", weapon: "🏹" },
  { id: "quests", label: "QUESTS", icon: "🗺️", description: "Completed adventures", color: "oklch(0.6 0.18 155)", weapon: "🔨" },
  { id: "party", label: "JOIN PARTY", icon: "🤝", description: "Contact & connect", color: "oklch(0.78 0.15 80)", weapon: "🗡️🗡️" },
];

export function GameHub({ onSelectOption }: GameHubProps) {
  const [chestOpened, setChestOpened] = useState(false);
  const [visibleOptions, setVisibleOptions] = useState<number[]>([]);
  const [currentWeapon, setCurrentWeapon] = useState("🗡️");
  const [isAttacking, setIsAttacking] = useState(false);
  const [attackTarget, setAttackTarget] = useState<string | null>(null);
  const [swordsmanX, setSwordsmanX] = useState(0);
  const swordControls = useAnimation();
  const lidControls = useAnimation();
  const swordsmanControls = useAnimation();
  const optionRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const swordsmanRef = useRef<HTMLDivElement>(null);
  const [facingLeft, setFacingLeft] = useState(false);

  const idleSwordVariants = {
    idle: {
      rotate: [0, -5, 0, 5, 0],
      transition: { duration: 2.5, repeat: Infinity, ease: "easeInOut" as const },
    },
  };

  const handleChestClick = useCallback(async () => {
    if (chestOpened) return;
    setChestOpened(true);

    // Play chest opening sound
    playChestOpen();

    await lidControls.start({
      rotateX: -130,
      y: -24,
      transition: { duration: 0.5, type: "spring", stiffness: 180, damping: 12 },
    });

    for (let i = 0; i < menuOptions.length; i++) {
      await new Promise((r) => setTimeout(r, 300));
      setVisibleOptions((prev) => [...prev, i]);
    }
  }, [chestOpened, lidControls]);

  const handleOptionClick = useCallback(async (optionId: string) => {
    if (isAttacking) return;
    setIsAttacking(true);
    setAttackTarget(optionId);

    const option = menuOptions.find((o) => o.id === optionId);
    if (option) setCurrentWeapon(option.weapon);

    // Calculate dash target position
    const targetEl = optionRefs.current.get(optionId);
    const swordsmanEl = swordsmanRef.current;

    if (targetEl && swordsmanEl) {
      const targetRect = targetEl.getBoundingClientRect();
      const swordsmanRect = swordsmanEl.getBoundingClientRect();
      const targetCenterX = targetRect.left + targetRect.width / 2;
      const swordsmanCenterX = swordsmanRect.left + swordsmanRect.width / 2;
      const deltaX = targetCenterX - swordsmanCenterX;

      // Face the target
      setFacingLeft(deltaX < 0);

      // Dash toward target
      playDashSteps();
      await swordsmanControls.start({
        x: deltaX,
        y: -(swordsmanRect.top - targetRect.bottom + 20),
        transition: { duration: 0.3, ease: "easeIn" },
      });
    }

    // Attack!
    playSwordSlash();
    await swordControls.start({
      rotate: [0, -70, 80, 0],
      scale: [1, 1.5, 1.3, 1],
      transition: { duration: 0.35, ease: "easeOut" },
    });

    playHitImpact();
    await new Promise((r) => setTimeout(r, 250));

    // Dash back
    await swordsmanControls.start({
      x: 0,
      y: 0,
      transition: { duration: 0.25, ease: "easeOut" },
    });
    setFacingLeft(false);

    setIsAttacking(false);
    setAttackTarget(null);
    onSelectOption(optionId);
  }, [isAttacking, swordControls, swordsmanControls, onSelectOption]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative px-4 py-16">
      {/* Title */}
      <motion.div
        className="text-center mb-10"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, type: "spring" }}
      >
        <h2 className="pixel-text text-sm md:text-base mb-2" style={{ color: "oklch(0.6 0.04 260)" }}>
          ═══ TREASURE VAULT ═══
        </h2>
        <h1 className="pixel-text text-lg md:text-2xl glow-gold" style={{ color: "oklch(0.78 0.15 80)" }}>
          {chestOpened ? "CHOOSE YOUR PATH" : "OPEN THE CHEST"}
        </h1>
      </motion.div>

      {/* Big Central Treasure Chest */}
      <AnimatePresence>
        {!chestOpened && (
          <motion.button
            className="relative cursor-pointer focus:outline-none mb-8"
            onClick={handleChestClick}
            initial={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6, y: -40 }}
            transition={{ duration: 0.6, type: "spring", damping: 12 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            style={{ perspective: "800px" }}
          >
            <motion.div
              className="absolute inset-0 rounded-lg blur-2xl"
              style={{ background: "oklch(0.78 0.15 80)" }}
              animate={{ opacity: [0.15, 0.35, 0.15], scale: [1, 1.15, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />
            <BigChest lidControls={lidControls} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Opened chest decoration */}
      {chestOpened && (
        <motion.div
          className="relative mb-6"
          initial={{ scale: 1 }}
          animate={{ scale: 0.6, opacity: 0.5 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          style={{ perspective: "800px" }}
        >
          <BigChest lidControls={lidControls} />
        </motion.div>
      )}

      {/* Options revealed one by one */}
      <div className="flex flex-wrap justify-center gap-6 md:gap-8 max-w-3xl w-full">
        <AnimatePresence>
          {visibleOptions.map((idx) => {
            const option = menuOptions[idx];
            const isTarget = attackTarget === option.id;
            return (
              <motion.button
                key={option.id}
                ref={(el) => { if (el) optionRefs.current.set(option.id, el); }}
                className="relative flex flex-col items-center cursor-pointer focus:outline-none group"
                onClick={() => handleOptionClick(option.id)}
                initial={{ opacity: 0, y: 60, scale: 0, rotate: -15 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: isTarget ? 0.9 : 1,
                  rotate: 0,
                  filter: isTarget ? "brightness(2)" : "brightness(1)",
                }}
                transition={{ duration: 0.5, type: "spring", damping: 14 }}
                whileHover={{ scale: 1.1, y: -5 }}
                whileTap={{ scale: 0.92 }}
              >
                <motion.div
                  className="absolute inset-0 rounded-2xl blur-xl"
                  style={{ background: option.color }}
                  animate={{ opacity: isTarget ? 0.8 : 0.2 }}
                  transition={{ duration: 0.2 }}
                />
                <div
                  className="relative w-28 h-32 md:w-36 md:h-40 rounded-xl flex flex-col items-center justify-center gap-2 border-2"
                  style={{
                    background: "oklch(0.15 0.02 260)",
                    borderColor: option.color,
                    boxShadow: `0 0 20px ${option.color}40, inset 0 1px 0 oklch(0.25 0.02 260)`,
                  }}
                >
                  <span className="text-3xl md:text-4xl">{option.icon}</span>
                  <span className="pixel-text text-xs md:text-sm" style={{ color: option.color }}>
                    {option.label}
                  </span>
                  <span className="pixel-body text-xs" style={{ color: "oklch(0.55 0.03 260)" }}>
                    {option.description}
                  </span>
                </div>
                <AnimatePresence>
                  {isTarget && (
                    <motion.div
                      className="absolute inset-0 rounded-xl"
                      style={{ background: "white" }}
                      initial={{ opacity: 0.8 }}
                      animate={{ opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    />
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Swordsman — dashes to targets */}
      <motion.div
        ref={swordsmanRef}
        className="mt-8 relative z-20"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, type: "spring", damping: 12 }}
      >
        <motion.div animate={swordsmanControls} style={{ willChange: "transform" }}>
          <div className="relative" style={{ transform: facingLeft ? "scaleX(-1)" : "scaleX(1)" }}>
            <motion.img
              src={swordsmanImg}
              alt="Knight character"
              className="w-20 h-20 md:w-28 md:h-28 object-contain"
              style={{ imageRendering: "pixelated" }}
              animate={!isAttacking ? { y: [0, -4, 0], rotate: [0, 1, 0, -1, 0] } : {}}
              transition={!isAttacking ? { duration: 2, repeat: Infinity, ease: "easeInOut" } : {}}
            />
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

      {/* Hint */}
      <motion.p
        className="pixel-body text-base mt-4"
        style={{ color: "oklch(0.5 0.03 260)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.7, 0.3, 0.7] }}
        transition={{ delay: 1, duration: 2, repeat: Infinity }}
      >
        {chestOpened ? "▶ Click an option — swordsman attacks! ◀" : "▶ Click the chest to begin ◀"}
      </motion.p>
    </div>
  );
}

/* ─── Big Chest Component ─── */
function BigChest({ lidControls }: { lidControls: ReturnType<typeof useAnimation> }) {
  return (
    <div className="relative w-40 h-36 md:w-56 md:h-48">
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-[58%] rounded-b-md"
        style={{
          background: "linear-gradient(180deg, oklch(0.42 0.12 55), oklch(0.30 0.1 50))",
          border: "4px solid oklch(0.55 0.12 75)",
          borderTop: "none",
          imageRendering: "pixelated",
          boxShadow: "inset 0 -6px 0 oklch(0.25 0.08 50), inset 0 3px 0 oklch(0.5 0.1 60)",
        }}
      >
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-7 h-7 rounded-sm z-10"
          style={{
            background: "linear-gradient(135deg, oklch(0.78 0.15 80), oklch(0.6 0.14 75))",
            border: "3px solid oklch(0.55 0.12 75)",
            boxShadow: "0 0 12px oklch(0.78 0.15 80 / 0.5)",
          }}
        />
        <div className="absolute top-[30%] left-0 right-0 h-[4px]" style={{ background: "oklch(0.55 0.12 75)" }} />
        <div className="absolute top-[65%] left-0 right-0 h-[4px]" style={{ background: "oklch(0.55 0.12 75)" }} />
        {[
          { top: "15%", left: "8%" },
          { top: "15%", right: "8%" },
          { bottom: "15%", left: "8%" },
          { bottom: "15%", right: "8%" },
        ].map((pos, i) => (
          <div
            key={i}
            className="absolute w-3 h-3 rounded-full"
            style={{ ...pos, background: "oklch(0.7 0.13 80)", boxShadow: "inset 0 1px 0 oklch(0.85 0.1 80), 0 1px 0 oklch(0.3 0.08 50)" }}
          />
        ))}
      </div>
      <motion.div
        className="absolute bottom-[53%] left-1/2 -translate-x-1/2 w-full h-[52%] origin-bottom"
        animate={lidControls}
        style={{ transformStyle: "preserve-3d" }}
      >
        <div
          className="w-full h-full rounded-t-lg"
          style={{
            background: "linear-gradient(0deg, oklch(0.45 0.12 55), oklch(0.36 0.1 52))",
            border: "4px solid oklch(0.55 0.12 75)",
            borderBottom: "2px solid oklch(0.48 0.11 55)",
            imageRendering: "pixelated",
            boxShadow: "inset 0 5px 0 oklch(0.5 0.1 60), inset 0 -3px 0 oklch(0.35 0.09 50)",
          }}
        >
          <div className="absolute top-[45%] left-0 right-0 h-[4px]" style={{ background: "oklch(0.55 0.12 75)" }} />
          <div className="absolute w-3 h-3 rounded-full" style={{ top: "25%", left: "8%", background: "oklch(0.7 0.13 80)", boxShadow: "inset 0 1px 0 oklch(0.85 0.1 80)" }} />
          <div className="absolute w-3 h-3 rounded-full" style={{ top: "25%", right: "8%", background: "oklch(0.7 0.13 80)", boxShadow: "inset 0 1px 0 oklch(0.85 0.1 80)" }} />
        </div>
      </motion.div>
      <motion.div
        className="absolute bottom-[35%] left-1/2 -translate-x-1/2 w-24 h-12 rounded-full blur-lg"
        style={{ background: "oklch(0.78 0.15 80)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.4 }}
        transition={{ delay: 0.3 }}
      />
    </div>
  );
}
