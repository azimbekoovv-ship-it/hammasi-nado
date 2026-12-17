"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Rotate3d, ZoomIn, ZoomOut } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ModelLook, TurntableAngle } from "@/lib/model-looks";

interface MannequinTurntable360Props {
  look: ModelLook;
}

const QUICK_ANGLES: ReadonlyArray<{ deg: TurntableAngle; label: string }> = [
  { deg: 0, label: "0°" },
  { deg: 90, label: "90°" },
  { deg: 180, label: "180°" },
  { deg: 270, label: "270°" },
];

const TICK_INDICES = Array.from({ length: 36 }, (_, i) => i);

function normalizeDeg(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

function getNearestQuarter(deg: number): TurntableAngle {
  const norm = normalizeDeg(deg);
  if (norm >= 315 || norm < 45) return 0;
  if (norm >= 45 && norm < 135) return 90;
  if (norm >= 135 && norm < 225) return 180;
  return 270;
}

function getAngleLabel(quarter: TurntableAngle): string {
  switch (quarter) {
    case 0:
      return "Вид спереди";
    case 90:
      return "Профиль слева";
    case 180:
      return "Вид со спины";
    case 270:
      return "Профиль справа";
  }
}

export function MannequinTurntable360({ look }: MannequinTurntable360Props) {
  const [angle, setAngle] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [autoSpin, setAutoSpin] = useState<boolean>(false);
  const [zoomed, setZoomed] = useState<boolean>(false);

  const dragOriginRef = useRef<{ x: number; startAngle: number } | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  // Smooth continuous 360° auto-rotation when enabled
  useEffect(() => {
    if (!autoSpin || isDragging) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(48, now - lastTime);
      lastTime = now;
      setAngle((prev) => normalizeDeg(prev + dt * 0.045));
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [autoSpin, isDragging]);

  const normalizedAngle = Math.round(normalizeDeg(angle)) % 360;
  const activeQuarter = getNearestQuarter(angle);
  const isMannequinMode = Boolean(look.cutoutUrl);

  // Resolve real captured angle frame if available, otherwise fall back to 0° front cutout
  const { activeImageSrc, hasCapturedQuarter } = useMemo(() => {
    if (!isMannequinMode) {
      return { activeImageSrc: look.imageUrl, hasCapturedQuarter: true };
    }
    const exactFrame = look.angles?.[activeQuarter];
    if (exactFrame) {
      return { activeImageSrc: exactFrame, hasCapturedQuarter: true };
    }
    return {
      activeImageSrc: look.cutoutUrl ?? look.imageUrl,
      hasCapturedQuarter: activeQuarter === 0,
    };
  }, [isMannequinMode, look, activeQuarter]);

  // Smooth natural 3D orbit perspective + lighting parallax derived from continuous 360° angle
  const rad = (angle * Math.PI) / 180;
  const sinA = Math.sin(rad);
  const cosA = Math.cos(rad);
  const mannequinTiltY = hasCapturedQuarter ? sinA * 9 : sinA * 17;
  const mannequinShiftX = sinA * 8;
  const shadowShiftX = -sinA * 10;
  const studioLightX = 50 + sinA * 22;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    setAutoSpin(false);
    setIsDragging(true);
    dragOriginRef.current = { x: e.clientX, startAngle: angle };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOriginRef.current) return;
    const dx = e.clientX - dragOriginRef.current.x;
    setAngle(normalizeDeg(dragOriginRef.current.startAngle + dx * 0.65));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOriginRef.current) return;
    dragOriginRef.current = null;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleSelectQuickAngle = (deg: TurntableAngle) => {
    setAutoSpin(false);
    setAngle(deg);
  };

  return (
    <div
      ref={stageRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      data-testid="mannequin-turntable-stage"
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden select-none touch-none ${
        isDragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      {/* Dynamic Studio Cyclorama Spotlight & Floor Horizon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(ellipse 68% 58% at ${studioLightX}% 30%, rgba(255,255,255,0.72) 0%, rgba(232,233,234,0.35) 55%, rgba(196,198,200,0.22) 100%)`,
        }}
      />

      {/* Architectural Studio Floor Horizon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[25%] border-t border-black/[0.06] bg-gradient-to-b from-black/[0.045] via-black/[0.025] to-black/[0.06]"
      />

      {/* 3D Rotating Circular Boutique Turntable Podium — centered directly under her feet */}
      {isMannequinMode && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[26px] left-1/2 z-10 -translate-x-1/2"
          style={{ perspective: "820px" }}
        >
          {/* Ambient Podium Floor Shadow */}
          <div className="absolute left-1/2 top-[112px] h-[54px] w-[280px] -translate-x-1/2 rounded-full bg-black/[0.16] blur-[16px]" />

          {/* Tilted 3D Pedestal Disc + Rotating 360° Compass Ring */}
          <div
            className="relative h-[268px] w-[268px]"
            style={{
              transform: "rotateX(75deg)",
              transformStyle: "preserve-3d",
            }}
          >
            {/* Matte Architectural Stone/Aluminum Turntable Surface */}
            <div
              className="absolute inset-0 rounded-full border border-black/14 shadow-[inset_0_2px_12px_rgba(255,255,255,0.9),0_12px_26px_rgba(0,0,0,0.16)]"
              style={{
                background:
                  "radial-gradient(circle at 50% 42%, #f5f5f4 0%, #e1e2e2 64%, #cdd0d2 100%)",
              }}
            />

            {/* Rotating Degree Ticks & Oxblood Active Needle */}
            <svg
              viewBox="0 0 240 240"
              className="absolute inset-0 h-full w-full"
              style={{
                transform: `rotate(${angle}deg)`,
                transition: isDragging || autoSpin ? "none" : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              <circle
                cx="120"
                cy="120"
                r="108"
                fill="none"
                stroke="rgba(10,10,10,0.12)"
                strokeWidth="1.2"
              />
              <circle
                cx="120"
                cy="120"
                r="82"
                fill="none"
                stroke="rgba(10,10,10,0.07)"
                strokeDasharray="3 5"
                strokeWidth="1"
              />
              {TICK_INDICES.map((idx) => {
                const tickDeg = idx * 10;
                const isCardinal = tickDeg % 90 === 0;
                const isMajor = tickDeg % 30 === 0;
                const rOuter = 108;
                const rInner = isCardinal ? 95 : isMajor ? 100 : 103;
                const tRad = ((tickDeg - 90) * Math.PI) / 180;
                const x1 = 120 + rInner * Math.cos(tRad);
                const y1 = 120 + rInner * Math.sin(tRad);
                const x2 = 120 + rOuter * Math.cos(tRad);
                const y2 = 120 + rOuter * Math.sin(tRad);
                return (
                  <line
                    key={idx}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={
                      tickDeg === 0
                        ? "#6b1d2a"
                        : isCardinal
                          ? "rgba(10,10,10,0.55)"
                          : "rgba(10,10,10,0.22)"
                    }
                    strokeWidth={tickDeg === 0 ? 3.2 : isCardinal ? 2 : 1.2}
                    strokeLinecap="round"
                  />
                );
              })}
              {/* Front (0°) Oxblood Marker Dot */}
              <circle cx="120" cy="24" r="5" fill="#6b1d2a" />
            </svg>
          </div>

          {/* Grounded Soft Contact Shadow Directly Under Her White Socks */}
          <div
            className="absolute left-1/2 top-[130px] h-[16px] w-[128px] rounded-full bg-black/[0.24] blur-[6px]"
            style={{
              transform: `translateX(calc(-50% + ${shadowShiftX}px)) scaleX(${0.92 + Math.abs(cosA) * 0.1})`,
              transition: isDragging || autoSpin ? "none" : "transform 280ms ease-out",
            }}
          />
        </div>
      )}

      {/* Borderless Full-Body Mannequin / Studio Model Layer */}
      <div
        className="relative z-20 flex h-full w-full items-end justify-center pb-[72px] pt-2"
        style={{ perspective: "1100px" }}
      >
        <div
          className="relative flex h-full max-h-[470px] w-full items-end justify-center"
          style={{
            transform: zoomed
              ? `scale(1.32) translateY(10%) translateX(${mannequinShiftX}px) rotateY(${mannequinTiltY}deg)`
              : `translateX(${mannequinShiftX}px) rotateY(${mannequinTiltY}deg)`,
            transformStyle: "preserve-3d",
            transition:
              isDragging || autoSpin
                ? "transform 60ms linear"
                : "transform 320ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <AnimatePresence initial={false}>
            <motion.img
              key={`${look.id}-${activeImageSrc}`}
              src={activeImageSrc}
              alt={look.title}
              draggable={false}
              data-testid="fitting-model-photo"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className={
                isMannequinMode
                  ? "pointer-events-none absolute bottom-0 h-full max-h-[465px] w-auto object-contain drop-shadow-[0_12px_16px_rgba(0,0,0,0.12)]"
                  : "pointer-events-none absolute bottom-3 h-[94%] max-h-[455px] w-auto rounded-[12px] object-contain shadow-[0_18px_36px_rgba(0,0,0,0.14)]"
              }
            />
          </AnimatePresence>
        </div>
      </div>

      {/* Subtle Side/Back Angle Notice Only When Multi-Angle Photo Not Yet Captured */}
      {isMannequinMode && !hasCapturedQuarter && (
        <div
          data-testid="turntable-angle-hint"
          className="pointer-events-none absolute bottom-[44px] left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border border-black/10 bg-white/90 px-3 py-1 text-[10px] font-medium text-[#404040] shadow-sm backdrop-blur-sm"
        >
          {getAngleLabel(activeQuarter)} ({normalizedAngle}°) · фото ракурса скоро добавим
        </div>
      )}

      {/* Minimalist 360° Turntable Control Bar */}
      <div className="relative z-30 mb-1 flex flex-wrap items-center justify-center gap-1.5">
        <div
          data-testid="turntable-degree-readout"
          className="inline-flex h-7 items-center gap-1.5 rounded-full border border-black/10 bg-white/90 px-2.5 font-mono text-[10px] font-semibold tabular-nums text-[#0a0a0a] backdrop-blur-sm"
        >
          <Rotate3d className="h-3.5 w-3.5 text-[#6b1d2a]" strokeWidth={1.7} />
          <span>360°</span>
          <span className="text-[#6e6e6e]">·</span>
          <span>{normalizedAngle}°</span>
        </div>

        <div className="inline-flex h-7 items-center rounded-full border border-black/10 bg-white/90 p-0.5 backdrop-blur-sm">
          {QUICK_ANGLES.map((item) => {
            const active = activeQuarter === item.deg;
            return (
              <button
                key={item.deg}
                type="button"
                onClick={() => handleSelectQuickAngle(item.deg)}
                data-testid={`turntable-angle-${item.deg}`}
                className={`h-6 rounded-full px-2 font-mono text-[10px] font-semibold transition-colors ${
                  active
                    ? "bg-[#6b1d2a] text-white"
                    : "text-[#525252] hover:text-[#0a0a0a]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setAutoSpin((prev) => !prev)}
          data-testid="turntable-autospin-btn"
          aria-pressed={autoSpin}
          className={`inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-[10px] font-semibold transition-colors backdrop-blur-sm ${
            autoSpin
              ? "border-[#6b1d2a] bg-[#6b1d2a] text-white"
              : "border-black/10 bg-white/90 text-[#0a0a0a] hover:border-[#6b1d2a] hover:text-[#6b1d2a]"
          }`}
        >
          <Rotate3d className="h-3 w-3" strokeWidth={1.7} />
          <span>{autoSpin ? "Стоп" : "Вращать"}</span>
        </button>

        <button
          type="button"
          onClick={() => setZoomed((prev) => !prev)}
          data-testid="turntable-zoom-btn"
          aria-label={zoomed ? "Уменьшить масштаб" : "Приблизить манекен"}
          className={`inline-flex h-7 w-7 items-center justify-center rounded-full border transition-colors backdrop-blur-sm ${
            zoomed
              ? "border-[#6b1d2a] bg-[#6b1d2a] text-white"
              : "border-black/10 bg-white/90 text-[#0a0a0a] hover:border-[#6b1d2a] hover:text-[#6b1d2a]"
          }`}
        >
          {zoomed ? (
            <ZoomOut className="h-3.5 w-3.5" strokeWidth={1.7} />
          ) : (
            <ZoomIn className="h-3.5 w-3.5" strokeWidth={1.7} />
          )}
        </button>
      </div>
    </div>
  );
}
