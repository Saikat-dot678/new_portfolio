"use client";

import { useCanvasAnimation, type CanvasFrame } from "@/lib/use-canvas-animation";

type Vec3 = [number, number, number];

/**
 * A Bloch sphere rendered with plain 2D canvas and hand-rolled 3D projection:
 * wireframe sphere, |0⟩/|1⟩ poles, equator, and a precessing state vector.
 * The view tilts subtly toward the pointer. No WebGL required.
 */
export function BlochSphere() {
  const canvasRef = useCanvasAnimation(({ ctx, width, height, time, pointer }: CanvasFrame) => {
    ctx.clearRect(0, 0, width, height);
    const cx = width / 2;
    const cy = height / 2;
    const R = Math.min(width, height) * 0.36;
    if (R < 20) return;

    // View rotation: slow yaw plus pointer-driven tilt.
    const targetTiltX = pointer ? ((pointer.y - cy) / height) * 0.5 : 0;
    const targetTiltY = pointer ? ((pointer.x - cx) / width) * 0.7 : 0;
    const yaw = time * 0.22 + targetTiltY;
    const pitch = -0.42 + targetTiltX;

    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const cosP = Math.cos(pitch);
    const sinP = Math.sin(pitch);

    const project = ([x, y, z]: Vec3): { sx: number; sy: number; depth: number } => {
      // Yaw around vertical axis, then pitch toward the viewer.
      const x1 = x * cosY + z * sinY;
      const z1 = -x * sinY + z * cosY;
      const y2 = y * cosP - z1 * sinP;
      const z2 = y * sinP + z1 * cosP;
      return { sx: cx + x1 * R, sy: cy - y2 * R, depth: z2 };
    };

    const stroke = (points: Vec3[], color: string, widthPx = 1) => {
      ctx.lineWidth = widthPx;
      ctx.strokeStyle = color;
      ctx.beginPath();
      points.forEach((pt, i) => {
        const { sx, sy } = project(pt);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.stroke();
    };

    const circle = (fn: (a: number) => Vec3, color: string, widthPx = 1) => {
      const pts: Vec3[] = [];
      for (let i = 0; i <= 72; i++) {
        pts.push(fn((i / 72) * Math.PI * 2));
      }
      stroke(pts, color, widthPx);
    };

    const wire = "rgba(148, 163, 184, 0.18)";

    // Longitude circles.
    for (const phi of [0, Math.PI / 3, (2 * Math.PI) / 3]) {
      circle((a) => [Math.cos(a) * Math.cos(phi), Math.sin(a), Math.cos(a) * Math.sin(phi)], wire);
    }
    // Latitude circles.
    for (const lat of [-0.55, 0, 0.55]) {
      const r = Math.cos(Math.asin(lat));
      circle(
        (a) => [Math.cos(a) * r, lat, Math.sin(a) * r],
        lat === 0 ? "rgba(167, 139, 250, 0.35)" : wire,
        lat === 0 ? 1.4 : 1,
      );
    }

    // Outline.
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = "rgba(148, 163, 184, 0.3)";
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    // Axes through the poles.
    stroke([[0, -1.18, 0], [0, 1.18, 0]], "rgba(148, 163, 184, 0.25)");

    // State vector |ψ⟩ precessing around the z-axis at fixed polar angle.
    const theta = 1.02 + Math.sin(time * 0.35) * 0.12;
    const phi = time * 0.9;
    const state: Vec3 = [Math.sin(theta) * Math.cos(phi), Math.cos(theta), Math.sin(theta) * Math.sin(phi)];
    const tip = project(state);

    // Precession trail.
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(63, 214, 238, 0.22)";
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const trailPhi = phi - (i / 40) * 1.6;
      const p = project([Math.sin(theta) * Math.cos(trailPhi), Math.cos(theta), Math.sin(theta) * Math.sin(trailPhi)]);
      if (i === 0) ctx.moveTo(p.sx, p.sy);
      else ctx.lineTo(p.sx, p.sy);
    }
    ctx.stroke();

    // Vector.
    const origin = project([0, 0, 0]);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = "rgba(63, 214, 238, 0.9)";
    ctx.beginPath();
    ctx.moveTo(origin.sx, origin.sy);
    ctx.lineTo(tip.sx, tip.sy);
    ctx.stroke();

    // Tip glow.
    const glow = ctx.createRadialGradient(tip.sx, tip.sy, 0, tip.sx, tip.sy, 12);
    glow.addColorStop(0, "rgba(63, 214, 238, 0.85)");
    glow.addColorStop(1, "rgba(63, 214, 238, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(tip.sx, tip.sy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#bdf1fa";
    ctx.beginPath();
    ctx.arc(tip.sx, tip.sy, 2.4, 0, Math.PI * 2);
    ctx.fill();

    // Pole labels.
    ctx.font = "11px var(--font-jetbrains), monospace";
    ctx.fillStyle = "rgba(166, 180, 200, 0.85)";
    ctx.textAlign = "center";
    const top = project([0, 1.3, 0]);
    const bottom = project([0, -1.3, 0]);
    ctx.fillText("|0⟩", top.sx, top.sy);
    ctx.fillText("|1⟩", bottom.sx, bottom.sy);
  });

  return <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />;
}
