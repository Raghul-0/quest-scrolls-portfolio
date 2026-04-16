import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import swordsmanImg from "@/assets/swordsman.png";
import { fetchSiteSetting } from "@/lib/supabase-queries";

interface StatusSectionProps {
  onBack: () => void;
}

export function StatusSection({ onBack }: StatusSectionProps) {
  const [flipped, setFlipped] = useState(false);
  const [profilePicUrl, setProfilePicUrl] = useState<string | null>(null);

  useEffect(() => {
    fetchSiteSetting("profile_pic_url")
      .then(setProfilePicUrl)
      .catch(() => {});
  }, []);

  const frontData = {
    title: "CURRENT STATUS",
    items: [
      { label: "NAME", value: "Raghul Arumugam" },
      { label: "CLASS", value: "AI & Data Science" },
      { label: "LEVEL", value: "B.Tech Student" },
      { label: "TITLE", value: "Aspiring Developer" },
      { label: "LOCATION", value: "Chennai, Tamil Nadu" },
      { label: "HP", value: "999/999", bar: 100 },
      { label: "MP", value: "450/500", bar: 90 },
    ],
  };

  const backData = {
    title: "BACKGROUND",
    items: [
      { label: "ORIGIN", value: "Sri Sairam Institute of Technology" },
      { label: "GUILD", value: "AI & Data Science" },
      { label: "TRAINING", value: "2023 - 2027" },
      { label: "RANK", value: "CGPA: 7.96 / 10.0" },
      { label: "HSC", value: "91.5% — Vellore Govt. Model School" },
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
      {/* Section header with profile pic */}
      <motion.div
        className="flex items-center gap-4 mb-8"
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        {/* Profile picture - gaming style frame */}
        <div className="relative">
          <div
            className="w-20 h-20 md:w-24 md:h-24 rounded-sm overflow-hidden"
            style={{
              border: "3px solid oklch(0.78 0.15 80)",
              boxShadow: "0 0 15px oklch(0.78 0.15 80 / 0.4), inset 0 0 10px oklch(0 0 0 / 0.5)",
            }}
          >
            {profilePicUrl ? (
              <img
                src={profilePicUrl}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="w-full h-full flex flex-col items-center justify-center gap-1"
                style={{ background: "linear-gradient(135deg, oklch(0.22 0.03 260), oklch(0.15 0.02 260))" }}
              >
                {/* Placeholder avatar silhouette */}
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="20" cy="14" r="8" fill="oklch(0.4 0.03 260)" />
                  <ellipse cx="20" cy="34" rx="14" ry="10" fill="oklch(0.4 0.03 260)" />
                </svg>
                <span className="pixel-text" style={{ fontSize: "5px", color: "oklch(0.5 0.03 260)" }}>
                  ADD PHOTO
                </span>
              </div>
            )}
          </div>
          {/* Level badge */}
          <div
            className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-sm"
            style={{
              background: "linear-gradient(135deg, oklch(0.55 0.2 25), oklch(0.45 0.18 20))",
              border: "2px solid oklch(0.78 0.15 80)",
              boxShadow: "0 0 8px oklch(0.55 0.2 25 / 0.5)",
            }}
          >
            <span className="pixel-text text-xs" style={{ color: "oklch(0.95 0.01 80)", fontSize: "7px" }}>
              LV.99
            </span>
          </div>
          {/* Corner decorations */}
          <div className="absolute -top-1 -left-1 w-3 h-3" style={{ borderTop: "2px solid oklch(0.78 0.15 80)", borderLeft: "2px solid oklch(0.78 0.15 80)" }} />
          <div className="absolute -top-1 -right-1 w-3 h-3" style={{ borderTop: "2px solid oklch(0.78 0.15 80)", borderRight: "2px solid oklch(0.78 0.15 80)" }} />
        </div>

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
                <span className="pixel-text text-xs" style={{ color: "oklch(0.6 0.04 260)" }}>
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

        <motion.p
          className="pixel-body text-sm text-center mt-6"
          style={{ color: "oklch(0.5 0.03 260)" }}
          animate={{ opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          ↻ Click to flip card
        </motion.p>
      </motion.div>

      {/* Resume download */}
      <motion.a
        href="/RAGHUL_ARUMUGAM.pdf"
        download
        className="rpg-button mt-6 inline-block text-center"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        style={{ textDecoration: "none" }}
      >
        📜 DOWNLOAD RESUME
      </motion.a>

      <motion.button
        className="rpg-button mt-4"
        onClick={onBack}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        ← BACK TO MENU
      </motion.button>
    </motion.div>
  );
}
