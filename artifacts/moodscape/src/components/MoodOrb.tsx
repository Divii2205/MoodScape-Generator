import { motion } from "framer-motion";
import type { MoodId, MoodConfig } from "@/data/moods";

interface Props {
  mood: MoodConfig;
  isActive: boolean;
  onClick: () => void;
  index: number;
}

/**
 * MoodOrb — the clickable mood selection button.
 * Each orb pulses gently when active and expands on hover.
 * Staggered entrance animation based on index.
 */
export function MoodOrb({ mood, isActive, onClick, index }: Props) {
  return (
    <motion.button
      onClick={onClick}
      initial={{ opacity: 0, scale: 0.5, y: 40 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{
        delay: 0.3 + index * 0.12,
        type: "spring",
        stiffness: 200,
        damping: 20,
      }}
      whileHover={{ scale: 1.12 }}
      whileTap={{ scale: 0.94 }}
      className="relative flex flex-col items-center gap-3 focus:outline-none"
      aria-label={`Select ${mood.label} mood`}
    >
      {/* The orb itself */}
      <motion.div
        animate={
          isActive
            ? {
                boxShadow: [
                  `0 0 20px ${mood.accent}60, 0 0 60px ${mood.accent}30`,
                  `0 0 40px ${mood.accent}80, 0 0 100px ${mood.accent}40`,
                  `0 0 20px ${mood.accent}60, 0 0 60px ${mood.accent}30`,
                ],
              }
            : {
                boxShadow: `0 0 10px ${mood.accent}20`,
              }
        }
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        style={{
          width: isActive ? 80 : 64,
          height: isActive ? 80 : 64,
          borderRadius: "50%",
          background: isActive
            ? `radial-gradient(circle at 35% 35%, ${mood.accent}dd, ${mood.accent}66 60%, ${mood.accent}22)`
            : `radial-gradient(circle at 35% 35%, ${mood.accent}44, ${mood.accent}11)`,
          border: `1.5px solid ${isActive ? mood.accent + "cc" : mood.accent + "44"}`,
          transition: "all 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
        className="flex items-center justify-center"
      >
        {/* Inner shimmer dot */}
        <motion.div
          animate={isActive ? { scale: [1, 1.4, 1], opacity: [0.6, 1, 0.6] } : { scale: 1, opacity: 0.3 }}
          transition={{ duration: 1.8, repeat: Infinity }}
          style={{
            width: 12,
            height: 12,
            borderRadius: "50%",
            background: mood.accent,
            boxShadow: `0 0 8px ${mood.accent}`,
          }}
        />
      </motion.div>

      {/* Label */}
      <motion.span
        animate={{ opacity: isActive ? 1 : 0.55 }}
        transition={{ duration: 0.4 }}
        className="text-xs tracking-[0.2em] uppercase font-medium"
        style={{ color: isActive ? mood.accent : "#9ca3af" }}
      >
        {mood.label}
      </motion.span>

      {/* Active indicator dot */}
      {isActive && (
        <motion.div
          layoutId="active-indicator"
          className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
          style={{ background: mood.accent }}
        />
      )}
    </motion.button>
  );
}
