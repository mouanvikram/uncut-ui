"use client";

import { useEffect, useRef } from "react";
import { twMerge } from "tailwind-merge";

export type DottedCardProps = {
  className?: string;
};

const cellSize = 13;

// Deterministic per-cell variation so the pattern does not change on resize.
function hash(col: number, row: number) {
  const value = Math.sin(col * 127.1 + row * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function glyphFor(intensity: number, variation: number) {
  if (intensity > 0.72) return "%";
  if (intensity > 0.55) return variation > 0.5 ? "0" : "%";
  if (intensity > 0.38) return variation > 0.5 ? "x" : "+";
  if (intensity > 0.22) return "+";
  return "·";
}

export function DottedCard({ className }: DottedCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvasElement = canvasRef.current;
    if (!canvasElement) return;
    const canvas: HTMLCanvasElement = canvasElement;
    const context = canvas.getContext("2d");
    if (!context) return;
    const ctx: CanvasRenderingContext2D = context;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let animationFrame = 0;
    let looping = false;
    let visible = true;
    let currentTime = 0;

    function resize() {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) return false;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(width * pixelRatio) || canvas.height !== Math.round(height * pixelRatio)) {
        canvas.width = Math.round(width * pixelRatio);
        canvas.height = Math.round(height * pixelRatio);
        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      }
      return true;
    }

    function draw(timeMs: number) {
      if (!resize()) return;
      currentTime = timeMs;
      const { clientWidth: width, clientHeight: height } = canvas;
      const time = timeMs / 1000;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#d4d4d4";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      let row = 0;
      for (let y = cellSize / 2; y < height; y += cellSize, row++) {
        let col = 0;
        for (let x = cellSize / 2; x < width; x += cellSize, col++) {
          // Shade waves travel across the glyphs over time.
          const wave1 = Math.sin(x * 0.018 + Math.sin(y * 0.022) * 1.6 - time * 0.6);
          const wave2 = Math.sin(y * 0.025 + Math.sin(x * 0.015) * 1.4 - time * 0.45);
          const wave3 = Math.sin((x + y) * 0.008 - time * 0.3);
          const intensity = (wave1 + wave2 + wave3 + 3) / 6;
          const variation = hash(col, row);

          ctx.globalAlpha = 0.06 + intensity * 0.75;
          ctx.font = `${8 + intensity * 6}px ui-monospace, monospace`;
          ctx.fillText(glyphFor(intensity, variation), x, y);
        }
      }
      ctx.globalAlpha = 1;
    }

    function loop(timeMs: number) {
      draw(timeMs);
      if (!reducedMotion && visible) {
        animationFrame = requestAnimationFrame(loop);
      } else {
        looping = false;
      }
    }

    function start() {
      if (looping || reducedMotion || !visible) return;
      looping = true;
      animationFrame = requestAnimationFrame(loop);
    }

    const resizeObserver = new ResizeObserver(() => {
      if (reducedMotion) draw(800);
      else if (!looping) draw(currentTime);
    });
    resizeObserver.observe(canvas);

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else {
          cancelAnimationFrame(animationFrame);
          looping = false;
        }
      },
      { threshold: 0 },
    );
    visibilityObserver.observe(canvas);

    if (reducedMotion) draw(800);
    else start();

    return () => {
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, []);

  return (
    <div
      role="img"
      aria-label="Dark card filled with a percent, zero, cross and plus symbol pattern with moving shades"
      className={twMerge(
        "relative aspect-[4/3] w-full max-w-[600px] overflow-hidden rounded-[var(--radius-xl)] border border-[#262626] bg-[#101010] sm:aspect-[16/9]",
        className,
      )}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
    </div>
  );
}
