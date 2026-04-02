import { motion, AnimatePresence } from "framer-motion";
import type { MoodConfig } from "@/data/moods";
import { AudioPlayer } from "@/components/AudioPlayer";

interface Props {
  mood: MoodConfig;
}

/**
 * AmbientPanel — the right-side experience panel.
 * Shows the poetic text, an animated visual element, and the audio player.
 * Transitions smoothly when the mood changes.
 */
export function AmbientPanel({ mood }: Props) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={mood.id}
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -40 }}
        transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
        className="flex flex-col gap-6 w-full max-w-sm"
      >
        {/* Poetic text card */}
        <div className="glass rounded-2xl p-6">
          <p
            className="text-xs uppercase tracking-[0.3em] mb-4 font-medium"
            style={{ color: mood.accent, opacity: 0.7 }}
          >
            Current Frequency
          </p>
          <div className="space-y-1.5">
            {mood.poem.map((line, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.12, duration: 0.5 }}
                className={`text-sm leading-relaxed ${
                  i === 0 ? "text-white/90 font-medium" : "text-white/50"
                }`}
              >
                {line}
              </motion.p>
            ))}
          </div>
        </div>

        {/* Visual element — mood-specific decoration */}
        <VisualElement mood={mood} />

        {/* Audio player */}
        <AudioPlayer mood={mood} />
      </motion.div>
    </AnimatePresence>
  );
}

function VisualElement({ mood }: { mood: MoodConfig }) {
  return (
    <div
      className="glass rounded-2xl p-5 overflow-hidden"
      style={{ minHeight: 100 }}
    >
      <p
        className="text-xs uppercase tracking-[0.3em] mb-4 font-medium"
        style={{ color: mood.accent, opacity: 0.7 }}
      >
        Ambient Visual
      </p>
      <div className="relative h-16 flex items-center">
        {mood.canvasType === "waves" && <WaveVisual mood={mood} />}
        {mood.canvasType === "grid" && <GridVisual mood={mood} />}
        {mood.canvasType === "orbs" && <OrbVisual mood={mood} />}
        {mood.canvasType === "glitch" && <GlitchVisual mood={mood} />}
      </div>
    </div>
  );
}

/* ─── Calm: gentle sine wave ─── */
function WaveVisual({ mood }: { mood: MoodConfig }) {
  return (
    <svg width="100%" height="64" viewBox="0 0 300 64" className="w-full">
      {[0, 1, 2].map((i) => (
        <motion.path
          key={i}
          d={`M 0 ${32 + i * 4} Q 75 ${18 - i * 6} 150 ${32 + i * 3} T 300 ${32 - i * 4}`}
          fill="none"
          stroke={mood.accent}
          strokeWidth={1.5 - i * 0.4}
          strokeOpacity={0.6 - i * 0.15}
          animate={{
            d: [
              `M 0 ${32 + i * 4} Q 75 ${18 - i * 6} 150 ${32 + i * 3} T 300 ${32 - i * 4}`,
              `M 0 ${32 - i * 3} Q 75 ${46 + i * 4} 150 ${24 - i * 2} T 300 ${38 + i * 3}`,
              `M 0 ${32 + i * 4} Q 75 ${18 - i * 6} 150 ${32 + i * 3} T 300 ${32 - i * 4}`,
            ],
          }}
          transition={{ duration: 3 + i, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </svg>
  );
}

/* ─── Focus: dot grid pulse ─── */
function GridVisual({ mood }: { mood: MoodConfig }) {
  const dots = Array.from({ length: 35 }, (_, i) => i);
  return (
    <div className="flex items-center gap-1.5 flex-wrap w-full">
      {dots.map((i) => (
        <motion.div
          key={i}
          className="rounded-full"
          style={{
            width: 4,
            height: 4,
            background: mood.accent,
          }}
          animate={{ opacity: [0.08, 0.7, 0.08], scale: [1, 1.4, 1] }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            delay: i * 0.06,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

/* ─── Dreamy: floating blobs ─── */
function OrbVisual({ mood }: { mood: MoodConfig }) {
  return (
    <div className="relative w-full h-full">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: 40 + i * 20,
            height: 40 + i * 20,
            background: `radial-gradient(circle, ${mood.accent}55, transparent)`,
            left: `${20 + i * 25}%`,
            top: "50%",
            translateY: "-50%",
          }}
          animate={{
            y: [0, -10 - i * 4, 0],
            scale: [1, 1.1 + i * 0.05, 1],
            opacity: [0.4, 0.8, 0.4],
          }}
          transition={{
            duration: 2.5 + i * 0.8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.4,
          }}
        />
      ))}
    </div>
  );
}

/* ─── Chaos: glitching bars ─── */
function GlitchVisual({ mood }: { mood: MoodConfig }) {
  const bars = Array.from({ length: 20 }, (_, i) => i);
  return (
    <div className="flex items-end gap-0.5 w-full h-full">
      {bars.map((i) => (
        <motion.div
          key={i}
          className="flex-1 rounded-sm"
          style={{ background: i % 3 === 0 ? "#ef4444" : mood.accent }}
          animate={{
            height: ["20%", `${Math.random() * 80 + 20}%`, "20%"],
            opacity: [0.6, 1, 0.3, 0.9, 0.6],
          }}
          transition={{
            duration: 0.3 + Math.random() * 0.4,
            repeat: Infinity,
            delay: i * 0.04,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}
