import { useEffect, useRef } from "react";
import type { MoodConfig } from "@/data/moods";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  alphaTarget: number;
  alphaSpeed: number;
}

interface GridCell {
  x: number;
  y: number;
  alpha: number;
  pulse: number;
}

interface FloatingOrb {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hue: number;
  alpha: number;
}

interface Props {
  mood: MoodConfig;
}

/**
 * ParticleCanvas — the ambient animated background layer.
 * Each mood gets a different animation type:
 *   waves  → drifting particles + sine wave overlay
 *   grid   → subtle dot grid with ripple pulses (Focus)
 *   orbs   → large blurry floating colour blobs (Dreamy)
 *   glitch → fast chaotic particles with red/orange bursts (Chaos)
 */
export function ParticleCanvas({ mood }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);
  const orbsRef = useRef<FloatingOrb[]>([]);
  const gridRef = useRef<GridCell[]>([]);
  const timeRef = useRef(0);

  /* Parse hex colour to r,g,b */
  function hexToRgb(hex: string) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) }
      : { r: 255, g: 255, b: 255 };
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = (canvas.width = window.innerWidth);
    let H = (canvas.height = window.innerHeight);

    const handleResize = () => {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
      initGrid();
    };
    window.addEventListener("resize", handleResize);

    const rgb = hexToRgb(mood.particleColor);

    /* ─── Particle initialisation ─── */
    function initParticles() {
      particlesRef.current = Array.from({ length: mood.particleCount }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * mood.animSpeed * 0.6,
        vy: (Math.random() - 0.5) * mood.animSpeed * 0.6 - (mood.id === "calm" ? 0.2 : 0),
        radius: Math.random() * 1.8 + 0.4,
        alpha: Math.random() * 0.6 + 0.1,
        alphaTarget: Math.random() * 0.6 + 0.1,
        alphaSpeed: Math.random() * 0.005 + 0.002,
      }));
    }

    /* ─── Grid initialisation (Focus mode) ─── */
    function initGrid() {
      const cols = Math.ceil(W / 50);
      const rows = Math.ceil(H / 50);
      gridRef.current = [];
      for (let r = 0; r <= rows; r++) {
        for (let c = 0; c <= cols; c++) {
          gridRef.current.push({ x: c * 50, y: r * 50, alpha: 0.08, pulse: 0 });
        }
      }
    }

    /* ─── Orb initialisation (Dreamy mode) ─── */
    function initOrbs() {
      orbsRef.current = Array.from({ length: 8 }, (_, i) => ({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        radius: Math.random() * 120 + 60,
        hue: 280 + i * 15,
        alpha: 0.08 + Math.random() * 0.06,
      }));
    }

    initParticles();
    initGrid();
    initOrbs();

    /* ─── Draw waves (Calm) ─── */
    function drawWaves(t: number) {
      const waveRgb = hexToRgb(mood.accent);
      for (let w = 0; w < 3; w++) {
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 8) {
          const y =
            H * 0.72 +
            Math.sin(x * 0.005 + t * 0.3 + w * 2.1) * 30 * (1 - w * 0.2) +
            Math.sin(x * 0.012 + t * 0.5) * 15 +
            Math.cos(x * 0.003 + t * 0.2 + w) * 20;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fillStyle = `rgba(${waveRgb.r},${waveRgb.g},${waveRgb.b},${0.03 - w * 0.008})`;
        ctx.fill();
      }
    }

    /* ─── Draw grid (Focus) ─── */
    function drawGrid(t: number) {
      const gridRgb = hexToRgb(mood.accent);
      /* Random occasional pulse */
      if (Math.random() < 0.015) {
        const randomCell = gridRef.current[Math.floor(Math.random() * gridRef.current.length)];
        if (randomCell) randomCell.pulse = 1;
      }
      gridRef.current.forEach((cell) => {
        /* Decay pulse */
        if (cell.pulse > 0) cell.pulse -= 0.02;
        const a = cell.alpha + Math.max(0, cell.pulse) * 0.3;
        ctx.beginPath();
        ctx.arc(cell.x, cell.y, 1.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${gridRgb.r},${gridRgb.g},${gridRgb.b},${a})`;
        ctx.fill();
      });
      /* Horizontal scan line */
      const scanY = ((t * 40) % (H + 20)) - 10;
      const grad = ctx.createLinearGradient(0, scanY - 30, 0, scanY + 30);
      grad.addColorStop(0, "transparent");
      grad.addColorStop(0.5, `rgba(${gridRgb.r},${gridRgb.g},${gridRgb.b},0.06)`);
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.fillRect(0, scanY - 30, W, 60);
    }

    /* ─── Draw orbs (Dreamy) ─── */
    function drawOrbs() {
      orbsRef.current.forEach((orb) => {
        orb.x += orb.vx;
        orb.y += orb.vy;
        if (orb.x < -orb.radius) orb.x = W + orb.radius;
        if (orb.x > W + orb.radius) orb.x = -orb.radius;
        if (orb.y < -orb.radius) orb.y = H + orb.radius;
        if (orb.y > H + orb.radius) orb.y = -orb.radius;

        const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.radius);
        grad.addColorStop(0, `hsla(${orb.hue}, 90%, 70%, ${orb.alpha})`);
        grad.addColorStop(0.5, `hsla(${orb.hue + 30}, 80%, 50%, ${orb.alpha * 0.5})`);
        grad.addColorStop(1, "transparent");
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      });
    }

    /* ─── Draw glitch (Chaos) ─── */
    function drawGlitch(t: number) {
      /* Horizontal glitch bars */
      if (Math.random() < 0.3) {
        const numBars = Math.floor(Math.random() * 4) + 1;
        for (let b = 0; b < numBars; b++) {
          const barY = Math.random() * H;
          const barH = Math.random() * 4 + 1;
          const barX = (Math.random() - 0.5) * 30;
          ctx.fillStyle = `rgba(239, 68, 68, ${Math.random() * 0.15})`;
          ctx.fillRect(barX, barY, W, barH);
        }
      }
      /* Noise overlay */
      const noiseA = Math.sin(t * 3) * 0.03;
      if (noiseA > 0.01) {
        for (let n = 0; n < 80; n++) {
          ctx.fillStyle = `rgba(249,115,22,${Math.random() * 0.12})`;
          ctx.fillRect(Math.random() * W, Math.random() * H, Math.random() * 3 + 1, 1);
        }
      }
    }

    /* ─── Main animation loop ─── */
    function animate() {
      timeRef.current += 0.016 * mood.animSpeed;
      const t = timeRef.current;

      ctx.clearRect(0, 0, W, H);

      /* Draw mood-specific background animations */
      if (mood.canvasType === "waves") drawWaves(t);
      if (mood.canvasType === "grid") drawGrid(t);
      if (mood.canvasType === "orbs") drawOrbs();
      if (mood.canvasType === "glitch") drawGlitch(t);

      /* ─── Particles (all modes) ─── */
      particlesRef.current.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        /* Wrap around screen edges */
        if (p.x < 0) p.x = W;
        if (p.x > W) p.x = 0;
        if (p.y < -10) p.y = H + 10;
        if (p.y > H + 10) p.y = -10;

        /* Slowly breathe opacity */
        if (Math.abs(p.alpha - p.alphaTarget) < p.alphaSpeed) {
          p.alphaTarget = Math.random() * 0.6 + 0.05;
        }
        p.alpha += (p.alphaTarget - p.alpha) * p.alphaSpeed;

        /* Add chaos jitter */
        if (mood.canvasType === "glitch" && Math.random() < 0.05) {
          p.vx += (Math.random() - 0.5) * 0.5;
          p.vy += (Math.random() - 0.5) * 0.5;
          /* Clamp velocity */
          p.vx = Math.max(-3, Math.min(3, p.vx));
          p.vy = Math.max(-3, Math.min(3, p.vy));
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb.r},${rgb.g},${rgb.b},${p.alpha})`;
        ctx.fill();
      });

      frameRef.current = requestAnimationFrame(animate);
    }

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", handleResize);
    };
  }, [mood]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 0 }}
    />
  );
}
