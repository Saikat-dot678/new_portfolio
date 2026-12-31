"use client";

import { useEffect, useRef } from "react";
import { createKnot } from "./knot-renderer";

export function KnotCanvas({ index, paused, onAvailable }: {
  index: number;
  paused: boolean;
  onAvailable: (value: boolean) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const playback = useRef<(paused: boolean) => void>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const model = createKnot(canvas, index);
    if (!model) {
      canvas.removeAttribute("tabindex");
      onAvailable(false);
      return;
    }
    canvas.tabIndex = 0;
    let pitch = 0.25, yaw = -0.24, phase = 0;
    let pointer: { id: number; x: number; y: number } | null = null;
    let visible = false, stopped = true, frame = 0, lastTime = 0;
    const paint = () => model.draw(
      pitch + .23 * Math.sin(phase),
      yaw + .32 * Math.sin(phase * .65),
      -.39 + .35 * Math.sin(phase * .42),
    );
    const animate = (now: number) => {
      if (now - lastTime >= 1000 / 32) {
        const delta = Math.min(60, now - lastTime);
        lastTime = now;
        phase += delta * 0.00026;
        paint();
      }
      frame = requestAnimationFrame(animate);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (!stopped && visible && !document.hidden && !pointer && !lost) {
        lastTime = performance.now();
        frame = requestAnimationFrame(animate);
      }
    };
    let lost = false;
    const onLost = () => {
      lost = true;
      canvas.removeAttribute("tabindex");
      canvas.style.opacity = "0";
      onAvailable(false);
      sync();
    };
    playback.current = (pause) => { stopped = pause; sync(); };
    const resize = () => {
      const size = Math.min(1500, Math.round(canvas.clientWidth * Math.min(2, window.devicePixelRatio * 1.4)));
      if (!size) return;
      if (canvas.width !== size) canvas.width = canvas.height = size;
      paint();
      canvas.style.opacity = "1";
    };
    const inView = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const observer = new ResizeObserver(resize);
    const down = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return;
      canvas.setPointerCapture(event.pointerId);
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
      sync();
    };
    const move = (event: PointerEvent) => {
      if (lost || !pointer || event.pointerId !== pointer.id) return;
      const scale = Math.PI / canvas.clientWidth;
      yaw += (event.clientX - pointer.x) * scale;
      pitch += (event.clientY - pointer.y) * scale;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      paint();
    };
    const up = () => { pointer = null; sync(); };
    const rotate = (event: KeyboardEvent) => {
      switch (event.key) {
        case "ArrowLeft": yaw -= 0.15; break;
        case "ArrowRight": yaw += 0.15; break;
        case "ArrowUp": pitch -= 0.15; break;
        case "ArrowDown": pitch += 0.15; break;
        default: return;
      }
      event.preventDefault();
      paint();
    };

    resize();
    onAvailable(true);
    inView.observe(canvas);
    observer.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("lostpointercapture", up);
    canvas.addEventListener("keydown", rotate);
    canvas.addEventListener("webglcontextlost", onLost);
    return () => {
      cancelAnimationFrame(frame);
      inView.disconnect();
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("lostpointercapture", up);
      canvas.removeEventListener("keydown", rotate);
      canvas.removeEventListener("webglcontextlost", onLost);
      playback.current = null;
      model.dispose();
    };
  }, [index, onAvailable]);

  useEffect(() => playback.current?.(paused), [paused, index]);

  return <canvas ref={ref} tabIndex={0} aria-label="Rotate the knot by dragging or using the arrow keys" />;
}
