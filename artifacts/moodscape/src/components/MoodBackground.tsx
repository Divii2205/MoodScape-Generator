import { motion, AnimatePresence } from "framer-motion";
import type { MoodConfig } from "@/data/moods";

interface Props {
  mood: MoodConfig;
}

/**
 * MoodBackground — the full-screen gradient layer behind everything.
 * Cross-fades between mood gradients using AnimatePresence.
 * A radial vignette is overlaid for depth.
 */
export function MoodBackground({ mood }: Props) {
  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          key={mood.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          className="fixed inset-0 -z-10"
          style={{
            background: `radial-gradient(ellipse 120% 80% at 50% 100%, ${mood.gradientTo}, ${mood.gradientVia} 50%, ${mood.gradientFrom})`,
          }}
        />
      </AnimatePresence>

      {/* Static vignette overlay */}
      <div
        className="fixed inset-0 pointer-events-none -z-10"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 50%, transparent 30%, rgba(0,0,0,0.55) 100%)",
        }}
      />

      {/* Top-left accent glow — subtle light leak */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`glow-${mood.id}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5 }}
          className="fixed pointer-events-none -z-10"
          style={{
            top: -100,
            left: -100,
            width: 500,
            height: 500,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${mood.accent}18 0%, transparent 70%)`,
          }}
        />
      </AnimatePresence>
    </>
  );
}
