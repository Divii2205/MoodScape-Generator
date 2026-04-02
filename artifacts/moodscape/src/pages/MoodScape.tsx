import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MOODS, MOOD_ORDER, type MoodId } from "@/data/moods";
import { ParticleCanvas } from "@/components/ParticleCanvas";
import { CursorGlow } from "@/components/CursorGlow";
import { MoodOrb } from "@/components/MoodOrb";
import { AmbientPanel } from "@/components/AmbientPanel";
import { MoodBackground } from "@/components/MoodBackground";

type Phase = "intro" | "experience";

/**
 * MoodScape — main page component.
 * Manages the two-phase flow:
 *   intro     → fullscreen hero with question + mood selection
 *   experience → split view with ambient panel + mood selector
 */
export function MoodScape() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [selectedMood, setSelectedMood] = useState<MoodId | null>(null);
  const [activeMood, setActiveMood] = useState<MoodId>("calm");
  const [isTransitioning, setIsTransitioning] = useState(false);

  const mood = MOODS[activeMood];

  /* Handle mood selection from the intro screen */
  function handleIntroSelect(moodId: MoodId) {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setSelectedMood(moodId);
    setActiveMood(moodId);
    setTimeout(() => {
      setPhase("experience");
      setIsTransitioning(false);
    }, 800);
  }

  /* Handle mood switch from the experience screen */
  function handleMoodSwitch(moodId: MoodId) {
    if (moodId === activeMood || isTransitioning) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setActiveMood(moodId);
      setIsTransitioning(false);
    }, 300);
  }

  function handleReset() {
    setPhase("intro");
    setSelectedMood(null);
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      {/* Animated gradient background */}
      <MoodBackground mood={mood} />

      {/* Canvas particle layer */}
      <ParticleCanvas mood={mood} />

      {/* Custom cursor glow */}
      <CursorGlow mood={mood} />

      {/* Flash overlay on transition */}
      <AnimatePresence>
        {isTransitioning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.3 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-50 pointer-events-none"
            style={{ background: mood.accent }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {phase === "intro" ? (
          <IntroScreen
            key="intro"
            activeMood={activeMood}
            onSelect={handleIntroSelect}
          />
        ) : (
          <ExperienceScreen
            key="experience"
            activeMood={activeMood}
            onSwitch={handleMoodSwitch}
            onReset={handleReset}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Intro Screen — fullscreen hero with mood selection
══════════════════════════════════════════════════════════════════ */

function IntroScreen({
  activeMood,
  onSelect,
}: {
  activeMood: MoodId;
  onSelect: (id: MoodId) => void;
}) {
  const mood = MOODS[activeMood];
  const [hoveredMood, setHoveredMood] = useState<MoodId | null>(null);
  const displayMood = hoveredMood ? MOODS[hoveredMood] : mood;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.6 }}
      className="fixed inset-0 flex flex-col items-center justify-center z-10"
    >
      {/* Top label */}
      <motion.p
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-xs uppercase tracking-[0.4em] text-white/30 mb-16"
      >
        MoodScape ·{" "}
        <span style={{ color: displayMood.accent, transition: "color 0.5s" }}>
          Ambient Experience
        </span>
      </motion.p>

      {/* Main question */}
      <div className="text-center mb-6 px-4">
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, type: "spring", stiffness: 100 }}
          className="text-4xl sm:text-6xl md:text-7xl font-light text-white tracking-tight leading-none"
        >
          How do you feel
        </motion.h1>
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, type: "spring", stiffness: 100 }}
          className="text-4xl sm:text-6xl md:text-7xl font-light tracking-tight leading-none mt-2"
          style={{
            background: `linear-gradient(90deg, ${displayMood.accent}, white, ${displayMood.accent})`,
            backgroundSize: "200% auto",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            animation: "shimmer 3s linear infinite",
            transition: "all 0.8s ease",
          }}
        >
          right now?
        </motion.h1>
      </div>

      {/* Subtitle tagline — changes on hover */}
      <motion.p
        key={displayMood.tagline}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        className="text-sm text-white/50 mb-16 tracking-wide"
        style={{ transition: "all 0.4s ease" }}
      >
        {displayMood.tagline}
      </motion.p>

      {/* Mood orbs */}
      <div className="flex items-center gap-6 sm:gap-10 px-4">
        {MOOD_ORDER.map((moodId, i) => (
          <div
            key={moodId}
            onMouseEnter={() => setHoveredMood(moodId)}
            onMouseLeave={() => setHoveredMood(null)}
          >
            <MoodOrb
              mood={MOODS[moodId]}
              isActive={activeMood === moodId}
              onClick={() => onSelect(moodId)}
              index={i}
            />
          </div>
        ))}
      </div>

      {/* Bottom hint */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.25 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-8 text-xs text-white/40 tracking-widest uppercase"
      >
        Select a mood to enter your space
      </motion.p>
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Experience Screen — split layout with ambient panel
══════════════════════════════════════════════════════════════════ */

function ExperienceScreen({
  activeMood,
  onSwitch,
  onReset,
}: {
  activeMood: MoodId;
  onSwitch: (id: MoodId) => void;
  onReset: () => void;
}) {
  const mood = MOODS[activeMood];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="fixed inset-0 z-10 flex flex-col"
    >
      {/* Top navigation bar */}
      <header className="flex items-center justify-between px-6 py-4 z-20">
        {/* Logo */}
        <motion.button
          onClick={onReset}
          whileHover={{ opacity: 1 }}
          className="text-xs uppercase tracking-[0.35em] text-white/30 hover:text-white/70 transition-colors"
        >
          MoodScape
        </motion.button>

        {/* Mood switcher pills */}
        <div className="flex items-center gap-1 glass rounded-full px-2 py-1.5">
          {MOOD_ORDER.map((moodId) => (
            <motion.button
              key={moodId}
              onClick={() => onSwitch(moodId)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              className={`px-3 py-1 rounded-full text-xs tracking-wide transition-all ${
                activeMood === moodId ? "text-white" : "text-white/35 hover:text-white/60"
              }`}
              style={
                activeMood === moodId
                  ? {
                      background: `${mood.accent}33`,
                      boxShadow: `0 0 12px ${mood.accent}40`,
                      color: mood.accent,
                      transition: "all 0.5s ease",
                    }
                  : {}
              }
            >
              {MOODS[moodId].label}
            </motion.button>
          ))}
        </div>

        {/* Status dot */}
        <motion.div
          className="flex items-center gap-2 text-xs text-white/30"
        >
          <motion.div
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: mood.accent }}
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <span className="tracking-widest uppercase text-[10px]">Live</span>
        </motion.div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex items-center justify-between px-6 sm:px-12 md:px-20 gap-8 overflow-hidden">
        {/* Left — mood identity block */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeMood}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 30 }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            className="flex-1 max-w-lg"
          >
            {/* Mood name */}
            <motion.div className="mb-2">
              <span
                className="text-xs uppercase tracking-[0.4em] font-medium"
                style={{ color: mood.accent, opacity: 0.6 }}
              >
                Current Mood
              </span>
            </motion.div>

            <h2
              className="text-6xl sm:text-7xl md:text-8xl font-extralight text-white tracking-tight leading-none mb-4"
              style={{
                textShadow: `0 0 60px ${mood.accent}40`,
                transition: "text-shadow 1s ease",
              }}
            >
              {mood.label}
            </h2>

            <p
              className="text-base sm:text-lg text-white/40 font-light mb-10 tracking-wide"
              style={{ transition: "all 0.6s ease" }}
            >
              {mood.tagline}
            </p>

            {/* Mood orbs row — smaller in experience mode */}
            <div className="flex items-center gap-6">
              {MOOD_ORDER.map((moodId, i) => (
                <div key={moodId} style={{ transform: "scale(0.75)", transformOrigin: "left center" }}>
                  <MoodOrb
                    mood={MOODS[moodId]}
                    isActive={activeMood === moodId}
                    onClick={() => onSwitch(moodId)}
                    index={i}
                  />
                </div>
              ))}
            </div>

            {/* Divider line */}
            <motion.div
              className="mt-10 h-px w-32 rounded"
              style={{ background: `linear-gradient(to right, ${mood.accent}66, transparent)` }}
              animate={{ width: ["4rem", "8rem", "4rem"] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* Return to intro */}
            <motion.button
              onClick={onReset}
              whileHover={{ x: 4 }}
              className="mt-6 text-xs text-white/20 hover:text-white/50 transition-colors tracking-widest uppercase flex items-center gap-2"
            >
              <span>←</span>
              <span>Change scene</span>
            </motion.button>
          </motion.div>
        </AnimatePresence>

        {/* Right — ambient panel */}
        <div className="flex-shrink-0 w-80 hidden md:block">
          <AmbientPanel mood={mood} />
        </div>
      </main>

      {/* Bottom status bar */}
      <footer className="px-6 py-3 flex items-center justify-between">
        <p className="text-[10px] uppercase tracking-widest text-white/15">
          Ambient Experience Generator
        </p>
        <div className="flex items-center gap-4">
          {/* Mini equaliser decoration */}
          <div className="flex items-end gap-[2px] h-3">
            {[0.5, 1, 0.7, 0.9, 0.4, 0.8, 0.6].map((h, i) => (
              <motion.div
                key={i}
                className="w-[2px] rounded-full"
                style={{ background: mood.accent, height: "100%", opacity: 0.4 }}
                animate={{ scaleY: [h, Math.random() * 0.5 + 0.5, h] }}
                transition={{
                  duration: 0.6 + i * 0.1,
                  repeat: Infinity,
                  repeatType: "reverse",
                  delay: i * 0.08,
                }}
              />
            ))}
          </div>
          <p className="text-[10px] uppercase tracking-widest text-white/15">
            {mood.label} · Active
          </p>
        </div>
      </footer>
    </motion.div>
  );
}
