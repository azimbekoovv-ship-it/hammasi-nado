"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SiteContent } from "@/types/store";

gsap.registerPlugin(ScrollTrigger);

interface LookbookSectionProps {
  content: SiteContent;
}

const MATERIALS = [
  {
    code: "TX-01",
    title: "Узбекский хлопок",
    detail:
      "Длинноволокнистое полотно плотностью 210 г/м² без химического отбеливания. Сохраняет форму после частых стирок.",
  },
  {
    code: "TX-02",
    title: "Кубовый индиго",
    detail:
      "Многослойное натуральное окрашивание льна и смесовых тканей. Глубокий матовый оттенок без синтетического блеска.",
  },
  {
    code: "TX-03",
    title: "Маргиланский шёлк",
    detail:
      "Матовая кручёная нить ручной сортировки. Комфортна в жаркий ташкентский полдень и держит чистую драпировку.",
  },
];

export function LookbookSection({ content }: LookbookSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-atelier-block]",
        { y: 12, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="atelier"
      ref={sectionRef}
      className="border-y border-[var(--hairline)] bg-[var(--bg-surface)]"
    >
      <div className="mx-auto max-w-[1440px] px-6 py-20 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div data-atelier-block className="lg:col-span-5">
            <h2 className="font-display text-[34px] font-normal leading-[1.12] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[42px]">
              {content.about_title}
            </h2>
            <p className="mt-5 text-[15px] leading-[1.68] text-[var(--ink-secondary)]">
              {content.about_body}
            </p>
            <div className="mt-8 grid grid-cols-2 gap-6 border-t border-[var(--hairline)] pt-6">
              <div>
                <p className="font-mono text-[24px] font-medium tabular-nums text-[var(--ink-primary)]">
                  24 ч
                </p>
                <p className="mt-1 text-[13px] text-[var(--ink-muted)]">
                  Доставка курьером по Ташкенту
                </p>
              </div>
              <div>
                <p className="font-mono text-[24px] font-medium tabular-nums text-[var(--ink-primary)]">
                  14 дней
                </p>
                <p className="mt-1 text-[13px] text-[var(--ink-muted)]">
                  Обмен размера и возврат в шоуруме
                </p>
              </div>
            </div>
          </div>

          <div
            data-atelier-block
            className="overflow-hidden rounded-[14px] border border-[var(--hairline)] bg-[var(--bg-raised)] lg:col-span-7"
          >
            <img
              src="/images/lookbook-atelier.jpg"
              alt="Интерьер ташкентского шоурума Hammasi Nado с тканями из хлопка, льна и индиго"
              className="aspect-[16/10] w-full object-cover"
              loading="lazy"
            />
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {MATERIALS.map((mat) => (
            <div
              key={mat.code}
              data-atelier-block
              className="rounded-[12px] border border-[var(--hairline)] bg-[var(--bg-page)] p-6"
            >
              <p className="font-mono text-[12px] tabular-nums text-[var(--ink-muted)]">
                {mat.code}
              </p>
              <h3 className="mt-2 text-[17px] font-medium text-[var(--ink-primary)]">
                {mat.title}
              </h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-[var(--ink-secondary)]">
                {mat.detail}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
