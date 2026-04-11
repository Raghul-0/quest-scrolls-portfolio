import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ninjaImg from "@/assets/ninja.png";
import scrollImg from "@/assets/scroll.png";

interface SkillsSectionProps {
  onBack: () => void;
}

const technicalSkills = [
  { name: "React / Next.js", level: 85 },
  { name: "TypeScript", level: 80 },
  { name: "Node.js", level: 75 },
  { name: "Python", level: 70 },
  { name: "CSS / Tailwind", level: 90 },
  { name: "Git / DevOps", level: 65 },
  { name: "Database / SQL", level: 70 },
];

const softSkills = [
  { name: "Problem Solving", level: 90 },
  { name: "Communication", level: 80 },
  { name: "Team Work", level: 85 },
  { name: "Leadership", level: 70 },
  { name: "Creativity", level: 88 },
  { name: "Time Management", level: 75 },
];

type SkillForChart = { name: string; level: number };

function SpiderChart({ skills, color }: { skills: SkillForChart[]; color: string }) {
  const cx = 150, cy = 150, r = 110;
  const n = skills.length;
  const levels = [33, 66, 100]; // beginner, intermediate, master

  const getPoint = (index: number, value: number) => {
    const angle = (Math.PI * 2 * index) / n - Math.PI / 2;
    const dist = (value / 100) * r;
    return { x: cx + dist * Math.cos(angle), y: cy + dist * Math.sin(angle) };
  };

  const gridPolygons = levels.map((level) =>
    skills.map((_, i) => getPoint(i, level)).map((p) => `${p.x},${p.y}`).join(" ")
  );

  const dataPoints = skills.map((s, i) => getPoint(i, s.level));
  const dataPolygon = dataPoints.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <svg viewBox="0 0 300 300" className="w-64 h-64 md:w-80 md:h-80">
      {/* Grid levels */}
      {gridPolygons.map((points, i) => (
        <polygon
          key={i}
          points={points}
          fill="none"
          stroke="oklch(0.35 0.04 80)"
          strokeWidth="1"
          opacity={0.5}
        />
      ))}

      {/* Axes */}
      {skills.map((_, i) => {
        const p = getPoint(i, 100);
        return <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="oklch(0.35 0.04 80)" strokeWidth="0.5" />;
      })}

      {/* Data polygon */}
      <motion.polygon
        points={dataPolygon}
        fill={color.replace(")", " / 0.2)")}
        stroke={color}
        strokeWidth="2"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, type: "spring" }}
        style={{ transformOrigin: "center" }}
      />

      {/* Data points */}
      {dataPoints.map((p, i) => (
        <motion.circle
          key={i}
          cx={p.x}
          cy={p.y}
          r="4"
          fill={color}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 + i * 0.1 }}
        />
      ))}

      {/* Labels */}
      {skills.map((s, i) => {
        const p = getPoint(i, 125);
        return (
          <text
            key={i}
            x={p.x}
            y={p.y}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="oklch(0.78 0.15 80)"
            fontSize="8"
            fontFamily="'Press Start 2P', monospace"
          >
            {s.name.length > 10 ? s.name.slice(0, 10) + ".." : s.name}
          </text>
        );
      })}

      {/* Level labels */}
      <text x={cx + 5} y={cy - r * 0.33 + 3} fill="oklch(0.5 0.03 260)" fontSize="7" fontFamily="'VT323', monospace">Beginner</text>
      <text x={cx + 5} y={cy - r * 0.66 + 3} fill="oklch(0.5 0.03 260)" fontSize="7" fontFamily="'VT323', monospace">Intermediate</text>
      <text x={cx + 5} y={cy - r + 3} fill="oklch(0.5 0.03 260)" fontSize="7" fontFamily="'VT323', monospace">Master</text>
    </svg>
  );
}

