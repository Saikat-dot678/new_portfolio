"use client";

import { useEffect, useRef } from "react";

export interface CanvasFrame {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  /** Seconds since the animation started. */
  time: number;
  /** Pointer position in CSS pixels, or null when the pointer is elsewhere. */
  pointer: { x: number; y: number } | null;
}

/**
 * Drives a canvas render loop with the performance guarantees the site needs:
 * - Renders at devicePixelRatio (capped at 2) and follows element resizes.
 * - Pauses when the canvas is off-screen or the tab is hidden.
 * - With prefers-reduced-motion, renders a single static frame instead of looping.
 * - Cleans everything up on unmount.
 */
export function useCanvasAnimation(draw: (frame: CanvasFrame) => void) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawRef = useRef(draw);

  useEffect(() => {
    drawRef.current = draw;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let raf = 0;
    let running = false;
    let inView = false;
    let start = performance.now();
    let pausedAt: number | null = null;
    const pointer = { x: 0, y: 0, active: false };

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const renderFrame = (time: number) => {
      drawRef.current({
        ctx,
        width,
        height,
        time,
        pointer: pointer.active ? { x: pointer.x, y: pointer.y } : null,
      });
    };

    const loop = () => {
      if (!running) return;
      renderFrame((performance.now() - start) / 1000);
      raf = requestAnimationFrame(loop);
    };

    const play = () => {
      if (running || !inView || document.hidden) return;
      if (reducedMotion.matches) {
        // Static single frame; no loop.
        resize();
        renderFrame(0);
        return;
      }
      if (pausedAt !== null) {
        start += performance.now() - pausedAt;
        pausedAt = null;
      }
      running = true;
      raf = requestAnimationFrame(loop);
    };

    const pause = () => {
      if (!running) return;
      running = false;
      pausedAt = performance.now();
      cancelAnimationFrame(raf);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) play();
        else pause();
      },
      { threshold: 0.05 },
    );

    const onVisibility = () => (document.hidden ? pause() : play());
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };
    const onMotionChange = () => {
      pause();
      pausedAt = null;
      play();
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (!running) renderFrame(reducedMotion.matches ? 0 : (performance.now() - start) / 1000);
    });

    resize();
    resizeObserver.observe(canvas);
    observer.observe(canvas);
    document.addEventListener("visibilitychange", onVisibility);
    // Pointer tracking on the parent so overlaid content doesn't block it.
    const pointerTarget = canvas.parentElement ?? canvas;
    pointerTarget.addEventListener("pointermove", onPointerMove);
    pointerTarget.addEventListener("pointerleave", onPointerLeave);
    reducedMotion.addEventListener("change", onMotionChange);

    return () => {
      pause();
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      pointerTarget.removeEventListener("pointermove", onPointerMove);
      pointerTarget.removeEventListener("pointerleave", onPointerLeave);
      reducedMotion.removeEventListener("change", onMotionChange);
    };
  }, []);

  return canvasRef;
}
