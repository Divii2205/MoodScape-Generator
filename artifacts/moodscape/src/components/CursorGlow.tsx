import { useEffect, useRef } from "react";
import type { MoodConfig } from "@/data/moods";

interface Props {
  mood: MoodConfig;
}

/**
 * CursorGlow — replaces the default cursor with an ambient glowing dot.
 * The large soft halo follows the mouse with a lerp (smooth lag).
 * The small precise dot follows more closely.
 */
export function CursorGlow({ mood }: Props) {
  const haloRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const posRef = useRef({ x: -100, y: -100 });
  const haloPos = useRef({ x: -100, y: -100 });
  const frameRef = useRef<number>(0);

  useEffect(() => {
    function onMove(e: MouseEvent) {
      posRef.current = { x: e.clientX, y: e.clientY };
    }
    window.addEventListener("mousemove", onMove);

    /* Smooth halo position with lerp */
    function loop() {
      const lerpFactor = 0.08;
      haloPos.current.x += (posRef.current.x - haloPos.current.x) * lerpFactor;
      haloPos.current.y += (posRef.current.y - haloPos.current.y) * lerpFactor;

      if (haloRef.current) {
        haloRef.current.style.left = `${haloPos.current.x}px`;
        haloRef.current.style.top = `${haloPos.current.y}px`;
      }
      if (dotRef.current) {
        dotRef.current.style.left = `${posRef.current.x}px`;
        dotRef.current.style.top = `${posRef.current.y}px`;
      }
      frameRef.current = requestAnimationFrame(loop);
    }
    frameRef.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(frameRef.current);
    };
  }, []);

  return (
    <>
      {/* Large soft ambient halo */}
      <div
        ref={haloRef}
        className="cursor-glow"
        style={{
          width: 280,
          height: 280,
          marginLeft: -140,
          marginTop: -140,
          background: `radial-gradient(circle, ${mood.orbGlow} 0%, transparent 70%)`,
          transition: "background 1.2s ease",
        }}
      />
      {/* Small precise dot */}
      <div
        ref={dotRef}
        className="cursor-glow"
        style={{
          width: 8,
          height: 8,
          marginLeft: -4,
          marginTop: -4,
          background: mood.accent,
          boxShadow: `0 0 12px ${mood.accent}, 0 0 24px ${mood.accent}`,
          transition: "background 0.8s ease, box-shadow 0.8s ease",
        }}
      />
    </>
  );
}
