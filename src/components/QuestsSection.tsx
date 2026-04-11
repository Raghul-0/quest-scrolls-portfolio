import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import archaeologistImg from "@/assets/archaeologist.png";

interface QuestsSectionProps {
  onBack: () => void;
}

const quests = [
  {
    id: 1,
    title: "The E-Commerce Dungeon",
    status: "COMPLETED",
    description: "Built a full-stack e-commerce platform with payment integration, user authentication, and real-time inventory management.",
    tech: ["React", "Node.js", "MongoDB", "Stripe"],
    difficulty: "★★★★☆",
    liveUrl: null,
  },
  {
    id: 2,
    title: "The Social Realm",
    status: "COMPLETED",
    description: "Developed a social media dashboard with real-time analytics, post scheduling, and engagement tracking.",
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Chart.js"],
    difficulty: "★★★☆☆",
    liveUrl: null,
  },
  {
    id: 3,
    title: "The Mobile Quest",
    status: "COMPLETED",
    description: "Created a cross-platform mobile app for task management with offline sync and push notifications.",
    tech: ["React Native", "Firebase", "Redux"],
    difficulty: "★★★★☆",
    liveUrl: null,
  },
  {
    id: 4,
    title: "The AI Artifact",
    status: "IN PROGRESS",
    description: "Building an AI-powered content generation tool with natural language processing and image generation.",
    tech: ["Python", "OpenAI", "FastAPI", "React"],
    difficulty: "★★★★★",
    liveUrl: null,
  },
];

export function QuestsSection({ onBack }: QuestsSectionProps) {
  const [revealedQuests, setRevealedQuests] = useState<number[]>([]);
  const [selectedQuest, setSelectedQuest] = useState<typeof quests[0] | null>(null);

  const digQuest = (id: number) => {
    if (!revealedQuests.includes(id)) {
      setRevealedQuests([...revealedQuests, id]);
    }
    setSelectedQuest(quests.find((q) => q.id === id) || null);
  };

  return (
    <motion.div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-16"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
    >
      {/* Header */}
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

      {/* Sand grid - buried quests */}
      <div className="grid grid-cols-2 gap-4 max-w-xl w-full mb-8">
        {quests.map((quest, i) => {
          const isRevealed = revealedQuests.includes(quest.id);
          return (
            <motion.button
              key={quest.id}
              onClick={() => digQuest(quest.id)}
              className="rpg-frame p-4 cursor-pointer relative overflow-hidden"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.15 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {/* Sand overlay */}
              <AnimatePresence>
                {!isRevealed && (
                  <motion.div
                    className="absolute inset-0 flex items-center justify-center z-10"
                    style={{
                      background: "linear-gradient(135deg, oklch(0.45 0.08 75), oklch(0.35 0.06 70))",
                    }}
                    exit={{
                      opacity: 0,
                      scale: 1.5,
                      filter: "blur(10px)",
                    }}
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

              {/* Quest content underneath */}
              <div className="relative z-0">
                <span
                  className="pixel-text text-xs block"
                  style={{
                    color: quest.status === "COMPLETED" ? "oklch(0.6 0.18 155)" : "oklch(0.78 0.15 80)",
                  }}
                >
                  {quest.status}
                </span>
                <span className="pixel-body text-lg block mt-1" style={{ color: "oklch(0.92 0.02 80)" }}>
                  {quest.title}
                </span>
                <span className="pixel-body text-sm block mt-1" style={{ color: "oklch(0.55 0.12 75)" }}>
                  {quest.difficulty}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Selected quest details */}
      <AnimatePresence>
        {selectedQuest && (
          <motion.div
            className="rpg-frame p-6 max-w-lg w-full"
            initial={{ opacity: 0, y: 50, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.8 }}
            transition={{ type: "spring", damping: 15 }}
          >
            <div className="flex justify-between items-start mb-4">
              <h3
                className="pixel-text text-sm"
                style={{ color: "oklch(0.78 0.15 80)" }}
              >
                {selectedQuest.title}
              </h3>
              <span
                className="pixel-text text-xs px-2 py-1 rounded"
                style={{
                  background: selectedQuest.status === "COMPLETED" ? "oklch(0.6 0.18 155 / 0.2)" : "oklch(0.78 0.15 80 / 0.2)",
                  color: selectedQuest.status === "COMPLETED" ? "oklch(0.6 0.18 155)" : "oklch(0.78 0.15 80)",
                }}
              >
                {selectedQuest.status}
              </span>
            </div>
            <p className="pixel-body text-lg mb-4" style={{ color: "oklch(0.8 0.03 80)" }}>
              {selectedQuest.description}
            </p>
            <div className="flex flex-wrap gap-2 mb-3">
              {selectedQuest.tech.map((t) => (
                <span
                  key={t}
                  className="pixel-text text-xs px-2 py-1"
                  style={{
                    background: "oklch(0.55 0.2 290 / 0.15)",
                    color: "oklch(0.7 0.18 290)",
                    border: "1px solid oklch(0.55 0.2 290 / 0.3)",
                  }}
                >
                  {t}
                </span>
              ))}
            </div>
            <p className="pixel-body text-sm" style={{ color: "oklch(0.55 0.12 75)" }}>
              Difficulty: {selectedQuest.difficulty}
            </p>
            {selectedQuest.liveUrl && (
              <a
                href={selectedQuest.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rpg-button inline-block mt-3"
              >
                VIEW LIVE →
              </a>
            )}
            <button
              className="rpg-button mt-3 ml-2"
              onClick={() => setSelectedQuest(null)}
            >
              CLOSE
            </button>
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
