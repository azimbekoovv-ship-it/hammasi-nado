"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ScrambleTextCenter } from "@/components/ScrambleTextCenter";

interface BrandIntroSplashProps {
  brandName: string;
  brandShortName: string;
  seasonLabel: string;
}

export function BrandIntroSplash({
  brandName,
  brandShortName,
  seasonLabel,
}: BrandIntroSplashProps) {
  const [visible, setVisible] = useState(true);
  const [decoded, setDecoded] = useState(false);

  const dismiss = useCallback(() => {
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
        setVisible(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    // Safety fallback timeout so intro never lingers
    const safety = setTimeout(() => setVisible(false), 2600);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      clearTimeout(safety);
    };
  }, []);

  const handleDecodeComplete = useCallback(() => {
    setDecoded(true);
    setTimeout(() => {
      setVisible(false);
    }, 480);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          data-testid="brand-intro-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          onClick={dismiss}
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-[60] flex cursor-pointer flex-col items-center justify-center bg-[var(--bg-page)] px-6 select-none"
        >
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center text-center"
          >
            {/* Short monogram badge */}
            <span className="inline-flex h-8 min-w-[36px] items-center justify-center rounded-[6px] bg-[var(--accent-indigo)] px-2 font-mono text-[12px] font-medium tracking-[0.06em] text-white">
              {brandShortName}
            </span>

            {/* Center-staggered Scramble Text in Molle */}
            <div className="mt-6 px-3 font-brand text-[42px] font-normal italic leading-[1.15] tracking-[0.01em] sm:text-[68px] lg:text-[84px]">
              <ScrambleTextCenter
                text={brandName}
                startDelayMs={260}
                staggerMs={75}
                tickMs={36}
                onComplete={handleDecodeComplete}
              />
            </div>

            {/* Center-out expanding indigo hairline */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0.4 }}
              animate={{ scaleX: decoded ? 1 : 0.72, opacity: 1 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 h-[1px] w-48 origin-center bg-[var(--accent-indigo)]/45 sm:w-64"
            />

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: decoded ? 1 : 0.45 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 font-mono text-[12px] text-[var(--ink-muted)]"
            >
              {seasonLabel}
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
