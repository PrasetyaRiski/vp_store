"use client";

import { useEffect, useState } from "react";

export default function AnimatedBackground() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isClient, setIsClient] = useState(false);
  const [hasMoved, setHasMoved] = useState(false);

  useEffect(() => {
    setIsClient(true);

    // Initial center position
    setMousePos({
      x: window.innerWidth / 2,
      y: Math.min(window.innerHeight / 2, 400),
    });

    const handleMouseMove = (e: MouseEvent) => {
      setHasMoved(true);
      setMousePos({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#080c14]"
    >
      {/* 1. THREE FLOATING AURORA GLOW ORBS (BREATHING 60 FPS) */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Orb 1: Electric Cyan & Sky Blue */}
        <div
          className="absolute -top-32 left-1/4 h-[520px] w-[520px] sm:h-[650px] sm:w-[650px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-sky-400/25 via-blue-500/25 to-indigo-600/20 blur-[110px] sm:blur-[130px] animate-aurora-1"
        />

        {/* Orb 2: Royal Cobalt & Deep Blue */}
        <div
          className="absolute top-1/4 right-0 h-[480px] w-[480px] sm:h-[620px] sm:w-[620px] translate-x-1/4 rounded-full bg-gradient-to-bl from-blue-600/20 via-indigo-600/25 to-sky-500/20 blur-[110px] sm:blur-[130px] animate-aurora-2"
        />

        {/* Orb 3: Deep Azure & Soft Indigo (Behind Lower Hero) */}
        <div
          className="absolute top-1/2 left-1/3 h-[420px] w-[420px] sm:h-[580px] sm:w-[580px] -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-700/20 via-blue-500/15 to-cyan-400/20 blur-[100px] sm:blur-[120px] animate-aurora-3"
        />
      </div>

      {/* 2. INTERACTIVE MOUSE SPOTLIGHT (Illuminates grid under cursor) */}
      {isClient && (
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            opacity: hasMoved ? 1 : 0.6,
            background: `radial-gradient(600px circle at ${mousePos.x}px ${mousePos.y}px, rgba(56, 189, 248, 0.12), rgba(37, 99, 235, 0.04) 50%, transparent 80%)`,
          }}
        />
      )}

      {/* 3. CYBERNETIC MOVING GRID STREAM (Infinite Subtle Drift) */}
      <div
        className="animated-grid absolute inset-0"
        style={{
          maskImage: "radial-gradient(ellipse 90% 70% at 50% 25%, black 40%, transparent 95%)",
          WebkitMaskImage: "radial-gradient(ellipse 90% 70% at 50% 25%, black 40%, transparent 95%)",
        }}
      />

      {/* 4. TOP HORIZONTAL HORIZON BEAM */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-sky-400/40 to-transparent" />
      <div className="absolute -top-12 left-1/2 h-24 w-3/4 -translate-x-1/2 rounded-full bg-sky-400/15 blur-2xl" />
    </div>
  );
}
