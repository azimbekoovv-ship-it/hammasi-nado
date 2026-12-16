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
      scale: 1.55,
      opacity: 0,
      duration: 0.35,
      ease: "power2.out",
    });
    gsap.to(overlayRef.current, {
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

    if (!overlayRef.current || !textRef.current) return;

    const overlay = overlayRef.current;
    const textEl = textRef.current;

    // ONE single continuous scale tween (power3.in) from 0.94 -> 1.72 across the entire 2.15s:
    // zero velocity breaks, zero stops, zero jolts — calm drift during scramble/read
    // naturally accelerates into a smooth zoom-through dissolve into the storefront.
    const tl = gsap.timeline({
      onComplete: () => setDone(true),
    });

    // 1. Fade text in gently at the start
    tl.fromTo(
      textEl,
      { opacity: 0 },
      { opacity: 1, duration: 0.35, ease: "power2.out" },
      0
    )
      // 2. ONE uninterrupted scale curve for the entire intro (no second scale tween!)
      .fromTo(
        textEl,
        { scale: 0.94 },
        { scale: 1.72, duration: 2.15, ease: "power3.in" },
        0
      )
      // 3. Release pointer events as the dissolve begins so the site is immediately clickable
      .add(() => {
        overlay.style.pointerEvents = "none";
      }, 1.38)
      // 4. Smooth translucent fade of text + backdrop while scale continues accelerating seamlessly
      .to(
        textEl,
        { opacity: 0, duration: 0.72, ease: "power2.in" },
        1.43
      )
      .to(
        overlay,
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
          startDelayMs={180}
          staggerMs={65}
          tickMs={34}
        />
      </div>
    </div>
  );
}
