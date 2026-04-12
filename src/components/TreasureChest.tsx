import { motion, useAnimation } from "framer-motion";
import { useState, useCallback } from "react";

interface TreasureChestProps {
  label: string;
  icon: string;
  description: string;
  color: string;
  onClick: () => void;
  delay?: number;
}

export function TreasureChest({ label, icon, description, color, onClick, delay = 0 }: TreasureChestProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const lidControls = useAnimation();

  const handleHover = useCallback(async () => {
    setIsHovered(true);
    setIsOpen(true);
    await lidControls.start({
      rotateX: -110,
      y: -18,
      transition: { duration: 0.4, type: "spring", stiffness: 200, damping: 12 },
    });
  }, [lidControls]);

  const handleLeave = useCallback(async () => {
    setIsHovered(false);
    await lidControls.start({
      rotateX: 0,
      y: 0,
      transition: { duration: 0.3, type: "spring", stiffness: 300, damping: 20 },
    });
    setIsOpen(false);
  }, [lidControls]);

  return (
    <motion.button
      className="relative flex flex-col items-center cursor-pointer group focus:outline-none"
      onClick={onClick}
      onMouseEnter={handleHover}
      onMouseLeave={handleLeave}
      initial={{ opacity: 0, y: 60, scale: 0.5 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.6, type: "spring", damping: 14 }}
      whileTap={{ scale: 0.92 }}
      style={{ perspective: "600px" }}
    >
      {/* Glow underneath */}
      <motion.div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-8 rounded-full blur-xl"
        style={{ background: color }}
        animate={{ opacity: isHovered ? 0.6 : 0.15, scale: isHovered ? 1.3 : 1 }}
        transition={{ duration: 0.3 }}
      />

      {/* Particle effects when open */}
      {isOpen && (
        <>
          {Array.from({ length: 6 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full"
              style={{
                background: i % 2 === 0 ? "oklch(0.78 0.15 80)" : color,
                left: "50%",
                bottom: "60%",
              }}
              initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
              animate={{
                x: (Math.random() - 0.5) * 80,
                y: -(Math.random() * 60 + 20),
                opacity: 0,
                scale: 0,
              }}
              transition={{ duration: 0.8 + Math.random() * 0.4, delay: i * 0.05, repeat: Infinity, repeatDelay: 0.3 }}
            />
          ))}
        </>
      )}

      {/* The chest */}
      <div className="relative w-28 h-24 md:w-36 md:h-28">
        {/* Chest body (bottom) - pixel art style */}
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-[60%] rounded-b-sm"
          style={{
            background: `linear-gradient(180deg, oklch(0.42 0.12 55), oklch(0.32 0.1 50))`,
            border: "3px solid oklch(0.55 0.12 75)",
            borderTop: "none",
            imageRendering: "pixelated",
            boxShadow: `inset 0 -4px 0 oklch(0.25 0.08 50), inset 0 2px 0 oklch(0.5 0.1 60)`,
          }}
        >
          {/* Lock/clasp */}
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-sm z-10"
            style={{
              background: `linear-gradient(135deg, oklch(0.78 0.15 80), oklch(0.6 0.14 75))`,
              border: "2px solid oklch(0.55 0.12 75)",
              boxShadow: `0 0 8px oklch(0.78 0.15 80 / 0.4)`,
            }}
          />
          {/* Metal bands */}
          <div
            className="absolute top-[30%] left-0 right-0 h-[3px]"
            style={{ background: "oklch(0.55 0.12 75)" }}
          />
          <div
            className="absolute top-[65%] left-0 right-0 h-[3px]"
            style={{ background: "oklch(0.55 0.12 75)" }}
          />
          {/* Corner rivets */}
          {[
            { top: "15%", left: "8%" },
            { top: "15%", right: "8%" },
            { bottom: "15%", left: "8%" },
            { bottom: "15%", right: "8%" },
          ].map((pos, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full"
              style={{
                ...pos,
                background: "oklch(0.7 0.13 80)",
                boxShadow: "inset 0 1px 0 oklch(0.85 0.1 80), 0 1px 0 oklch(0.3 0.08 50)",
              }}
            />
          ))}
        </div>

        {/* Chest lid (top) - animated */}
        <motion.div
          className="absolute bottom-[55%] left-1/2 -translate-x-1/2 w-full h-[50%] origin-bottom"
          animate={lidControls}
          style={{ transformStyle: "preserve-3d" }}
        >
          <div
            className="w-full h-full rounded-t-md"
            style={{
              background: `linear-gradient(0deg, oklch(0.45 0.12 55), oklch(0.38 0.1 52))`,
              border: "3px solid oklch(0.55 0.12 75)",
              borderBottom: "2px solid oklch(0.48 0.11 55)",
              imageRendering: "pixelated",
              boxShadow: `inset 0 4px 0 oklch(0.5 0.1 60), inset 0 -2px 0 oklch(0.35 0.09 50)`,
            }}
          >
            {/* Lid metal band */}
            <div
              className="absolute top-[45%] left-0 right-0 h-[3px]"
              style={{ background: "oklch(0.55 0.12 75)" }}
            />
            {/* Lid rivets */}
            <div
              className="absolute w-2 h-2 rounded-full"
              style={{
                top: "25%",
                left: "8%",
                background: "oklch(0.7 0.13 80)",
                boxShadow: "inset 0 1px 0 oklch(0.85 0.1 80)",
              }}
            />
            <div
              className="absolute w-2 h-2 rounded-full"
              style={{
                top: "25%",
                right: "8%",
                background: "oklch(0.7 0.13 80)",
                boxShadow: "inset 0 1px 0 oklch(0.85 0.1 80)",
              }}
            />
          </div>
        </motion.div>

        {/* Glowing content inside (visible when open) */}
        <motion.div
          className="absolute bottom-[40%] left-1/2 -translate-x-1/2 text-3xl md:text-4xl"
          animate={{
            opacity: isOpen ? 1 : 0,
            y: isOpen ? -10 : 5,
            scale: isOpen ? 1.2 : 0.8,
          }}
          transition={{ duration: 0.3, delay: isOpen ? 0.15 : 0 }}
          style={{
            filter: `drop-shadow(0 0 12px ${color})`,
          }}
        >
          {icon}
        </motion.div>

        {/* Inner glow */}
        <motion.div
          className="absolute bottom-[35%] left-1/2 -translate-x-1/2 w-16 h-8 rounded-full blur-md"
          style={{ background: color }}
          animate={{ opacity: isOpen ? 0.8 : 0 }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Label below chest */}
      <motion.div
        className="mt-3 text-center"
        animate={{
          y: isHovered ? -2 : 0,
        }}
        transition={{ duration: 0.2 }}
      >
        <span
          className="pixel-text text-xs md:text-sm block"
          style={{ color, textShadow: isHovered ? `0 0 10px ${color}` : "none" }}
        >
          {label}
        </span>
        <motion.span
          className="pixel-body text-sm mt-1 block"
          style={{ color: "oklch(0.6 0.04 260)" }}
          animate={{ opacity: isHovered ? 1 : 0.6 }}
        >
          {description}
        </motion.span>
      </motion.div>
    </motion.button>
  );
}
