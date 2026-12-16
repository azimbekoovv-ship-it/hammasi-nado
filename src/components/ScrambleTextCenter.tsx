"use client";

import { useEffect, useRef } from "react";

const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789/·—";

interface ScrambleTextCenterProps {
  text: string;
  /** Delay before characters start resolving (ms) */
  startDelayMs?: number;
  /** Stagger step outward from the center character (ms) */
  staggerMs?: number;
  /** How often scrambled characters shuffle (ms) */
  tickMs?: number;
  /** Increment to replay the scramble animation */
  replayKey?: number;
  className?: string;
  onComplete?: () => void;
}

/**
 * High-performance center-out stagger scramble reveal inspired by
 * motion.dev/examples/vue-scramble-text-stagger-center.
 * Updates character DOM nodes directly in requestAnimationFrame with zero React re-renders.
 */
export function ScrambleTextCenter({
  text,
  startDelayMs = 260,
  staggerMs = 70,
  tickMs = 38,
  replayKey = 0,
  className = "",
  onComplete,
}: ScrambleTextCenterProps) {
  const charRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const chars = Array.from(text);
    const total = chars.length;
    if (total === 0) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced) {
      chars.forEach((ch, idx) => {
        const el = charRefs.current[idx];
        if (!el) return;
        el.textContent = ch === " " ? "\u00A0" : ch;
        el.dataset.resolved = "true";
      });
      onCompleteRef.current?.();
      return;
    }

    const centerIndex = (total - 1) / 2;
    const resolveTimes = chars.map((_, idx) => {
      const distFromCenter = Math.abs(idx - centerIndex);
      return startDelayMs + distFromCenter * staggerMs;
    });
    const maxTime = Math.max(...resolveTimes);

    // Initialize scrambled state
    chars.forEach((ch, idx) => {
      const el = charRefs.current[idx];
      if (!el) return;
      if (ch === " ") {
        el.textContent = "\u00A0";
        el.dataset.resolved = "true";
      } else {
        el.textContent =
          SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        el.dataset.resolved = "false";
      }
    });

    let rafId = 0;
    let startTime = 0;
    let lastTick = 0;
    let finished = false;

    const frame = (now: number) => {
      if (!startTime) {
        startTime = now;
        lastTick = now;
      }

      const elapsed = now - startTime;
      const shouldShuffle = now - lastTick >= tickMs;
      if (shouldShuffle) {
        lastTick = now;
      }

      let allResolved = true;

      for (let i = 0; i < total; i++) {
        const ch = chars[i];
        const el = charRefs.current[i];
        if (!el || ch === " ") continue;

        if (elapsed >= resolveTimes[i]) {
          if (el.dataset.resolved !== "true") {
            el.textContent = ch;
            el.dataset.resolved = "true";
          }
        } else {
          allResolved = false;
          if (shouldShuffle) {
            el.textContent =
              SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
          }
        }
      }

      if (allResolved || elapsed >= maxTime + tickMs) {
        // Ensure final text is exact
        for (let i = 0; i < total; i++) {
          const el = charRefs.current[i];
          if (!el) continue;
          el.textContent = chars[i] === " " ? "\u00A0" : chars[i];
          el.dataset.resolved = "true";
        }
        if (!finished) {
          finished = true;
          onCompleteRef.current?.();
        }
        return;
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [text, startDelayMs, staggerMs, tickMs, replayKey]);

  const chars = Array.from(text);

  return (
    <span className={className} aria-label={text}>
      {chars.map((ch, idx) => (
        <span
          key={`${idx}-${ch}`}
          ref={(el) => {
            charRefs.current[idx] = el;
          }}
          data-resolved="false"
          aria-hidden="true"
          className="inline-block transition-colors duration-200 data-[resolved=false]:text-[var(--ink-muted)] data-[resolved=true]:text-[var(--ink-primary)]"
        >
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </span>
  );
}
