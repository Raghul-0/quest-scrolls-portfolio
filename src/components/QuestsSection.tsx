import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import archaeologistImg from "@/assets/archaeologist.png";
import { fetchProjects, fetchProjectImages } from "@/lib/supabase-queries";
import { ProjectDetailPopup } from "@/components/ProjectDetailPopup";
import type { Project, ProjectImage } from "@/lib/supabase-queries";

interface QuestsSectionProps {
  onBack: () => void;
}

// Fallback quests if database is empty
const fallbackQuests: Project[] = [
  { id: "1", title: "BroSpace — Social Networking Platform", description: "Developed a live social networking platform enabling users to interact, share content, and connect with others.", tech_stack: ["React.js", "Node.js"], live_url: "https://brospace.live", github_url: null, display_order: 0, featured: true, created_at: "", updated_at: "" },
  { id: "2", title: "SkillLink — Job Matching Portal", description: "Built a job portal connecting workers and employers based on skills and location.", tech_stack: ["React.js", "Node.js"], live_url: null, github_url: null, display_order: 1, featured: false, created_at: "", updated_at: "" },
  { id: "3", title: "Peplos — Custom Clothing Design", description: "Developing an interactive web app allowing users to design and customize clothing with real-time visual feedback.", tech_stack: ["React.js", "Node.js"], live_url: null, github_url: null, display_order: 2, featured: false, created_at: "", updated_at: "" },
  { id: "4", title: "WiseWork — AI PPT Generator", description: "Created a web application that automatically generates presentations using AI.", tech_stack: ["HTML", "CSS", "JavaScript", "PHP"], live_url: null, github_url: null, display_order: 3, featured: false, created_at: "", updated_at: "" },
  { id: "5", title: "EmoTune — AI Music Generation", description: "Developed a platform that generates songs using AI based on emotion, genre, and language.", tech_stack: ["HTML", "CSS", "JavaScript", "Python", "Suno API"], live_url: null, github_url: null, display_order: 4, featured: false, created_at: "", updated_at: "" },
  { id: "6", title: "ECG — Voice Emotion Detection", description: "Built a machine learning model to detect human emotions from voice inputs.", tech_stack: ["Python", "Machine Learning"], live_url: null, github_url: null, display_order: 5, featured: false, created_at: "", updated_at: "" },
];

export function QuestsSection({ onBack }: QuestsSectionProps) {
  const [quests, setQuests] = useState<Project[]>([]);
  const [revealedQuests, setRevealedQuests] = useState<string[]>([]);
  const [selectedQuest, setSelectedQuest] = useState<Project | null>(null);
  const [selectedImages, setSelectedImages] = useState<ProjectImage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProjects()
      .then((data) => setQuests(data.length > 0 ? data : fallbackQuests))
      .catch(() => setQuests(fallbackQuests))
      .finally(() => setLoading(false));
  }, []);

  const digQuest = async (quest: Project) => {
    if (!revealedQuests.includes(quest.id)) {
      setRevealedQuests([...revealedQuests, quest.id]);
    }
    // Fetch images for this project
    try {
      const images = await fetchProjectImages(quest.id);
      setSelectedImages(images);
    } catch {
      setSelectedImages([]);
    }
    setSelectedQuest(quest);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.p
          className="pixel-text text-sm"
          style={{ color: "oklch(0.78 0.15 80)" }}
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          Loading quests...
        </motion.p>
      </div>
    );
  }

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
        {quests.map((quest, i) => {
          const isRevealed = revealedQuests.includes(quest.id);
          return (
            <motion.button
              key={quest.id}
              onClick={() => digQuest(quest)}
              className="rpg-frame p-4 cursor-pointer relative overflow-hidden"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.15 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <AnimatePresence>
                {!isRevealed && (
                  <motion.div
                    className="absolute inset-0 flex items-center justify-center z-10"
                    style={{
                      background: "linear-gradient(135deg, oklch(0.45 0.08 75), oklch(0.35 0.06 70))",
                    }}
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
                  style={{
                    color: quest.featured ? "oklch(0.65 0.2 140)" : "oklch(0.6 0.18 155)",
                  }}
                >
                  {quest.featured ? "★ FEATURED" : "QUEST"}
                </span>
                <span className="pixel-body text-base block mt-1" style={{ color: "oklch(0.92 0.02 80)" }}>
                  {quest.title.split("—")[0].trim()}
                </span>
                <span className="pixel-body text-sm block mt-1" style={{ color: "oklch(0.55 0.12 75)" }}>
                  {quest.tech_stack.slice(0, 3).join(", ")}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Project detail popup */}
      <AnimatePresence>
        {selectedQuest && (
          <ProjectDetailPopup
            project={selectedQuest}
            images={selectedImages}
            onClose={() => {
              setSelectedQuest(null);
              setSelectedImages([]);
            }}
          />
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
