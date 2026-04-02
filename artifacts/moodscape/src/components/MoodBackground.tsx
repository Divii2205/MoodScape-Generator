import { motion, AnimatePresence } from "framer-motion";
import type { MoodConfig } from "@/data/moods";

interface Props {
  mood: MoodConfig;
}

/**
 * MoodBackground — animated aurora blob layer.
 * Instead of a static gradient, multiple large glowing orbs drift
 * slowly around the screen creating a living, organic atmosphere.
 * Each mood gets its own orb colours and motion patterns.
 */

/* Orb definitions — position, size, animation path per mood */
const ORB_CONFIGS = [
  { x: "15%",  y: "20%",  w: 600, h: 500,  dur: 18, delay: 0   },
  { x: "70%",  y: "60%",  w: 700, h: 600,  dur: 22, delay: 4   },
  { x: "40%",  y: "80%",  w: 500, h: 450,  dur: 16, delay: 8   },
  { x: "80%",  y: "10%",  w: 400, h: 400,  dur: 25, delay: 2   },
  { x: "10%",  y: "70%",  w: 350, h: 380,  dur: 20, delay: 6   },
];

export function MoodBackground({ mood }: Props) {
  return (
    <>
      {/* Deep base — pure dark foundation */}
      <div
        className="fixed inset-0 -z-20"
        style={{ background: mood.gradientFrom }}
      />

      {/* Aurora orbs layer */}
      <AnimatePresence mode="wait">
        <motion.div
          key={mood.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4, ease: "easeInOut" }}
          className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
        >
          {ORB_CONFIGS.map((cfg, i) => {
            /* Alternate accent and secondary colours per orb */
            const color = i % 2 === 0 ? mood.accent : mood.gradientTo;
            const opacity = i === 0 ? 0.38 : i === 1 ? 0.28 : 0.18;

            /* Each orb drifts on a unique path */
            const driftX = (i % 2 === 0 ? 1 : -1) * (30 + i * 15);
            const driftY = (i % 3 === 0 ? 1 : -1) * (25 + i * 10);

            return (
              <motion.div
                key={i}
                className="absolute rounded-full"
                style={{
                  left: cfg.x,
                  top: cfg.y,
                  width: cfg.w,
                  height: cfg.h,
                  marginLeft: -cfg.w / 2,
                  marginTop: -cfg.h / 2,
                  background: `radial-gradient(ellipse at center, ${color} 0%, transparent 70%)`,
                  opacity,
                  filter: "blur(60px)",
                }}
                animate={{
                  x: [0, driftX, -driftX * 0.5, 0],
                  y: [0, driftY * 0.6, -driftY, 0],
                  scale: [1, 1.12, 0.94, 1],
                }}
                transition={{
                  duration: cfg.dur,
                  delay: cfg.delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            );
          })}

          {/* Subtle noise texture grain overlay */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E")`,
              backgroundRepeat: "repeat",
              backgroundSize: "128px 128px",
              opacity: 0.5,
              mixBlendMode: "overlay",
            }}
          />
        </motion.div>
      </AnimatePresence>

      {/* Vignette — dark edges for cinematic depth */}
      <div
        className="fixed inset-0 pointer-events-none -z-10"
        style={{
          background:
            "radial-gradient(ellipse 90% 70% at 50% 50%, transparent 20%, rgba(0,0,0,0.65) 100%)",
        }}
      />

      {/* Bottom horizon glow — mood colour bleeds up from bottom */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`horizon-${mood.id}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 2 }}
          className="fixed bottom-0 left-0 right-0 pointer-events-none -z-10"
          style={{
            height: "35%",
            background: `linear-gradient(to top, ${mood.accent}18, transparent)`,
          }}
        />
      </AnimatePresence>
    </>
  );
}
