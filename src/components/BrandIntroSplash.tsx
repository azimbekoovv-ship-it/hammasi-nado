"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrambleTextCenter } from "@/components/ScrambleTextCenter";

interface BrandIntroSplashProps {
  brandName: string;
}

export function BrandIntroSplash({ brandName }: BrandIntroSplashProps) {
  const [done, setDone] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const skipIntro = useCallback(() => {
    if (!overlayRef.current || !textRef.current) {
      setDone(true);
      return;
    }
    tlRef.current?.kill();
    overlayRef.current.style.pointerEvents = "none";
    gsap.to(textRef.current, {
      scale: 1.5,
      opacity: 0,
      duration: 0.35,
      ease: "power2.inOut",
    });
    gsap.to(overlayRef.current, {
      opacity: 0,
      duration: 0.35,
      ease: "power2.inOut",
      onComplete: () => setDone(true),
    });
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      const t = setTimeout(() => setDone(true), 0);
      return () => clearTimeout(t);
    }

    if (!overlayRef.current || !textRef.current) return;

    const overlay = overlayRef.current;
    const textEl = textRef.current;

    // Single uninterrupted timeline:
    // 0.00s - 0.35s : smooth fade-in while center-out scramble starts
    // 0.00s - 1.40s : continuous gentle forward drift (0.95 -> 1.08) across decode & read window
    // 1.40s - 2.18s : seamless acceleration into zoom-through (1.08 -> 1.68) as backdrop becomes translucent & reveals the site
    const tl = gsap.timeline({
      onComplete: () => setDone(true),
    });

    tl.fromTo(
      textEl,
      { opacity: 0, scale: 0.95 },
      { opacity: 1, duration: 0.36, ease: "power2.out" },
      0
    )
      .to(
        textEl,
        { scale: 1.08, duration: 1.4, ease: "sine.in" },
        0
      )
      .add(() => {
        overlay.style.pointerEvents = "none";
      }, 1.38)
      .to(
        textEl,
        {
          scale: 1.68,
          opacity: 0,
          duration: 0.78,
          ease: "power2.inOut",
        },
        1.4
      )
      .to(
        overlay,
        {
          opacity: 0,
          duration: 0.78,
          ease: "power2.inOut",
        },
        1.4
      );

    tlRef.current = tl;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        skipIntro();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      tl.kill();
    };
  }, [skipIntro]);

  if (done) return null;

  return (
    <div
      ref={overlayRef}
      data-testid="brand-intro-splash"
      onClick={skipIntro}
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[60] flex cursor-pointer items-center justify-center overflow-hidden bg-[var(--bg-page)] px-6 select-none"
    >
      <div
        ref={textRef}
        className="will-change-transform px-3 text-center font-brand text-[46px] font-normal italic leading-[1.15] tracking-[0.01em] sm:text-[72px] lg:text-[92px]"
      >
        <ScrambleTextCenter
          text={brandName}
          startDelayMs={220}
          staggerMs={72}
          tickMs={36}
        />
      </div>
    </div>
  );
}
