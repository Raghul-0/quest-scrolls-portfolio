import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import defaultAvatar from "@/assets/default-avatar.png";

interface IntroAnimationProps {
  onComplete: () => void;
}

export function IntroAnimation({ onComplete }: IntroAnimationProps) {
  const [phase, setPhase] = useState<"zoom" | "spin" | "reveal" | "welcome" | "done">("zoom");

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase("spin"), 1500),
      setTimeout(() => setPhase("reveal"), 3000),
      setTimeout(() => setPhase("welcome"), 4500),
      setTimeout(() => setPhase("done"), 7000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (phase === "done") onComplete();
  }, [phase, onComplete]);

  return (
    <AnimatePresence>
      {phase !== "done" && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
          style={{ background: "linear-gradient(135deg, oklch(0.1 0.02 260), oklch(0.05 0.01 260))" }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
        >
          {/* Floating particles */}
          <div className="absolute inset-0">
            {Array.from({ length: 20 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute rounded-full"
                style={{
                  width: Math.random() * 4 + 2,
                  height: Math.random() * 4 + 2,
                  background: "oklch(0.78 0.15 80 / 0.4)",
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  y: [0, -30, 0],
                  opacity: [0.2, 0.8, 0.2],
                }}
                transition={{
                  duration: 2 + Math.random() * 3,
                  repeat: Infinity,
                  delay: Math.random() * 2,
                }}
              />
            ))}
          </div>

          {/* Avatar coin */}
          <div className="relative">
            {/* Zoom in phase */}
            {(phase === "zoom" || phase === "spin" || phase === "reveal") && (
              <motion.div
                className="relative"
                initial={{ scale: 0, opacity: 0 }}
                animate={
                  phase === "zoom"
                    ? { scale: [0, 1.3, 1], opacity: 1 }
                    : phase === "spin"
                    ? { rotateY: [0, 1440], scale: [1, 1.1, 1] }
                    : { scale: 1, opacity: 1 }
                }
                transition={
                  phase === "zoom"
                    ? { duration: 1.2, ease: "easeOut" }
                    : phase === "spin"
                    ? { duration: 1.5, ease: "easeInOut" }
                    : { duration: 0.5 }
                }
                style={{ transformStyle: "preserve-3d", perspective: 1000 }}
              >
                <div
                  className="w-48 h-48 md:w-64 md:h-64 rounded-full overflow-hidden border-4"
                  style={{
                    borderColor: "oklch(0.78 0.15 80)",
                    boxShadow: "0 0 40px oklch(0.78 0.15 80 / 0.4), 0 0 80px oklch(0.78 0.15 80 / 0.2)",
                  }}
                >
                  <img
                    src={defaultAvatar}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                    style={{ imageRendering: "pixelated" }}
                  />
                </div>
              </motion.div>
            )}

            {/* Reveal text after spin */}
            {phase === "reveal" && (
              <motion.div
                className="absolute -bottom-8 left-1/2 -translate-x-1/2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
              >
                <div
                  className="w-4 h-4 mx-auto"
                  style={{
                    background: "oklch(0.78 0.15 80)",
                    clipPath: "polygon(50% 100%, 0 0, 100% 0)",
                  }}
                />
              </motion.div>
            )}
          </div>

          {/* Welcome text */}
          {phase === "welcome" && (
            <motion.div
              className="absolute inset-0 flex flex-col items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
            >
              <motion.div
                className="w-48 h-48 md:w-40 md:h-40 rounded-full overflow-hidden border-4 mb-8"
                style={{
                  borderColor: "oklch(0.78 0.15 80)",
                  boxShadow: "0 0 30px oklch(0.78 0.15 80 / 0.3)",
                }}
                initial={{ scale: 1.5, y: 0 }}
                animate={{ scale: 0.8, y: -40 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              >
                <img
                  src={defaultAvatar}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                  style={{ imageRendering: "pixelated" }}
                />
              </motion.div>
              <motion.h1
                className="pixel-text text-xl md:text-3xl text-center glow-gold"
                style={{ color: "oklch(0.78 0.15 80)" }}
                initial={{ opacity: 0, y: 30, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.4, duration: 0.8, type: "spring", damping: 15 }}
              >
                WELCOME TO MY
              </motion.h1>
              <motion.h2
                className="pixel-text text-2xl md:text-4xl mt-4 text-center glow-gold"
                style={{ color: "oklch(0.78 0.15 80)" }}
                initial={{ opacity: 0, y: 30, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.8, duration: 0.8, type: "spring", damping: 15 }}
              >
                PORTFOLIO
              </motion.h2>
              <motion.div
                className="mt-8 pixel-body text-lg"
                style={{ color: "oklch(0.6 0.04 260)" }}
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 0, 1] }}
                transition={{ delay: 1.5, duration: 1.5 }}
              >
                Press any key to continue...
              </motion.div>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
