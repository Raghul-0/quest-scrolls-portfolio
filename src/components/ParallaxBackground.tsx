import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import parallaxBg from "@/assets/parallax-bg.jpg";

export function ParallaxBackground() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden">
      {/* Background layer - slowest */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(180deg, oklch(0.08 0.02 260), oklch(0.12 0.03 280), oklch(0.08 0.01 260))",
        }}
      />

      {/* Parallax image layer */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `url(${parallaxBg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          transform: `translateY(${scrollY * 0.3}px)`,
          imageRendering: "pixelated",
        }}
      />

      {/* Stars layer - mid speed */}
      <div
        className="absolute inset-0"
        style={{ transform: `translateY(${scrollY * 0.15}px)` }}
      >
        {Array.from({ length: 40 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: Math.random() * 3 + 1,
              height: Math.random() * 3 + 1,
              background: "oklch(0.9 0.02 80)",
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 200}%`,
            }}
            animate={{
              opacity: [0.2, 0.9, 0.2],
            }}
            transition={{
              duration: 1.5 + Math.random() * 3,
              repeat: Infinity,
              delay: Math.random() * 3,
            }}
          />
        ))}
      </div>

      {/* Floating pixel particles */}
      <div
        className="absolute inset-0"
        style={{ transform: `translateY(${scrollY * 0.05}px)` }}
      >
        {Array.from({ length: 8 }).map((_, i) => (
          <motion.div
            key={`particle-${i}`}
            className="absolute"
            style={{
              width: 4,
              height: 4,
              background: "oklch(0.78 0.15 80 / 0.3)",
              left: `${10 + Math.random() * 80}%`,
              top: `${Math.random() * 200}%`,
            }}
            animate={{
              y: [0, -20, 0],
              x: [0, Math.random() * 10 - 5, 0],
              opacity: [0.1, 0.5, 0.1],
            }}
            transition={{
              duration: 4 + Math.random() * 4,
              repeat: Infinity,
              delay: Math.random() * 3,
            }}
          />
        ))}
      </div>

      {/* Gradient overlay */}
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(ellipse at center, transparent 30%, oklch(0.08 0.02 260 / 0.8) 100%)",
        }}
      />

      {/* Scanline effect */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "repeating-linear-gradient(0deg, oklch(0 0 0 / 0.04) 0px, oklch(0 0 0 / 0.04) 1px, transparent 1px, transparent 3px)",
        }}
      />
    </div>
  );
}
