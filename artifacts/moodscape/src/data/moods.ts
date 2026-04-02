/* Mood configuration — each mood has its own visual language and poetic text */

export type MoodId = "calm" | "focus" | "dreamy" | "chaos";

export interface MoodConfig {
  id: MoodId;
  label: string;
  tagline: string;
  poem: string[];
  /* Gradient stops for the background */
  gradientFrom: string;
  gradientVia: string;
  gradientTo: string;
  /* Accent colour used for glows, orbs, UI highlights */
  accent: string;
  accentRgb: string;
  /* Particle colour */
  particleColor: string;
  /* Audio visualiser colour */
  barColor: string;
  /* Orb glow colour */
  orbGlow: string;
  /* Background animation speed multiplier */
  animSpeed: number;
  /* Font weight feel */
  fontStyle: "light" | "normal" | "bold";
  /* Blur intensity for background layers */
  blurLevel: "sm" | "md" | "lg" | "xl";
  /* Number of particles */
  particleCount: number;
  /* Canvas animation type */
  canvasType: "waves" | "grid" | "orbs" | "glitch";
}

export const MOODS: Record<MoodId, MoodConfig> = {
  calm: {
    id: "calm",
    label: "Calm",
    tagline: "Let the stillness hold you",
    poem: [
      "Breathe in the silence between heartbeats.",
      "The ocean remembers every shore it has touched.",
      "You are water — shaped by what contains you,",
      "but always, always returning to yourself.",
    ],
    gradientFrom: "#020b18",
    gradientVia: "#041830",
    gradientTo: "#071d40",
    accent: "#38bdf8",
    accentRgb: "56, 189, 248",
    particleColor: "#7dd3fc",
    barColor: "#38bdf8",
    orbGlow: "rgba(56, 189, 248, 0.35)",
    animSpeed: 0.4,
    fontStyle: "light",
    blurLevel: "xl",
    particleCount: 60,
    canvasType: "waves",
  },
  focus: {
    id: "focus",
    label: "Focus",
    tagline: "Clarity is a superpower",
    poem: [
      "The mind sharpens like a blade against stone.",
      "Each second collapses into intention.",
      "There is no noise here — only signal,",
      "only the clean edge of now.",
    ],
    gradientFrom: "#050505",
    gradientVia: "#0a0a12",
    gradientTo: "#0f0f1a",
    accent: "#a78bfa",
    accentRgb: "167, 139, 250",
    particleColor: "#c4b5fd",
    barColor: "#7c3aed",
    orbGlow: "rgba(124, 58, 237, 0.3)",
    animSpeed: 0.2,
    fontStyle: "normal",
    blurLevel: "sm",
    particleCount: 25,
    canvasType: "grid",
  },
  dreamy: {
    id: "dreamy",
    label: "Dreamy",
    tagline: "Float between worlds",
    poem: [
      "In the half-light between sleep and waking,",
      "colours bleed into each other like watercolour rain.",
      "You are both the dreamer and the dream —",
      "soft, luminous, and beautifully unfinished.",
    ],
    gradientFrom: "#0d0118",
    gradientVia: "#1a0a2e",
    gradientTo: "#200535",
    accent: "#e879f9",
    accentRgb: "232, 121, 249",
    particleColor: "#f0abfc",
    barColor: "#e879f9",
    orbGlow: "rgba(232, 121, 249, 0.4)",
    animSpeed: 0.7,
    fontStyle: "light",
    blurLevel: "xl",
    particleCount: 80,
    canvasType: "orbs",
  },
  chaos: {
    id: "chaos",
    label: "Chaos",
    tagline: "Embrace the beautiful disorder",
    poem: [
      "Everything is on fire and it is spectacular.",
      "The rules were always someone else's cage.",
      "Break the pattern — let the static sing —",
      "you were never meant to be predictable.",
    ],
    gradientFrom: "#0f0200",
    gradientVia: "#1a0500",
    gradientTo: "#200800",
    accent: "#f97316",
    accentRgb: "249, 115, 22",
    particleColor: "#fb923c",
    barColor: "#ef4444",
    orbGlow: "rgba(239, 68, 68, 0.45)",
    animSpeed: 2.5,
    fontStyle: "bold",
    blurLevel: "md",
    particleCount: 120,
    canvasType: "glitch",
  },
};

export const MOOD_ORDER: MoodId[] = ["calm", "focus", "dreamy", "chaos"];
