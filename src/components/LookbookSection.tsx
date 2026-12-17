"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Layers, Lock, RotateCcw, Ruler } from "lucide-react";
import type { SiteContent } from "@/types/store";

gsap.registerPlugin(ScrollTrigger);

interface LookbookSectionProps {
  content: SiteContent;
  onAskSize?: () => void;
}

export function LookbookSection({ content, onAskSize }: LookbookSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-atelier-block]",
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 82%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const utilities = [
    {
      icon: Ruler,
      label: "Гид по размерам",
      action: onAskSize,
    },
    {
      icon: RotateCcw,
      label: "Обмен 14 дней",
    },
    {
      icon: Layers,
      label: "Натуральные ткани",
    },
    {
      icon: Lock,
      label: "Payme · Click · Uzcard",
    },
  ];

  return (
    <section id="atelier" ref={sectionRef} className="scroll-mt-24 bg-[#d6d6d6] text-[#0a0a0a]">
      {/* Editorial Split Banner ("BUILT FOR THE IN-BETWEEN") */}
      <div className="relative mx-auto grid max-w-[1440px] grid-cols-1 items-center overflow-hidden lg:min-h-[500px] lg:grid-cols-12">
        <div
          data-atelier-block
          className="relative z-10 px-5 py-14 sm:py-16 lg:col-span-6 lg:px-10 lg:py-20"
        >
          <h2 className="font-display text-[32px] font-extrabold uppercase leading-[1.04] tracking-[-0.02em] text-[#0a0a0a] sm:text-[44px] lg:text-[50px]">
            {content.about_title}
          </h2>
          <p className="mt-4 max-w-[460px] text-[15px] leading-[1.6] text-[#2b2b2b]">
            {content.about_body}
          </p>
          <div className="mt-7">
            <a
              href="#catalog"
              className="inline-flex h-11 items-center justify-center bg-[#6b1d2a] px-7 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-colors duration-150 hover:bg-[#4a121c] active:scale-[0.98]"
            >
              Смотреть подборку
            </a>
          </div>
        </div>

        <div
          data-atelier-block
          className="relative h-[420px] w-full overflow-hidden bg-[#d6d6d6] sm:h-[480px] lg:col-span-6 lg:h-[540px]"
        >
          <img
            src="/images/editorial-female-portrait.jpg"
            alt={`Женская коллекция ${content.brand_name}`}
            loading="lazy"
            style={{
              WebkitMaskImage:
                "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
              maskImage:
                "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
            }}
            className="h-full w-full object-contain object-bottom"
          />
        </div>
      </div>

      {/* 4-Column Feature Utility Strip */}
      <div className="border-y border-black/10 bg-[#efefef]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-y divide-black/10 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {utilities.map((item) => {
            const Icon = item.icon;
            const inner = (
              <div className="flex h-16 items-center justify-center gap-2.5 px-4 text-[#0a0a0a]">
                <Icon
                  className="h-[18px] w-[18px] shrink-0 text-[#6b1d2a]"
                  strokeWidth={1.5}
                />
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                  {item.label}
                </span>
              </div>
            );

            if (item.action) {
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="w-full transition-colors duration-150 hover:bg-black/[0.04]"
                >
                  {inner}
                </button>
              );
            }

            return <div key={item.label}>{inner}</div>;
          })}
        </div>
      </div>
    </section>
  );
}
