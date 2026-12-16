"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ScrambleTextCenter } from "@/components/ScrambleTextCenter";

type SplashPhase = "scrambling" | "holding" | "exiting" | "done";

interface BrandIntroSplashProps {
  brandName: string;
}

export function BrandIntroSplash({ brandName }: BrandIntroSplashProps) {
  const [phase, setPhase] = useState<SplashPhase>("scrambling");
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (exitTimerRef.current) {
      clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
  }, []);

  const startZoomExit = useCallback(() => {
    clearTimers();
    setPhase((prev) => {
      if (prev === "exiting" || prev === "done") return prev;
      return "exiting";
    });
    exitTimerRef.current = setTimeout(() => {
      setPhase("done");
    }, 760);
  }, [clearTimers]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      const t = setTimeout(() => setPhase("done"), 0);
      return () => clearTimeout(t);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        startZoomExit();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    // Safety fallback well after scramble + hold + zoom exit
    const safety = setTimeout(() => setPhase("done"), 6200);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      clearTimeout(safety);
      clearTimers();
    };
  }, [clearTimers, startZoomExit]);

  const handleDecodeComplete = useCallback(() => {
    setPhase((prev) => (prev === "scrambling" ? "holding" : prev));
    // Short 950ms hold with subtle continuous drift before zooming into the storefront
    holdTimerRef.current = setTimeout(() => {
      startZoomExit();
    }, 950);
  }, [startZoomExit]);

  const isHolding = phase === "holding";
  const isExiting = phase === "exiting";

  return (
    <AnimatePresence>
      {phase !== "done" && (
        <motion.div
          data-testid="brand-intro-splash"
          initial={{ opacity: 1 }}
          animate={{ opacity: isExiting ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: isExiting ? 0.68 : 0.25,
            ease: [0.22, 1, 0.36, 1],
          }}
          onClick={startZoomExit}
          role="status"
          aria-live="polite"
          className={`fixed inset-0 z-[60] flex items-center justify-center overflow-hidden bg-[var(--bg-page)] px-6 select-none ${
            isExiting
              ? "pointer-events-none backdrop-blur-[2px]"
              : "cursor-pointer"
          }`}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 6 }}
            animate={
              isExiting
                ? { opacity: 0, scale: 1.65, y: 0 }
                : isHolding
                  ? { opacity: 1, scale: 1.07, y: 0 }
                  : { opacity: 1, scale: 1, y: 0 }
            }
            transition={{
              duration: isExiting ? 0.68 : isHolding ? 0.95 : 0.34,
              ease: isHolding ? "linear" : [0.22, 1, 0.36, 1],
            }}
            className="will-change-transform px-3 text-center font-brand text-[46px] font-normal italic leading-[1.15] tracking-[0.01em] sm:text-[72px] lg:text-[92px]"
          >
            <ScrambleTextCenter
              text={brandName}
              startDelayMs={300}
              staggerMs={80}
              tickMs={38}
              onComplete={handleDecodeComplete}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
