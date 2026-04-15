import { motion, useAnimation, AnimatePresence } from "framer-motion";
import { useRef, useState, useCallback } from "react";
import swordsmanImg from "@/assets/swordsman.png";
import chestClosedImg from "@/assets/treasure-chest.png";
import chestOpenImg from "@/assets/treasure-chest-open.png";
import { playSwordSlash, playHitImpact, playChestOpen, playDashSteps } from "@/lib/sfx";

interface GameHubProps {
  onSelectOption: (option: string) => void;
  activeSection: string | null;
  chestOpened: boolean;
  onChestOpen: () => void;
}

const menuOptions = [
  { id: "status", label: "STATUS", icon: "⚔️", description: "Character details", color: "oklch(0.55 0.2 25)", weapon: "🗡️" },
  { id: "skills", label: "SKILLS", icon: "🌀", description: "Ninja skill scrolls", color: "oklch(0.55 0.2 290)", weapon: "🏹" },
  { id: "quests", label: "QUESTS", icon: "🗺️", description: "Completed adventures", color: "oklch(0.6 0.18 155)", weapon: "🔨" },
  { id: "party", label: "JOIN PARTY", icon: "🤝", description: "Contact & connect", color: "oklch(0.78 0.15 80)", weapon: "🗡️🗡️" },
];

export function GameHub({ onSelectOption, chestOpened, onChestOpen }: GameHubProps) {
  const [visibleOptions, setVisibleOptions] = useState<number[]>(
    chestOpened ? menuOptions.map((_, i) => i) : []
  );
  const [currentWeapon, setCurrentWeapon] = useState("🗡️");
  const [isAttacking, setIsAttacking] = useState(false);
  const [attackTarget, setAttackTarget] = useState<string | null>(null);
  const swordControls = useAnimation();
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
    onChestOpen();
    playChestOpen();

    for (let i = 0; i < menuOptions.length; i++) {
      await new Promise((r) => setTimeout(r, 300));
      setVisibleOptions((prev) => [...prev, i]);
    }
  }, [chestOpened, onChestOpen]);

  const handleOptionClick = useCallback(async (optionId: string) => {
    if (isAttacking) return;
    setIsAttacking(true);
    setAttackTarget(optionId);

    const option = menuOptions.find((o) => o.id === optionId);
    if (option) setCurrentWeapon(option.weapon);

    const targetEl = optionRefs.current.get(optionId);
    const swordsmanEl = swordsmanRef.current;

    if (targetEl && swordsmanEl) {
      const targetRect = targetEl.getBoundingClientRect();
      const swordsmanRect = swordsmanEl.getBoundingClientRect();
      const targetCenterX = targetRect.left + targetRect.width / 2;
      const swordsmanCenterX = swordsmanRect.left + swordsmanRect.width / 2;
      const deltaX = targetCenterX - swordsmanCenterX;

      setFacingLeft(deltaX < 0);

      playDashSteps();
      await swordsmanControls.start({
        x: deltaX,
        y: -(swordsmanRect.top - targetRect.bottom + 20),
        transition: { duration: 0.3, ease: "easeIn" },
      });
    }

    playSwordSlash();
    await swordControls.start({
      rotate: [0, -70, 80, 0],
      scale: [1, 1.5, 1.3, 1],
      transition: { duration: 0.35, ease: "easeOut" },
    });

    playHitImpact();
    await new Promise((r) => setTimeout(r, 250));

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
        className="text-center mb-8"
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

      {/* Options (shown ABOVE the chest) */}
      <div className="flex flex-wrap justify-center gap-5 md:gap-7 max-w-3xl w-full mb-10">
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
                whileHover={{ scale: 1.08, y: -4 }}
                whileTap={{ scale: 0.92 }}
              >
                {/* Glow */}
                <motion.div
                  className="absolute inset-0 rounded-2xl blur-xl"
                  style={{ background: option.color }}
                  animate={{ opacity: isTarget ? 0.8 : 0.15 }}
                  transition={{ duration: 0.2 }}
                />
                {/* Card */}
                <div
                  className="relative w-28 h-32 md:w-36 md:h-40 rounded-xl flex flex-col items-center justify-center gap-2 border-2 backdrop-blur-sm"
                  style={{
                    background: "oklch(0.12 0.02 260 / 0.9)",
                    borderColor: option.color,
                    boxShadow: `0 0 20px ${option.color}30, inset 0 1px 0 oklch(0.25 0.02 260), 0 8px 32px oklch(0 0 0 / 0.4)`,
                  }}
                >
                  <span className="text-3xl md:text-4xl drop-shadow-lg">{option.icon}</span>
                  <span className="pixel-text text-xs md:text-sm" style={{ color: option.color }}>
                    {option.label}
                  </span>
                  <span className="pixel-body text-xs" style={{ color: "oklch(0.55 0.03 260)" }}>
                    {option.description}
                  </span>
                </div>
                {/* Hit flash */}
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

      {/* Swordsman */}
      <motion.div
        ref={swordsmanRef}
        className="relative z-20 mb-4"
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

      {/* Chest at bottom — real image */}
      <motion.button
        className="relative cursor-pointer focus:outline-none"
        onClick={handleChestClick}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: chestOpened ? 0.75 : 1 }}
        transition={{ duration: 0.6, type: "spring", damping: 12 }}
        whileHover={!chestOpened ? { scale: 1.05 } : {}}
        whileTap={!chestOpened ? { scale: 0.95 } : {}}
        disabled={chestOpened}
      >
        {/* Gold glow */}
        <motion.div
          className="absolute inset-0 rounded-full blur-2xl -z-10"
          style={{ background: "oklch(0.78 0.15 80)" }}
          animate={{ opacity: chestOpened ? 0.1 : [0.15, 0.35, 0.15], scale: chestOpened ? 1 : [1, 1.15, 1] }}
          transition={chestOpened ? {} : { duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.img
          src={chestOpened ? chestOpenImg : chestClosedImg}
          alt="Treasure chest"
          className="w-32 h-32 md:w-44 md:h-44 object-contain drop-shadow-2xl"
          style={{ imageRendering: "pixelated" }}
          width={512}
          height={512}
        />
      </motion.button>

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
