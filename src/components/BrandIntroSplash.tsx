"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrambleTextCenter } from "@/components/ScrambleTextCenter";

interface BrandIntroSplashProps {
  brandName: string;
}

export function BrandIntroSplash({ brandName }: BrandIntroSplashProps) {
  const [done, setDone] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const skipIntro = useCallback(() => {
    if (!stageRef.current) {
      setDone(true);
      return;
    }
    tlRef.current?.kill();
    stageRef.current.style.pointerEvents = "none";
    gsap.to(stageRef.current, {
      scale: 1.5,
      opacity: 0,
      duration: 0.35,
      ease: "power2.out",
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

    if (!stageRef.current || !textRef.current) return;

    const stage = stageRef.current;
    const textEl = textRef.current;

    // Scale the entire splash stage (background + architectural frame + Hammasi Nado)
    // as ONE single unified layer along one continuous power3.in curve.
    const tl = gsap.timeline({
      onComplete: () => setDone(true),
    });

    tl.fromTo(
      textEl,
      { opacity: 0 },
      { opacity: 1, duration: 0.32, ease: "power2.out" },
      0
    )
      .fromTo(
        stage,
        { scale: 1 },
        { scale: 1.55, duration: 2.15, ease: "power3.in" },
        0
      )
      .add(() => {
        stage.style.pointerEvents = "none";
      }, 1.38)
      .to(
        stage,
        { opacity: 0, duration: 0.78, ease: "power2.inOut" },
        1.37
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
    <div className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      {/* Unified zooming layer: background + brand title */}
      <div
        ref={stageRef}
        data-testid="brand-intro-splash"
        onClick={skipIntro}
        role="status"
        aria-live="polite"
        className="pointer-events-auto relative flex h-full w-full origin-center cursor-pointer items-center justify-center bg-[#e4e4e4] px-6 will-change-transform select-none"
      >
        {/* Subtle monochrome studio backdrop so the background zoom melts straight into the monochrome hero */}
        <img
          src="/images/editorial-portrait.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top grayscale opacity-[0.16]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#e4e4e4]/75"
        />

        {/* Brand name moving in exact lockstep with the background */}
        <div
          ref={textRef}
          className="relative z-10 px-3 text-center font-brand text-[46px] font-normal italic leading-[1.15] tracking-[0.01em] sm:text-[72px] lg:text-[92px]"
        >
          <ScrambleTextCenter
            text={brandName}
            startDelayMs={180}
            staggerMs={65}
            tickMs={34}
          />
        </div>
      </div>
    </div>
  );
}