export function SkillsSection({ onBack }: SkillsSectionProps) {
  const [activeScroll, setActiveScroll] = useState<"technical" | "soft" | null>(null);
  const [selectedSkill, setSelectedSkill] = useState<SkillForChart[] | null>(null);
  const [chartColor, setChartColor] = useState("oklch(0.55 0.2 290)");

  const handleScrollClick = (type: "technical" | "soft") => {
    setActiveScroll(type);
    setSelectedSkill(null);
  };

  const showChart = (skills: SkillForChart[], color: string) => {
    setSelectedSkill(skills);
    setChartColor(color);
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
          src={ninjaImg}
          alt="Ninja"
          className="w-16 h-16 object-contain"
          style={{ imageRendering: "pixelated" }}
        />
        <div>
          <h2 className="pixel-text text-lg md:text-xl glow-gold" style={{ color: "oklch(0.78 0.15 80)" }}>
            🌀 SKILLS
          </h2>
          <p className="pixel-body text-sm" style={{ color: "oklch(0.6 0.04 260)" }}>
            Ninja Skill Scrolls
          </p>
        </div>
      </motion.div>

      {/* Two scrolls */}
      {!activeScroll && (
        <div className="flex gap-8 md:gap-12 mb-8">
          {[
            { type: "technical" as const, label: "TECHNICAL", sub: "Passive Skills" },
            { type: "soft" as const, label: "SOFT SKILLS", sub: "Active Skills" },
          ].map((scroll, i) => (
            <motion.button
              key={scroll.type}
              onClick={() => handleScrollClick(scroll.type)}
              className="flex flex-col items-center cursor-pointer group"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.2, type: "spring" }}
              whileHover={{ scale: 1.1, y: -10 }}
              whileTap={{ scale: 0.9 }}
            >
              <div className="float-animation">
                <img
                  src={scrollImg}
                  alt="Scroll"
                  className="w-24 h-24 md:w-32 md:h-32 object-contain"
                  style={{ imageRendering: "pixelated" }}
                />
              </div>
              <span className="pixel-text text-xs mt-3" style={{ color: "oklch(0.78 0.15 80)" }}>
                {scroll.label}
              </span>
              <span className="pixel-body text-sm" style={{ color: "oklch(0.5 0.03 260)" }}>
                {scroll.sub}
              </span>
            </motion.button>
          ))}
        </div>
      )}

      {/* Skill list */}
      <AnimatePresence mode="wait">
        {activeScroll && !selectedSkill && (
          <motion.div
            key="skilllist"
            className="rpg-frame p-6 max-w-md w-full"
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            exit={{ opacity: 0, scaleY: 0 }}
            style={{ transformOrigin: "top" }}
          >
            <h3
              className="pixel-text text-sm mb-4 text-center"
              style={{ color: activeScroll === "technical" ? "oklch(0.55 0.2 290)" : "oklch(0.6 0.18 155)" }}
            >
              {activeScroll === "technical" ? "⚡ TECHNICAL SKILLS" : "✨ SOFT SKILLS"}
            </h3>
            <div className="space-y-3">
              {(activeScroll === "technical" ? technicalSkills : softSkills).map((skill, i) => (
                <motion.div
                  key={skill.name}
                  className="cursor-pointer group"
                  initial={{ x: -30, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: i * 0.08 }}
                  onClick={() =>
                    showChart(
                      activeScroll === "technical" ? technicalSkills : softSkills,
                      activeScroll === "technical" ? "oklch(0.55 0.2 290)" : "oklch(0.6 0.18 155)"
                    )
                  }
                  whileHover={{ x: 10 }}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="pixel-body text-lg" style={{ color: "oklch(0.85 0.08 80)" }}>
                      {skill.name}
                    </span>
                    <span className="pixel-text text-xs" style={{ color: "oklch(0.78 0.15 80)" }}>
                      {skill.level <= 33 ? "Beginner" : skill.level <= 66 ? "Intermediate" : "Master"}
                    </span>
                  </div>
                  <div className="health-bar">
                    <motion.div
                      className="health-bar-fill"
                      initial={{ width: 0 }}
                      animate={{ width: `${skill.level}%` }}
                      transition={{ delay: 0.3 + i * 0.1, duration: 0.8 }}
                      style={{
                        background:
                          activeScroll === "technical"
                            ? "linear-gradient(90deg, oklch(0.4 0.18 290), oklch(0.65 0.22 290))"
                            : "linear-gradient(90deg, oklch(0.45 0.15 155), oklch(0.7 0.2 155))",
                      }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.p
              className="pixel-body text-sm text-center mt-4"
              style={{ color: "oklch(0.5 0.03 260)" }}
              animate={{ opacity: [0.3, 0.8, 0.3] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              Click any skill to view chart
            </motion.p>

            <motion.button
              className="rpg-button mt-4 w-full"
              onClick={() => setActiveScroll(null)}
              whileTap={{ scale: 0.95 }}
            >
              ← BACK TO SCROLLS
            </motion.button>
          </motion.div>
        )}

        {/* Spider chart */}
        {selectedSkill && (
          <motion.div
            key="chart"
            className="rpg-frame p-6 flex flex-col items-center"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
          >
            <h3
              className="pixel-text text-sm mb-4"
              style={{ color: chartColor }}
            >
              SKILL MASTERY CHART
            </h3>
            <SpiderChart skills={selectedSkill} color={chartColor} />
            <motion.button
              className="rpg-button mt-4"
              onClick={() => setSelectedSkill(null)}
              whileTap={{ scale: 0.95 }}
            >
              ← BACK TO LIST
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Back to menu */}
      {!activeScroll && (
        <motion.button
          className="rpg-button mt-8"
          onClick={onBack}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          ← BACK TO MENU
        </motion.button>
      )}
    </motion.div>
  );
}
