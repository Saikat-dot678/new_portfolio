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
 * A deterministic 2D quantum-state portrait: Bloch-state geometry, phase
 * contours, probability ripples, and paired nodes share one visual system.
 */
export function QuantumStateField() {
  const canvasRef = useCanvasAnimation(({ ctx, width, height, time, pointer }: CanvasFrame) => {
    ctx.clearRect(0, 0, width, height);
    if (width < 20 || height < 20) return;

    const compact = width < 620;
    const cx = compact ? width * 0.58 : width * 0.64;
    const cy = compact ? height * 0.48 : height * 0.47;
    const radius = Math.min(width * (compact ? 0.32 : 0.28), height * 0.36);
    const pointerPhase = pointer ? ((pointer.x / width - 0.5) + (pointer.y / height - 0.5)) * 0.55 : 0;
    const phase = time * 0.18 + pointerPhase;

    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 1.55);
    glow.addColorStop(0, "rgba(82, 224, 244, .105)");
    glow.addColorStop(0.42, "rgba(118, 104, 245, .05)");
    glow.addColorStop(1, "rgba(3, 8, 18, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Phase contours: a quiet interference field running through the sphere.
    const contourCount = compact ? 8 : 13;
    for (let band = -contourCount; band <= contourCount; band++) {
      ctx.beginPath();
      const baseY = cy + band * (radius * 1.72 / contourCount);
      for (let step = 0; step <= 72; step++) {
        const x = cx - radius * 1.65 + (step / 72) * radius * 3.3;
        const distance = (x - cx) / radius;
        const envelope = Math.exp(-distance * distance * 0.55);
        const y = baseY + Math.sin(distance * 3.4 + phase * 2.2 + band * 0.28) * radius * 0.045 * envelope;
        if (step === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = band % 3 === 0 ? "rgba(129, 112, 255, .14)" : "rgba(82, 224, 244, .07)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    // Bloch-state orbit geometry.
    const orbits = [
      { rx: radius, ry: radius * 0.29, rotation: 0 },
      { rx: radius, ry: radius * 0.29, rotation: Math.PI / 2.75 },
      { rx: radius, ry: radius * 0.29, rotation: -Math.PI / 2.75 },
    ];
    for (const [index, orbit] of orbits.entries()) {
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const point = ellipsePoint(cx, cy, orbit.rx, orbit.ry, (i / 100) * Math.PI * 2, orbit.rotation);
        if (i === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
      }
      ctx.strokeStyle = index === 0 ? "rgba(126, 232, 248, .34)" : "rgba(164, 145, 255, .23)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(157, 235, 248, .2)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // State vector and its probability projection.
    const vectorAngle = -0.82 + Math.sin(phase * 1.4) * 0.12;
    const vx = cx + Math.cos(vectorAngle) * radius * 0.82;
    const vy = cy + Math.sin(vectorAngle) * radius * 0.82;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(vx, vy);
    ctx.strokeStyle = "rgba(199, 247, 255, .88)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(vx, vy, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(212, 250, 255, .96)";
    ctx.shadowColor = "rgba(63, 214, 238, .9)";
    ctx.shadowBlur = 16;
    ctx.fill();
    ctx.shadowBlur = 0;

    const orbitingNodes = compact ? 7 : 11;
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
      const alpha = 0.35 + ((Math.sin(angle * 2) + 1) / 2) * 0.45;
      ctx.beginPath();
      ctx.arc(point.x, point.y, i % 4 === 0 ? 2.4 : 1.5, 0, Math.PI * 2);
      ctx.fillStyle = i % 3 === 0 ? `rgba(167, 139, 250, ${alpha})` : `rgba(63, 214, 238, ${alpha})`;
      ctx.fill();
    }

    // Scientific labels are decorative here; equivalent state text is HTML.
    ctx.fillStyle = "rgba(169, 190, 211, .56)";
    ctx.font = `${compact ? 8 : 9}px ui-monospace, SFMono-Regular, Consolas, monospace`;
    ctx.letterSpacing = "1.2px";
    ctx.fillText("|0〉", cx - 8, cy - radius - 12);
    ctx.fillText("|1〉", cx - 8, cy + radius + 18);
    ctx.fillStyle = "rgba(106, 225, 242, .72)";
    ctx.fillText("|ψ〉", vx + 10, vy - 8);
  });

  return <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />;
}
