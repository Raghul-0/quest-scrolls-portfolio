import { createFileRoute } from "@tanstack/react-router";
import { useState, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import { IntroAnimation } from "@/components/IntroAnimation";
import { GameHub } from "@/components/GameHub";
import { StatusSection } from "@/components/StatusSection";
import { SkillsSection } from "@/components/SkillsSection";
import { QuestsSection } from "@/components/QuestsSection";
import { JoinPartySection } from "@/components/JoinPartySection";
import { ParallaxBackground } from "@/components/ParallaxBackground";

export const Route = createFileRoute("/")({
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

  const handleIntroComplete = useCallback(() => {
    setIntroComplete(true);
  }, []);

  const handleSelectOption = (option: string) => {
    setActiveSection(option);
  };

  const handleBack = () => {
    setActiveSection(null);
  };

  return (
    <div className="relative min-h-screen">
      <ParallaxBackground />

      {/* Intro */}
      {!introComplete && <IntroAnimation onComplete={handleIntroComplete} />}

      {/* Main content */}
      {introComplete && (
        <div className="relative z-10">
          <AnimatePresence mode="wait">
            {!activeSection && (
              <GameHub
                key="hub"
                onSelectOption={handleSelectOption}
                activeSection={activeSection}
              />
            )}
            {activeSection === "status" && (
              <StatusSection key="status" onBack={handleBack} />
            )}
            {activeSection === "skills" && (
              <SkillsSection key="skills" onBack={handleBack} />
            )}
            {activeSection === "quests" && (
              <QuestsSection key="quests" onBack={handleBack} />
            )}
            {activeSection === "party" && (
              <JoinPartySection key="party" onBack={handleBack} />
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
