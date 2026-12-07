"use client";
import { useEffect, useRef } from "react";

export default function InteractiveGrid({
  className = "",
}: {
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const hasFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (prefersReducedMotion || !hasFinePointer) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animationFrameId: number | null = null;
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let targetX = mouseX;
    let targetY = mouseY;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      scheduleDraw();
    };

    const handleMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      scheduleDraw();
    };

    const drawGrid = () => {
      animationFrameId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const gridSize = 50;
      const glowRadius = 250;
      const baseOpacity = 0.05;
      const maxOpacity = 0.4;
      const ease = 0.1;

      mouseX += (targetX - mouseX) * ease;
      mouseY += (targetY - mouseY) * ease;

      ctx.lineWidth = 1;

      for (let x = 0; x <= canvas.width; x += gridSize) {
        for (let y = 0; y <= canvas.height; y += gridSize) {
          const dx = x - mouseX;
          const dy = y - mouseY;
          const distSq = dx * dx + dy * dy;

          let opacity = baseOpacity;
          if (distSq < glowRadius * glowRadius) {
            const glowFactor = 1 - Math.sqrt(distSq) / glowRadius;
            opacity = baseOpacity + glowFactor * (maxOpacity - baseOpacity);
          }

          ctx.strokeStyle = `rgba(59, 130, 246, ${opacity})`;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + 1);
          ctx.stroke();
        }
      }

      if (
        Math.abs(targetX - mouseX) > 0.5 ||
        Math.abs(targetY - mouseY) > 0.5
      ) {
        animationFrameId = requestAnimationFrame(drawGrid);
      }
    };

    const scheduleDraw = () => {
      if (animationFrameId === null) {
        animationFrameId = requestAnimationFrame(drawGrid);
      }
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("mousemove", handleMouseMove);
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`fixed inset-0 z-0 pointer-events-none ${className}`}
    />
  );
}
