import { useState } from "react";
import { motion } from "framer-motion";
import swordsmanImg from "@/assets/swordsman.png";

interface StatusSectionProps {
  onBack: () => void;
}

export function StatusSection({ onBack }: StatusSectionProps) {
  const [flipped, setFlipped] = useState(false);

  const frontData = {
    title: "CURRENT STATUS",
    items: [
      { label: "NAME", value: "Your Name" },
      { label: "CLASS", value: "Full-Stack Developer" },
      { label: "LEVEL", value: "25" },
      { label: "TITLE", value: "Code Knight" },
      { label: "LOCATION", value: "Your City" },
      { label: "HP", value: "999/999", bar: 100 },
      { label: "MP", value: "450/500", bar: 90 },
    ],
  };

  const backData = {
    title: "BACKGROUND",
    items: [
      { label: "ORIGIN", value: "Your School/University" },
      { label: "GUILD", value: "Computer Science" },
      { label: "TRAINING", value: "2019 - 2023" },
      { label: "RANK", value: "Bachelor's Degree" },
      { label: "PREV QUEST", value: "Internship at Company" },
      { label: "ALIGNMENT", value: "Chaotic Creative" },
    ],
  };

  const currentData = flipped ? backData : frontData;

  return (
    <motion.div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-16"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ duration: 0.5, type: "spring" }}
    >
      {/* Section header */}
      <motion.div
        className="flex items-center gap-4 mb-8"
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <img
          src={swordsmanImg}
          alt="Knight"
          className="w-16 h-16 object-contain"
          style={{ imageRendering: "pixelated" }}
        />
        <div>
          <h2
            className="pixel-text text-lg md:text-xl glow-gold"
            style={{ color: "oklch(0.78 0.15 80)" }}
          >
            ⚔️ STATUS
          </h2>
          <p className="pixel-body text-sm" style={{ color: "oklch(0.6 0.04 260)" }}>
            Character Information
          </p>
        </div>
      </motion.div>

      {/* Flippable Card */}
      <motion.div
        className="rpg-frame p-6 md:p-8 max-w-lg w-full cursor-pointer relative"
        onClick={() => setFlipped(!flipped)}
        whileHover={{ boxShadow: "0 0 30px oklch(0.78 0.15 80 / 0.3)" }}
        layout
      >
        <motion.div
          key={flipped ? "back" : "front"}
          initial={{ rotateY: 90, opacity: 0 }}
          animate={{ rotateY: 0, opacity: 1 }}
          exit={{ rotateY: -90, opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          <h3
            className="pixel-text text-sm mb-6 text-center"
            style={{ color: "oklch(0.55 0.2 25)" }}
          >
            {currentData.title}
          </h3>

          <div className="space-y-4">
            {currentData.items.map((item, i) => (
              <motion.div
                key={item.label}
                className="flex items-center justify-between"
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: i * 0.08 }}
              >
                <span
                  className="pixel-text text-xs"
                  style={{ color: "oklch(0.6 0.04 260)" }}
                >
                  {item.label}
                </span>
                <div className="flex items-center gap-3">
                  <span className="pixel-body text-lg" style={{ color: "oklch(0.92 0.02 80)" }}>
                    {item.value}
                  </span>
                  {"bar" in item && (item as { bar?: number }).bar != null && (
                    <div className="w-24 health-bar">
                      <motion.div
                        className="health-bar-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${(item as { bar?: number }).bar}%` }}
                        transition={{ delay: 0.5 + i * 0.1, duration: 1 }}
                      />
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Flip hint */}
        <motion.p
          className="pixel-body text-sm text-center mt-6"
          style={{ color: "oklch(0.5 0.03 260)" }}
          animate={{ opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          ↻ Click to flip card
        </motion.p>
      </motion.div>

      {/* Back button */}
      <motion.button
        className="rpg-button mt-8"
        onClick={onBack}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        ← BACK TO MENU
      </motion.button>
    </motion.div>
  );
}
