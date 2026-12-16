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
        "[data-hero-wordmark]",
        { opacity: 0.2, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          delay: 0.15,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );
      gsap.fromTo(
        "[data-hero-model]",
        { opacity: 0.3, x: 24 },
        {
          opacity: 1,
          x: 0,
          duration: 0.85,
          delay: 0.2,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );
      gsap.fromTo(
        "[data-hero-reveal]",
        { opacity: 0.25, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.06,
          delay: 0.25,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Split giant wordmark cleanly for monumental background backdrop
  const displayWord =
    content.brand_name.trim().split(/\s+/)[0]?.toUpperCase() || "HAMMASI";

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#e4e4e4] text-[#0a0a0a]"
    >
      <div className="relative mx-auto flex min-h-[600px] max-w-[1440px] flex-col justify-between px-5 pb-10 pt-8 sm:min-h-[680px] lg:min-h-[760px] lg:px-10 lg:pb-12 lg:pt-12">
        {/* Top-left editorial stack (like CITY / UNIFORM — MOVE WITH INTENT) */}
        <div className="relative z-30 max-w-[420px]">
          <p
            data-hero-reveal
            className="text-[11px] font-medium uppercase leading-[1.6] tracking-[0.22em] text-[#0a0a0a]/75"
          >
            ТАШКЕНТ /
            <br />
            УНИФОРМА
          </p>
          <h1
            data-hero-reveal
            data-testid="hero-title"
            className="mt-3 font-display text-[22px] font-extrabold uppercase leading-[1.12] tracking-[0.03em] text-[#0a0a0a] sm:text-[28px]"
          >
            {content.hero_title}
          </h1>
          <p
            data-hero-reveal
            className="mt-2.5 hidden max-w-[320px] text-[13px] leading-[1.5] text-[#404040] sm:block"
          >
            {content.hero_subtitle}
          </p>
        </div>

        {/* LAYER 1 (BACK): Monumental Edge-to-Edge Display Typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 z-10 flex -translate-y-[46%] items-center justify-center overflow-hidden px-2 select-none"
        >
          <span
            data-hero-wordmark
            className="whitespace-nowrap font-display text-[20vw] font-black uppercase leading-none tracking-[-0.04em] text-[#0a0a0a] sm:text-[18vw] lg:text-[17vw] xl:text-[238px]"
          >
            {displayWord}
          </span>
        </div>

        {/* LAYER 2 (FRONT): Striding Monochrome Model Cutout Occluding the Giant Letters */}
        <div className="pointer-events-none absolute inset-0 z-20 flex items-end justify-center overflow-hidden">
          <img
            data-hero-model
            src="/images/hero-model-cutout.png"
            alt={`Модель в монохромном тренче ${content.brand_name}`}
            className="h-[82%] max-h-[680px] w-auto object-contain object-bottom sm:h-[90%] lg:h-[94%]"
          />
        </div>

        {/* Bottom Action Row */}
        <div className="relative z-30 mt-auto flex flex-wrap items-end justify-between gap-4 pt-64 sm:pt-72">
          <div data-hero-reveal className="flex flex-wrap items-center gap-6">
            <a
              href="#catalog"
              className="inline-flex h-11 items-center justify-center bg-[#0a0a0a] px-7 text-[12px] font-semibold uppercase tracking-[0.16em] text-white transition-colors duration-150 hover:bg-[#6b1d2a] active:scale-[0.98]"
            >
              {content.hero_cta_primary}
            </a>

            <button
              type="button"
              onClick={onAskSize}
              className="border-b border-[#0a0a0a] pb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0a0a0a] transition-colors duration-150 hover:border-[#6b1d2a] hover:text-[#6b1d2a]"
            >
              {content.hero_cta_secondary}
            </button>
          </div>

          <a
            href="#catalog"
            data-hero-reveal
            className="inline-flex items-center gap-2 border-b border-[#6b1d2a] pb-1 font-mono text-[11px] uppercase tracking-[0.18em] text-[#6b1d2a] transition-opacity duration-150 hover:opacity-75"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#6b1d2a]" />
            <span>ДРОП 01</span>
          </a>
        </div>
      </div>
    </section>
  );
}
