"use client";

import { useEffect } from "react";

import { BACKGROUND_IMAGE } from "@/lib/defaults";

export function ParallaxBackground() {
  useEffect(() => {
    if (!BACKGROUND_IMAGE) {
      return;
    }

    const root = document.documentElement;

    const update = () => {
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      root.style.setProperty("--scroll-p", p.toFixed(4));
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  if (!BACKGROUND_IMAGE) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_top,_oklch(0.96_0.02_80),_oklch(0.93_0.015_75)_55%,_oklch(0.9_0.02_70))]"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={BACKGROUND_IMAGE} alt="" className="parallax-art" />
      <div className="absolute inset-0 bg-black/5" />
    </div>
  );
}
