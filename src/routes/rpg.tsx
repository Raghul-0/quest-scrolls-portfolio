import { createFileRoute } from "@tanstack/react-router";
import { useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { playParallaxTransition, playSelectChime } from "@/lib/sfx";
import { IntroAnimation } from "@/components/IntroAnimation";
import { GameHub } from "@/components/GameHub";
import { StatusSection } from "@/components/StatusSection";
import { SkillsSection } from "@/components/SkillsSection";
import { QuestsSection } from "@/components/QuestsSection";
import { JoinPartySection } from "@/components/JoinPartySection";
import { ParallaxBackground } from "@/components/ParallaxBackground";

export const Route = createFileRoute("/rpg")({
  head: () => ({
    meta: [
      { title: "RPG Portfolio — Choose Your Path" },
      { name: "description", content: "An epic gaming-themed developer portfolio. Explore my skills, projects, and quest log." },
      { property: "og:title", content: "RPG Portfolio — Choose Your Path" },
      { property: "og:description", content: "An epic gaming-themed developer portfolio." },
    ],
  }),
  component: Index,
});

function Index() {
  const [introComplete, setIntroComplete] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [transitioning, setTransitioning] = useState(false);
  const [pendingSection, setPendingSection] = useState<string | null>(null);
  const [chestOpened, setChestOpened] = useState(false);
  const handleIntroComplete = useCallback(() => {
    setIntroComplete(true);
  }, []);

  const handleSelectOption = (option: string) => {
    // Start parallax transition with sound
    playParallaxTransition();
    playSelectChime();
    setTransitioning(true);
    setPendingSection(option);

    // After transition animation completes, show the section
    setTimeout(() => {
      setActiveSection(option);
      setTransitioning(false);
      setPendingSection(null);
    }, 900);
  };

  const handleBack = () => {
    setTransitioning(true);
    setPendingSection(null);

    setTimeout(() => {
      setActiveSection(null);
      setTransitioning(false);
    }, 700);
  };

  // Get section theme color for transition
  const getSectionColor = (id: string | null) => {
    switch (id) {
      case "status": return "oklch(0.55 0.2 25)";
      case "skills": return "oklch(0.55 0.2 290)";
      case "quests": return "oklch(0.6 0.18 155)";
      case "party": return "oklch(0.78 0.15 80)";
      default: return "oklch(0.08 0.02 260)";
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <ParallaxBackground />

      {/* Parallax transition overlay */}
      <AnimatePresence>
        {transitioning && (
          <motion.div
            className="fixed inset-0 z-50 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Multiple parallax layers zooming in at different speeds */}
            <motion.div
              className="absolute inset-0"
              style={{ background: `radial-gradient(circle at center, transparent 0%, ${getSectionColor(pendingSection)} 80%)` }}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: [0.5, 3], opacity: [0, 0.6, 0.8, 0] }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.div
              className="absolute inset-0"
              style={{ background: "radial-gradient(circle at center, oklch(0.08 0.02 260) 0%, transparent 60%)" }}
              initial={{ scale: 5, opacity: 0 }}
              animate={{ scale: [5, 1], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />

            {/* Speed lines */}
            {Array.from({ length: 12 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute top-1/2 left-1/2"
                style={{
                  width: 2,
                  height: "40vh",
                  background: `linear-gradient(to bottom, transparent, ${getSectionColor(pendingSection)}, transparent)`,
                  transformOrigin: "top center",
                  rotate: `${i * 30}deg`,
                }}
                initial={{ scaleY: 0, opacity: 0 }}
                animate={{ scaleY: [0, 1, 0], opacity: [0, 0.5, 0] }}
                transition={{ duration: 0.6, delay: 0.1 + i * 0.02 }}
              />
            ))}

            {/* Central flash */}
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <motion.div
                className="w-4 h-4 rounded-full"
                style={{ background: "white", boxShadow: `0 0 60px 30px ${getSectionColor(pendingSection)}, 0 0 120px 60px white` }}
                initial={{ scale: 0 }}
                animate={{ scale: [0, 1, 8], opacity: [1, 1, 0] }}
                transition={{ duration: 0.6, delay: 0.2 }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Intro */}
      {!introComplete && <IntroAnimation onComplete={handleIntroComplete} />}

      {/* Main content */}
      {introComplete && (
        <div className="relative z-10">
          <AnimatePresence mode="wait">
            {!activeSection && !transitioning && (
              <motion.div
                key="hub"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                transition={{ duration: 0.4 }}
              >
                <GameHub
                  onSelectOption={handleSelectOption}
                  activeSection={activeSection}
                  chestOpened={chestOpened}
                  onChestOpen={() => setChestOpened(true)}
                />
              </motion.div>
            )}
            {activeSection === "status" && !transitioning && (
              <motion.div
                key="status"
                initial={{ opacity: 0, scale: 0.8, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5, type: "spring", damping: 20 }}
              >
                <StatusSection onBack={handleBack} />
              </motion.div>
            )}
            {activeSection === "skills" && !transitioning && (
              <motion.div
                key="skills"
                initial={{ opacity: 0, scale: 0.8, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5, type: "spring", damping: 20 }}
              >
                <SkillsSection onBack={handleBack} />
              </motion.div>
            )}
            {activeSection === "quests" && !transitioning && (
              <motion.div
                key="quests"
                initial={{ opacity: 0, scale: 0.8, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5, type: "spring", damping: 20 }}
              >
                <QuestsSection onBack={handleBack} />
              </motion.div>
            )}
            {activeSection === "party" && !transitioning && (
              <motion.div
                key="party"
                initial={{ opacity: 0, scale: 0.8, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5, type: "spring", damping: 20 }}
              >
                <JoinPartySection onBack={handleBack} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
