import { motion } from "framer-motion";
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
  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative px-4 py-16">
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
        className="mb-10 float-animation"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3, type: "spring", damping: 12 }}
      >
        <img
          src={swordsmanImg}
          alt="Knight character"
          className="w-24 h-24 md:w-32 md:h-32 object-contain"
          style={{ imageRendering: "pixelated" }}
        />
      </motion.div>

      {/* Menu Options Grid */}
      <div className="grid grid-cols-2 gap-4 md:gap-6 max-w-xl w-full">
        {menuOptions.map((option, index) => (
          <motion.button
            key={option.id}
            onClick={() => onSelectOption(option.id)}
            className="rpg-frame p-4 md:p-6 cursor-pointer group relative overflow-hidden"
            initial={{ opacity: 0, y: 40, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              delay: 0.5 + index * 0.15,
              type: "spring",
              damping: 15,
            }}
            whileHover={{ scale: 1.08, y: -5 }}
            whileTap={{ scale: 0.95 }}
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
            <div
              className="absolute top-1 left-1 w-2 h-2"
              style={{ borderTop: `1px solid ${option.color}`, borderLeft: `1px solid ${option.color}` }}
            />
            <div
              className="absolute top-1 right-1 w-2 h-2"
              style={{ borderTop: `1px solid ${option.color}`, borderRight: `1px solid ${option.color}` }}
            />
            <div
              className="absolute bottom-1 left-1 w-2 h-2"
              style={{ borderBottom: `1px solid ${option.color}`, borderLeft: `1px solid ${option.color}` }}
            />
            <div
              className="absolute bottom-1 right-1 w-2 h-2"
              style={{ borderBottom: `1px solid ${option.color}`, borderRight: `1px solid ${option.color}` }}
            />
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
