import { motion } from "framer-motion";
import swordsmanImg from "@/assets/swordsman.png";

interface JoinPartySectionProps {
  onBack: () => void;
}

const contactLinks = [
  { icon: "📧", label: "EMAIL", value: "raghularumugam10@gmail.com", href: "mailto:raghularumugam10@gmail.com" },
  { icon: "📱", label: "PHONE", value: "+91 93445 62641", href: "tel:+919344562641" },
  { icon: "💼", label: "LINKEDIN", value: "/in/raghularumugam", href: "https://linkedin.com/in/raghularumugam" },
  { icon: "🐙", label: "GITHUB", value: "@raghularumugam", href: "https://github.com/raghularumugam" },
];

export function JoinPartySection({ onBack }: JoinPartySectionProps) {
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
          src={swordsmanImg}
          alt="Knight"
          className="w-16 h-16 object-contain float-animation"
          style={{ imageRendering: "pixelated" }}
        />
        <div>
          <h2 className="pixel-text text-lg md:text-xl glow-gold" style={{ color: "oklch(0.78 0.15 80)" }}>
            🤝 JOIN PARTY
          </h2>
          <p className="pixel-body text-sm" style={{ color: "oklch(0.6 0.04 260)" }}>
            Let&apos;s team up for your next quest!
          </p>
        </div>
      </motion.div>

      <motion.div
        className="rpg-frame p-6 md:p-8 max-w-md w-full"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, type: "spring" }}
      >
        <motion.div
          className="text-center mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <p className="pixel-text text-xs mb-2" style={{ color: "oklch(0.55 0.2 25)" }}>
            ╔══════════════════════╗
          </p>
          <p className="pixel-text text-sm glow-gold" style={{ color: "oklch(0.78 0.15 80)" }}>
            PARTY INVITATION
          </p>
          <p className="pixel-text text-xs mt-2" style={{ color: "oklch(0.55 0.2 25)" }}>
            ╚══════════════════════╝
          </p>
        </motion.div>

        <div className="space-y-4">
          {contactLinks.map((link, i) => (
            <motion.a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 p-3 rounded group cursor-pointer"
              style={{
                background: "oklch(0.2 0.02 260)",
                border: "1px solid oklch(0.3 0.03 260)",
              }}
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.6 + i * 0.12 }}
              whileHover={{
                x: 8,
                borderColor: "oklch(0.78 0.15 80)",
                background: "oklch(0.22 0.03 260)",
              }}
            >
              <span className="text-2xl">{link.icon}</span>
              <div>
                <span className="pixel-text text-xs block" style={{ color: "oklch(0.78 0.15 80)" }}>
                  {link.label}
                </span>
                <span className="pixel-body text-lg" style={{ color: "oklch(0.8 0.03 80)" }}>
                  {link.value}
                </span>
              </div>
              <span
                className="ml-auto pixel-body text-xl opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ color: "oklch(0.78 0.15 80)" }}
              >
                →
              </span>
            </motion.a>
          ))}
        </div>

        {/* Resume download inside party card */}
        <motion.a
          href="/RAGHUL_ARUMUGAM.pdf"
          download
          className="rpg-button mt-6 w-full block text-center"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          style={{ textDecoration: "none" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          📜 DOWNLOAD RESUME
        </motion.a>

        <motion.p
          className="pixel-body text-center text-sm mt-6"
          style={{ color: "oklch(0.5 0.03 260)" }}
          animate={{ opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          &quot;A hero is only as strong as their party!&quot;
        </motion.p>
      </motion.div>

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
