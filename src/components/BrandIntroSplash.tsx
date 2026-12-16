"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ScrambleTextCenter } from "@/components/ScrambleTextCenter";

interface BrandIntroSplashProps {
  brandName: string;
}

export function BrandIntroSplash({ brandName }: BrandIntroSplashProps) {
  const [visible, setVisible] = useState(true);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = useCallback(() => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setVisible(false);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      const t = setTimeout(() => setVisible(false), 0);
      return () => clearTimeout(t);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        dismiss();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    // Safety fallback timeout well after scramble (~0.85s) + 2.2s hold
    const safety = setTimeout(() => setVisible(false), 5500);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      clearTimeout(safety);
      if (holdTimerRef.current) {
        clearTimeout(holdTimerRef.current);
      }
    };
  }, [dismiss]);

  const handleDecodeComplete = useCallback(() => {
    // Hold the fully revealed store name clearly for 2.2 seconds so visitors can read it
    holdTimerRef.current = setTimeout(() => {
      setVisible(false);
    }, 2200);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          data-testid="brand-intro-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          onClick={dismiss}
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-[60] flex cursor-pointer items-center justify-center bg-[var(--bg-page)] px-6 select-none"
        >
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="px-3 text-center font-brand text-[46px] font-normal italic leading-[1.15] tracking-[0.01em] sm:text-[72px] lg:text-[92px]"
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
