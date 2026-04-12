import { motion, useAnimation, AnimatePresence } from "framer-motion";
import { useRef, useState, useCallback } from "react";
import swordsmanImg from "@/assets/swordsman.png";
import { playSwordSlash, playHitImpact } from "@/lib/sfx";
import { TreasureChest } from "@/components/TreasureChest";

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
  const [currentWeapon, setCurrentWeapon] = useState("🗡️");
  const characterRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const characterControls = useAnimation();
  const swordControls = useAnimation();
  const [isAttacking, setIsAttacking] = useState(false);
  const [facingLeft, setFacingLeft] = useState(false);

  const idleSwordVariants = {
    idle: {
      rotate: [0, -5, 0, 5, 0],
      transition: { duration: 2.5, repeat: Infinity, ease: "easeInOut" as const },
    },
  };

  const handleOptionClick = useCallback(async (optionId: string) => {
    if (isAttacking) return;
    setIsAttacking(true);

    const option = menuOptions.find((o) => o.id === optionId);
    if (option) setCurrentWeapon(option.weapon);

    // Quick slash animation
    playSwordSlash();
    await swordControls.start({
      rotate: [0, -60, 60, 0],
      scale: [1, 1.4, 1.2, 1],
      transition: { duration: 0.3, ease: "easeOut" },
    });

    playHitImpact();
    await new Promise((r) => setTimeout(r, 200));

    setIsAttacking(false);
    onSelectOption(optionId);
  }, [isAttacking, swordControls, onSelectOption]);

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
          ═══ TREASURE VAULT ═══
        </h2>
        <h1 className="pixel-text text-lg md:text-2xl glow-gold" style={{ color: "oklch(0.78 0.15 80)" }}>
          CHOOSE YOUR LOOT
        </h1>
      </motion.div>

      {/* Treasure Chests Grid */}
      <div className="grid grid-cols-2 gap-8 md:gap-12 max-w-2xl w-full">
        {menuOptions.map((option, index) => (
          <TreasureChest
            key={option.id}
            label={option.label}
            icon={option.icon}
            description={option.description}
            color={option.color}
            onClick={() => handleOptionClick(option.id)}
            delay={0.3 + index * 0.15}
          />
        ))}
      </div>

      {/* Swordsman */}
      <motion.div
        ref={characterRef}
        className="mt-10 relative z-20"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, type: "spring", damping: 12 }}
      >
        <motion.div animate={characterControls} style={{ willChange: "transform" }}>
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
        className="pixel-body text-base mt-6"
        style={{ color: "oklch(0.5 0.03 260)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.7, 0.3, 0.7] }}
        transition={{ delay: 1.5, duration: 2, repeat: Infinity }}
      >
        ▶ Hover to open a chest — click to enter! ◀
      </motion.p>
    </div>
  );
}
