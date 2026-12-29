"use client";
import React, { useEffect, useRef } from "react";
import styles from "./GlowParallax.module.css";

export default function GlowParallax() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const handleMove = (e: PointerEvent) => {
      const mouseX = e.clientX / window.innerWidth - 0.5; // -0.5 .. 0.5
      const mouseY = e.clientY / window.innerHeight - 0.5;
      const scale = 1 + Math.max(Math.abs(mouseX), Math.abs(mouseY)) * 0.06;
      el.style.transform = `translate3d(${mouseX * 60}px, ${mouseY * 60}px, 0) scale(${scale})`;
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, []);

  return <div className={styles.fullGlow} ref={ref} aria-hidden="true" />;
}
