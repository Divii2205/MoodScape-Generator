import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { MoodConfig } from "@/data/moods";

interface Props {
  mood: MoodConfig;
}

/* Fake track list per mood */
const TRACKS: Record<string, string[]> = {
  calm: ["Ocean Memory", "Still Waters", "Between Tides", "Soft Rain"],
  focus: ["Clarity Protocol", "Signal / Noise", "Deep Work", "Threshold"],
  dreamy: ["Lucid Hours", "Starlit Drift", "Rose Quartz", "Lavender Haze"],
  chaos: ["Static Bloom", "Fracture Point", "Red Noise", "Entropy"],
};

/**
 * AudioPlayer — aesthetic fake audio player UI.
 * No real audio — purely visual. Simulates a playing state with
 * animated equaliser bars and a moving progress indicator.
 */
export function AudioPlayer({ mood }: Props) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const tracks = TRACKS[mood.id] ?? [];

  /* Reset on mood change */
  useEffect(() => {
    setTrackIndex(0);
    setProgress(0);
    setIsPlaying(false);
  }, [mood.id]);

  /* Simulate progress ticking when playing */
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          /* Auto-advance to next track */
          setTrackIndex((i) => (i + 1) % tracks.length);
          return 0;
        }
        return p + (mood.animSpeed * 0.08);
      });
    }, 150);
    return () => clearInterval(interval);
  }, [isPlaying, mood.animSpeed, tracks.length]);

  const minutes = Math.floor((progress / 100) * 3);
  const seconds = Math.floor(((progress / 100) * 3 - minutes) * 60);
  const totalMinutes = 3;
  const currentTime = `${minutes}:${String(seconds).padStart(2, "0")}`;

  function prev() {
    setTrackIndex((i) => (i - 1 + tracks.length) % tracks.length);
    setProgress(0);
  }
  function next() {
    setTrackIndex((i) => (i + 1) % tracks.length);
    setProgress(0);
  }

  return (
    <div className="glass rounded-2xl p-5 w-full max-w-sm select-none">
      {/* Track info */}
      <div className="flex items-center gap-3 mb-4">
        {/* Album art placeholder */}
        <div
          className="w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center overflow-hidden"
          style={{
            background: `linear-gradient(135deg, ${mood.accent}44, ${mood.accent}11)`,
            border: `1px solid ${mood.accent}33`,
          }}
        >
          {/* Equaliser bars — animate when playing */}
          <div className="flex items-end gap-[2px] h-6">
            {[0.4, 0.8, 0.55, 1, 0.65, 0.9, 0.45].map((height, i) => (
              <motion.div
                key={i}
                animate={
                  isPlaying
                    ? {
                        scaleY: [height, Math.random() * 0.5 + 0.5, height],
                      }
                    : { scaleY: height * 0.4 }
                }
                transition={{
                  duration: 0.4 + i * 0.08,
                  repeat: Infinity,
                  repeatType: "reverse",
                  ease: "easeInOut",
                  delay: i * 0.05,
                }}
                style={{
                  width: 3,
                  height: "100%",
                  background: mood.barColor,
                  borderRadius: 2,
                  transformOrigin: "bottom",
                  opacity: isPlaying ? 0.9 : 0.4,
                }}
              />
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${mood.id}-${trackIndex}`}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.3 }}
            className="flex-1 min-w-0"
          >
            <p className="text-sm font-medium text-white truncate">{tracks[trackIndex]}</p>
            <p className="text-xs mt-0.5 truncate" style={{ color: mood.accent, opacity: 0.7 }}>
              MoodScape Radio
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Heart */}
        <button className="opacity-40 hover:opacity-80 transition-opacity text-white text-sm">
          ♥
        </button>
      </div>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="relative h-1 rounded-full bg-white/10 overflow-hidden cursor-pointer">
          <motion.div
            className="absolute left-0 top-0 h-full rounded-full"
            style={{ background: mood.accent }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.15 }}
          />
          {/* Glowing dot at progress position */}
          <motion.div
            className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full -translate-x-1/2"
            style={{
              background: mood.accent,
              boxShadow: `0 0 8px ${mood.accent}`,
              left: `${progress}%`,
              opacity: isPlaying ? 1 : 0.5,
            }}
          />
        </div>
        <div className="flex justify-between mt-1.5 text-[10px] text-white/30">
          <span>{currentTime}</span>
          <span>{totalMinutes}:00</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-6">
        <button
          onClick={prev}
          className="text-white/40 hover:text-white transition-colors text-sm"
        >
          ⏮
        </button>
        <motion.button
          onClick={() => setIsPlaying((p) => !p)}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          className="w-10 h-10 rounded-full flex items-center justify-center text-white text-base transition-all"
          style={{
            background: `linear-gradient(135deg, ${mood.accent}, ${mood.accent}88)`,
            boxShadow: isPlaying ? `0 0 20px ${mood.accent}80` : "none",
          }}
        >
          {isPlaying ? "⏸" : "▶"}
        </motion.button>
        <button
          onClick={next}
          className="text-white/40 hover:text-white transition-colors text-sm"
        >
          ⏭
        </button>
      </div>
    </div>
  );
}
