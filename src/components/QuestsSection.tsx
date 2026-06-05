import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import archaeologistImg from "@/assets/archaeologist.png";
import { projects, type PortfolioProject } from "@/content/portfolio";

interface QuestsSectionProps {
  onBack: () => void;
}

export function QuestsSection({ onBack }: QuestsSectionProps) {
  const [revealedQuests, setRevealedQuests] = useState<string[]>([]);
  const [selectedQuest, setSelectedQuest] = useState<PortfolioProject | null>(null);

  const digQuest = (quest: PortfolioProject) => {
    if (!revealedQuests.includes(quest.id)) {
      setRevealedQuests((p) => [...p, quest.id]);
    }
    setSelectedQuest(quest);
  };

  return (
    <motion.div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-16"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
    >
      <motion.div
        className="flex items-center gap-4 mb-8"
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <img
          src={archaeologistImg}
          alt="Archaeologist"
          className="w-16 h-16 object-contain"
          style={{ imageRendering: "pixelated" }}
        />
        <div>
          <h2 className="pixel-text text-lg md:text-xl glow-gold" style={{ color: "oklch(0.78 0.15 80)" }}>
            🗺️ QUESTS
          </h2>
          <p className="pixel-body text-sm" style={{ color: "oklch(0.6 0.04 260)" }}>
            Dig to uncover completed adventures
          </p>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-2xl w-full mb-8">
        {projects.map((quest, i) => {
          const isRevealed = revealedQuests.includes(quest.id);
          return (
            <motion.button
              key={quest.id}
              onClick={() => digQuest(quest)}
              className="rpg-frame p-4 cursor-pointer relative overflow-hidden text-left"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.12 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <AnimatePresence>
                {!isRevealed && (
                  <motion.div
                    className="absolute inset-0 flex items-center justify-center z-10"
                    style={{ background: "linear-gradient(135deg, oklch(0.45 0.08 75), oklch(0.35 0.06 70))" }}
                    exit={{ opacity: 0, scale: 1.5, filter: "blur(10px)" }}
                    transition={{ duration: 0.5 }}
                  >
                    <div className="text-center">
                      <span className="text-3xl">🏺</span>
                      <p className="pixel-text text-xs mt-2" style={{ color: "oklch(0.25 0.04 75)" }}>
                        DIG HERE
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="relative z-0">
                <span
                  className="pixel-text text-xs block"
                  style={{ color: quest.featured ? "oklch(0.65 0.2 140)" : "oklch(0.6 0.18 155)" }}
                >
                  {quest.featured ? "★ FEATURED" : "QUEST"}
                </span>
                <span className="pixel-body text-base block mt-1" style={{ color: "oklch(0.92 0.02 80)" }}>
                  {quest.title.split("—")[0].trim()}
                </span>
                <span className="pixel-body text-sm block mt-1" style={{ color: "oklch(0.55 0.12 75)" }}>
                  {quest.tech.slice(0, 3).join(", ")}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence>
        {selectedQuest && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: "oklch(0 0 0 / 0.7)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedQuest(null)}
          >
            <motion.div
              className="rpg-frame p-6 max-w-md w-full"
              initial={{ scale: 0.7, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.7, y: 30 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="pixel-text text-sm mb-3" style={{ color: "oklch(0.78 0.15 80)" }}>
                {selectedQuest.title}
              </h3>
              <p className="pixel-body text-base mb-4" style={{ color: "oklch(0.85 0.03 80)" }}>
                {selectedQuest.description}
              </p>
              <div className="flex flex-wrap gap-2 mb-4">
                {selectedQuest.tech.map((t) => (
                  <span
                    key={t}
                    className="pixel-text text-xs px-2 py-1"
                    style={{ background: "oklch(0.2 0.03 260)", color: "oklch(0.78 0.15 80)", border: "1px solid oklch(0.3 0.03 260)" }}
                  >
                    {t}
                  </span>
                ))}
              </div>
              {selectedQuest.liveUrl && (
                <a
                  href={selectedQuest.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rpg-button inline-block mr-2"
                  style={{ textDecoration: "none" }}
                >
                  🌐 LIVE
                </a>
              )}
              <button className="rpg-button" onClick={() => setSelectedQuest(null)}>
                CLOSE
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
