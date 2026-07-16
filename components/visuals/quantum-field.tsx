"use client";

import { useRef } from "react";
import { useCanvasAnimation, type CanvasFrame } from "@/lib/use-canvas-animation";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hue: "cyan" | "violet";
}

/** Deterministic particle field; positions are normalized 0..1 and scaled per frame. */
function createParticles(density: number): Particle[] {
  const count = Math.round(56 * density);
  const list: Particle[] = [];
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < count; i++) {
    list.push({
      x: rand(),
      y: rand(),
      vx: (rand() - 0.5) * 0.012,
      vy: (rand() - 0.5) * 0.012,
      r: 1 + rand() * 1.6,
      hue: rand() > 0.75 ? "violet" : "cyan",
    });
  }
  return list;
}

/**
 * Dark-mode hero backdrop: a drifting field of nodes with proximity
 * "entanglement" links, gently repelled by the pointer.
 * Rendered on 2D canvas — no WebGL dependency, graceful everywhere.
 */
export function QuantumField({ density = 1 }: { density?: number }) {
  // Simulation state lives in a ref and is only touched inside the draw
  // callback (never during render).
  const particlesRef = useRef<Particle[] | null>(null);

  const canvasRef = useCanvasAnimation(({ ctx, width, height, time, pointer }: CanvasFrame) => {
    ctx.clearRect(0, 0, width, height);
    if (width < 10 || height < 10) return;

    particlesRef.current ??= createParticles(density);
    const particles = particlesRef.current;

    const linkDist = Math.min(width, height) * 0.22;

    // Integrate positions (normalized space, wrap at edges).
    for (const p of particles) {
      p.x = (p.x + p.vx * 0.016 + 1) % 1;
      p.y = (p.y + p.vy * 0.016 + 1) % 1;
    }

    const pts = particles.map((p) => {
      let px = p.x * width;
      let py = p.y * height;
      // Slow breathing drift.
      px += Math.sin(time * 0.3 + p.x * 12) * 6;
      py += Math.cos(time * 0.25 + p.y * 10) * 6;
      // Pointer repulsion.
      if (pointer) {
        const dx = px - pointer.x;
        const dy = py - pointer.y;
        const d2 = dx * dx + dy * dy;
        const radius = 130;
        if (d2 < radius * radius && d2 > 0.01) {
          const d = Math.sqrt(d2);
          const force = ((radius - d) / radius) * 22;
          px += (dx / d) * force;
          py += (dy / d) * force;
        }
      }
      return { px, py, p };
    });

    // Links.
    ctx.lineWidth = 1;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i];
        const b = pts[j];
        const dx = a.px - b.px;
        const dy = a.py - b.py;
        const d2 = dx * dx + dy * dy;
        if (d2 < linkDist * linkDist) {
          const alpha = (1 - Math.sqrt(d2) / linkDist) * 0.16;
          ctx.strokeStyle = `rgba(103, 200, 230, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.px, a.py);
          ctx.lineTo(b.px, b.py);
          ctx.stroke();
        }
      }
    }

    // Nodes.
    for (const { px, py, p } of pts) {
      const twinkle = 0.55 + 0.45 * Math.sin(time * 1.4 + p.x * 40);
      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fillStyle =
        p.hue === "violet"
          ? `rgba(167, 139, 250, ${(0.5 * twinkle).toFixed(3)})`
          : `rgba(63, 214, 238, ${(0.6 * twinkle).toFixed(3)})`;
      ctx.fill();
    }
  });

  return <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />;
}
