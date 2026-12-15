"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import type { SiteContent } from "@/types/store";

interface HeroSectionProps {
  content: SiteContent;
  onAskSize: () => void;
}

export function HeroSection({ content, onAskSize }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-hero-reveal]",
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
      gsap.fromTo(
        "[data-hero-image]",
        { opacity: 0.85, scale: 1.02 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.8,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-[var(--hairline)] bg-[var(--bg-page)]"
    >
      <div className="relative mx-auto min-h-[580px] max-w-[1440px] lg:min-h-[680px]">
        {/* Editorial Studio Scene — Subject on right, calm limestone space on left */}
        <div className="absolute inset-0 overflow-hidden">
          <img
            data-hero-image
            src="/images/hero-editorial.jpg"
            alt="Модель в льняном тренче натурального оттенка индиго от ателье NAQSH"
            className="h-full w-full object-cover object-[76%_20%] sm:object-[72%_20%] lg:object-right"
          />
          {/* Subtle limestone wash on mobile & bottom seam blend into page color */}
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#f5f5f2]/92 via-[#f5f5f2]/72 to-transparent lg:from-[#f5f5f2]/65 lg:via-transparent lg:to-transparent"
            aria-hidden="true"
          />
          <div
            className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[var(--bg-page)] to-transparent"
            aria-hidden="true"
          />
        </div>

        {/* Calm left optical block */}
        <div className="relative z-10 flex min-h-[580px] flex-col justify-center px-6 py-20 lg:min-h-[680px] lg:max-w-[660px] lg:px-8 lg:py-24">
          <p
            data-hero-reveal
            className="mb-4 inline-flex w-fit items-center gap-2 font-mono text-[12px] text-[var(--ink-secondary)]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-indigo)]" />
            <span>{content.season_label}</span>
          </p>

          <h1
            data-hero-reveal
            data-testid="hero-title"
            className="font-display text-[42px] font-normal leading-[1.04] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[56px] lg:text-[68px]"
          >
            {content.hero_title}
          </h1>

          <p
            data-hero-reveal
            className="mt-6 max-w-[34rem] text-[16px] leading-[1.6] text-[var(--ink-secondary)] sm:text-[18px]"
          >
            {content.hero_subtitle}
          </p>

          <div
            data-hero-reveal
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <a
              href="#catalog"
              className="inline-flex h-12 items-center justify-center rounded-[8px] bg-[var(--ink-primary)] px-6 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-indigo)] active:scale-[0.98]"
            >
              {content.hero_cta_primary}
            </a>

            <button
              type="button"
              onClick={onAskSize}
              className="inline-flex h-12 items-center justify-center rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)]/90 px-6 text-[14px] font-medium text-[var(--ink-primary)] transition-colors duration-150 hover:bg-[var(--bg-raised)] active:scale-[0.98]"
            >
              {content.hero_cta_secondary}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
