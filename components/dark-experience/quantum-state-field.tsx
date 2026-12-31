"use client";

import { useCanvasAnimation, type CanvasFrame } from "@/lib/use-canvas-animation";

function ellipsePoint(cx: number, cy: number, rx: number, ry: number, angle: number, rotation = 0) {
  const x = Math.cos(angle) * rx;
  const y = Math.sin(angle) * ry;
  return {
    x: cx + x * Math.cos(rotation) - y * Math.sin(rotation),
    y: cy + x * Math.sin(rotation) + y * Math.cos(rotation),
  };
}

/**
 * The hero's quantum-state portrait, drawn for a bounded square-ish figure:
 * Bloch-orbit geometry, quiet interference contours, a precessing state
 * vector, and orbiting probability nodes. Pointer position shifts the phase.
 * Runs through useCanvasAnimation: DPR-capped, paused off-screen and in
 * hidden tabs, single static frame under reduced motion.
 */
export function QuantumStateField() {
  const canvasRef = useCanvasAnimation(({ ctx, width, height, time, pointer }: CanvasFrame) => {
    ctx.clearRect(0, 0, width, height);
    if (width < 20 || height < 20) return;

    const cx = width * 0.5;
    const cy = height * 0.485;
    const radius = Math.min(width, height) * 0.34;
    const pointerPhase = pointer ? ((pointer.x / width - 0.5) + (pointer.y / height - 0.5)) * 0.55 : 0;
    const phase = time * 0.18 + pointerPhase;

    // Interference contours behind the sphere.
    const contourCount = 9;
    for (let band = -contourCount; band <= contourCount; band++) {
      ctx.beginPath();
      const baseY = cy + band * ((radius * 1.6) / contourCount);
      for (let step = 0; step <= 64; step++) {
        const x = cx - radius * 1.45 + (step / 64) * radius * 2.9;
        const distance = (x - cx) / radius;
        const envelope = Math.exp(-distance * distance * 0.55);
        const y = baseY + Math.sin(distance * 3.4 + phase * 2.2 + band * 0.28) * radius * 0.045 * envelope;
        if (step === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = band % 3 === 0 ? "rgba(159, 155, 255, .13)" : "rgba(95, 224, 239, .065)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    // A softly lit sphere and stationary latitude lines keep the moving
    // vector legible even when the animation is paused.
    const sphere = ctx.createRadialGradient(
      cx + radius * 0.42, cy - radius * 0.6, 0, cx, cy, radius,
    );
    sphere.addColorStop(0, "rgba(82, 228, 255, .29)");
    sphere.addColorStop(0.5, "rgba(43, 109, 184, .13)");
    sphere.addColorStop(0.94, "rgba(94, 88, 220, .19)");
    sphere.addColorStop(1, "rgba(138, 191, 255, .32)");
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = sphere;
    ctx.fill();

    ctx.lineWidth = 0.8;
    ctx.strokeStyle = "rgba(166, 222, 255, .16)";
    for (const latitude of [-60, -40, -20, 20, 40, 60]) {
      const angle = latitude * Math.PI / 180;
      const rx = radius * Math.cos(angle);
      ctx.beginPath();
      ctx.ellipse(cx, cy + radius * Math.sin(angle) * 0.957, rx, rx * 0.29, 0, 0, 2 * Math.PI);
      ctx.stroke();
    }

    // Bloch-orbit geometry.
    const orbits = [
      { rx: radius, ry: radius * 0.29, rotation: 0 },
      { rx: radius, ry: radius * 0.29, rotation: Math.PI / 2.75 },
      { rx: radius, ry: radius * 0.29, rotation: -Math.PI / 2.75 },
    ];
    for (const [index, orbit] of orbits.entries()) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, orbit.rx, orbit.ry, orbit.rotation, 0, 2 * Math.PI);
      ctx.strokeStyle = index === 0 ? "rgba(126, 232, 248, .7)" : "rgba(179, 175, 255, .55)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(157, 235, 248, .51)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // State vector.
    const vectorAngle = -0.82 + Math.sin(phase * 1.4) * 0.12;
    const vx = cx + Math.cos(vectorAngle) * radius * 0.82;
    const vy = cy + Math.sin(vectorAngle) * radius * 0.82;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(vx, vy);
    ctx.strokeStyle = "rgba(199, 247, 255, .85)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(vx, vy, 4, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(212, 250, 255, .95)";
    ctx.shadowColor = "rgba(95, 224, 239, .8)";
    ctx.shadowBlur = 14;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Orbiting probability nodes.
    const orbitingNodes = 9;
    for (let i = 0; i < orbitingNodes; i++) {
      const angle = (i / orbitingNodes) * Math.PI * 2 + phase * (i % 2 ? -0.65 : 0.5);
      const orbit = i % 3;
      const point = ellipsePoint(
        cx,
        cy,
        radius * (0.68 + (i % 4) * 0.08),
        radius * (0.18 + orbit * 0.06),
        angle,
        orbits[orbit].rotation,
      );
      const alpha = 0.3 + ((Math.sin(angle * 2) + 1) / 2) * 0.4;
      ctx.beginPath();
      ctx.arc(point.x, point.y, i % 4 === 0 ? 2.2 : 1.4, 0, Math.PI * 2);
      ctx.fillStyle = i % 3 === 0 ? `rgba(159, 155, 255, ${alpha})` : `rgba(95, 224, 239, ${alpha})`;
      ctx.fill();
    }

    // Pole labels (decorative; the figure caption carries the meaning).
    ctx.fillStyle = "rgba(192, 218, 245, .88)";
    ctx.font = "12px ui-monospace, SFMono-Regular, Consolas, monospace";
    ctx.fillText("|0⟩", cx - 9, cy - radius - 12);
    ctx.fillText("|1⟩", cx - 9, cy + radius + 20);
    ctx.fillStyle = "rgba(171, 243, 255, .95)";
    ctx.fillText("|ψ⟩", vx + 10, vy - 8);
  });

  return <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />;
}
