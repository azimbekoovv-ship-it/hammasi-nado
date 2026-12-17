"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface CategoryShowcaseStripProps {
  onSelectCategory: (category: string) => void;
}

const SHOWCASE_CATEGORIES = [
  {
    title: "Верхняя одежда",
    category: "Верхняя одежда",
    image: "/images/products/pin-01.jpg",
    alt: "Бежевая укороченная женская куртка с накладными карманами",
  },
  {
    title: "Трикотаж и слои",
    category: "Трикотаж",
    image: "/images/products/pin-02.jpg",
    alt: "Серый вязаный женский кардиган с воланом",
  },
  {
    title: "Брюки и джинсы",
    category: "Брюки",
    image: "/images/products/pin-05.jpg",
    alt: "Чёрные широкие женские джинсы с диагональным швом",
  },
];

export function CategoryShowcaseStrip({
  onSelectCategory,
}: CategoryShowcaseStripProps) {
  const stripRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !stripRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-cat-card]",
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: stripRef.current,
            start: "top 86%",
            once: true,
          },
        }
      );
    }, stripRef);

    return () => ctx.revert();
  }, []);

  const handleClick = (category: string) => {
    onSelectCategory(category);
    const el = document.getElementById("catalog");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      ref={stripRef}
      aria-label="Категории коллекции"
      className="border-t-2 border-[#6b1d2a] bg-[#0a0a0a] text-white"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 px-5 py-9 md:grid-cols-3 lg:gap-8 lg:px-10 lg:py-11">
        {SHOWCASE_CATEGORIES.map((item) => (
          <button
            key={item.title}
            type="button"
            data-cat-card
            onClick={() => handleClick(item.category)}
            className="group flex items-center gap-5 text-left transition-opacity duration-150 hover:opacity-95"
          >
            <div className="h-[116px] w-[116px] shrink-0 overflow-hidden bg-[#1a1a1a] sm:h-[136px] sm:w-[136px]">
              <img
                src={item.image}
                alt={item.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
              />
            </div>

            <div className="flex flex-col items-start">
              <span className="font-display text-[14px] font-bold uppercase tracking-[0.12em] text-white sm:text-[15px]">
                {item.title}
              </span>
              <span className="mt-3 inline-flex items-center gap-1.5 border-b border-[#9e3346] pb-0.5 text-[11px] font-medium uppercase tracking-[0.16em] text-white/85 transition-colors duration-150 group-hover:border-[#d96b7d] group-hover:text-white">
                <span>Смотреть</span>
                <ArrowRight
                  className="h-3.5 w-3.5 text-[#c95468] transition-transform duration-200 group-hover:translate-x-0.5"
                  strokeWidth={1.5}
                />
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
