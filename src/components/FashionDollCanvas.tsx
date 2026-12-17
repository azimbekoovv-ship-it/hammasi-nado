"use client";

import { useId } from "react";
import { AnimatePresence, motion } from "motion/react";
import type {
  BottomVisualSpec,
  OuterwearVisualSpec,
  ShoeVisualSpec,
  TopVisualSpec,
} from "@/lib/doll-wardrobe";

interface FashionDollCanvasProps {
  view?: "front" | "back";
  top?: TopVisualSpec | null;
  topKey?: string;
  bottom?: BottomVisualSpec | null;
  bottomKey?: string;
  outerwear?: OuterwearVisualSpec | null;
  outerwearKey?: string;
  shoes?: ShoeVisualSpec | null;
  shoesKey?: string;
}

/**
 * Photorealistic matte-white boutique mannequin (Front & Back studio renders)
 * with pixel-aligned dress-up garment layers, 3D lighting transfer,
 * real hand-on-hip foreground overlay, and hair-strand luminance extraction.
 * All anatomical paths are calibrated directly to /images/mannequin-front.jpg
 * and /images/mannequin-back.jpg in a 360x640 (9:16) coordinate space.
 */
export function FashionDollCanvas({
  view = "front",
  top,
  topKey,
  bottom,
  bottomKey,
  outerwear,
  outerwearKey,
  shoes,
  shoesKey,
}: FashionDollCanvasProps) {
  const uid = useId().replace(/:/g, "");
  const stripeId = `stripes-${uid}`;
  const plaidId = `plaid-${uid}`;
  const ribId = `rib-${uid}`;
  const fabricVolumeId = `m-vol-${uid}`;
  const leatherShineId = `m-leather-${uid}`;
  const darkHairFilterId = `hair-extract-${uid}`;
  const handClipId = `hand-hip-${uid}`;
  const backHairClipId = `back-hair-clip-${uid}`;
  const frontHairClipId = `front-hair-clip-${uid}`;
  const softShadowFilterId = `garment-shadow-${uid}`;

  const isBack = view === "back";
  const mannequinSrc = isBack
    ? "/images/mannequin-back.jpg"
    : "/images/mannequin-front.jpg";

  const bottomCoversBoots =
    bottom &&
    bottom.cut !== "mini_skirt" &&
    bottom.cut !== "midi_skirt" &&
    bottom.cut !== "maxi_skirt" &&
    bottom.cut !== "culottes";

  return (
    <div
      data-testid="fashion-doll-stage"
      className="relative flex h-full w-full items-center justify-center select-none"
    >
      <div
        className="flex h-full items-center justify-center"
        style={{
          WebkitMaskImage:
            "radial-gradient(ellipse 58% 54% at 50% 50%, black 72%, transparent 100%)",
          maskImage:
            "radial-gradient(ellipse 58% 54% at 50% 50%, black 72%, transparent 100%)",
        }}
      >
        <svg
          viewBox="0 0 360 640"
          className="h-full max-h-[600px] w-auto"
          role="img"
          aria-label={
            isBack
              ? "Манекен Hammasi Nado — вид сзади"
              : "Манекен Hammasi Nado — вид спереди"
          }
        >
        <defs>
          {/* Extracts ONLY dark hair strands from the real mannequin photo to float cleanly over collars/jackets */}
          <filter
            id={darkHairFilterId}
            colorInterpolationFilters="sRGB"
            x="0%"
            y="0%"
            width="100%"
            height="100%"
          >
            <feColorMatrix
              type="matrix"
              values="
                1 0 0 0 0
                0 1 0 0 0
                0 0 1 0 0
                -1.8 -1.8 -1.8 0 2.55
              "
            />
          </filter>

          {/* Subtle realistic drop-shadow under garment hems/collars */}
          <filter
            id={softShadowFilterId}
            x="-8%"
            y="-4%"
            width="116%"
            height="112%"
          >
            <feDropShadow
              dx="0"
              dy="2"
              stdDeviation="2"
              floodColor="#000000"
              floodOpacity="0.16"
            />
          </filter>

          {/* Exact polygon around the mannequin's real sculpted right hand resting on the hip */}
          <clipPath id={handClipId}>
            <path d="M113 271 C119 266 130 264 142 266 C152 269 158 276 156 286 C153 295 142 296 132 292 C121 289 113 283 113 271 Z" />
          </clipPath>

          {/* Region for back ponytail hair overlay */}
          <clipPath id={backHairClipId}>
            <rect x="132" y="42" width="96" height="156" />
          </clipPath>

          {/* Region for front shoulder tendrils hair overlay */}
          <clipPath id={frontHairClipId}>
            <rect x="138" y="110" width="94" height="58" />
          </clipPath>

          {/* 3D cylindrical studio lighting overlay */}
          <linearGradient id={fabricVolumeId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.22" />
            <stop offset="22%" stopColor="#FFFFFF" stopOpacity="0.12" />
            <stop offset="48%" stopColor="#FFFFFF" stopOpacity="0.14" />
            <stop offset="78%" stopColor="#000000" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.24" />
          </linearGradient>

          {/* Specular leather sheen */}
          <linearGradient id={leatherShineId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
            <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.04" />
            <stop offset="68%" stopColor="#000000" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.12" />
          </linearGradient>

          {/* Striped knit pattern */}
          <pattern
            id={stripeId}
            width="16"
            height="10"
            patternUnits="userSpaceOnUse"
          >
            <rect width="16" height="10" fill={top?.color ?? "#5C473B"} />
            <rect
              y="0"
              width="16"
              height="3.2"
              fill={top?.secondaryColor ?? "#E7DFD5"}
            />
          </pattern>

          {/* Plaid pattern */}
          <pattern
            id={plaidId}
            width="18"
            height="18"
            patternUnits="userSpaceOnUse"
          >
            <rect width="18" height="18" fill={top?.color ?? "#233046"} />
            <path
              d="M0 6 H18 M6 0 V18"
              stroke={top?.secondaryColor ?? "#4C6082"}
              strokeWidth="2.2"
              strokeOpacity="0.72"
            />
            <path
              d="M0 14 H18 M14 0 V18"
              stroke="#DCE3F0"
              strokeWidth="0.9"
              strokeOpacity="0.35"
            />
          </pattern>

          {/* Ribbed knit pattern */}
          <pattern
            id={ribId}
            width="6"
            height="12"
            patternUnits="userSpaceOnUse"
          >
            <rect width="6" height="12" fill={top?.color ?? "#EDE9E1"} />
            <line
              x1="3"
              y1="0"
              x2="3"
              y2="12"
              stroke="#000000"
              strokeOpacity="0.075"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        {/* ====== 1. PHOTOREALISTIC MATTE-WHITE BOUTIQUE MANNEQUIN BASE ====== */}
        <image
          href={mannequinSrc}
          x="0"
          y="0"
          width="360"
          height="640"
          preserveAspectRatio="none"
        />

        {/* ====== 2. TASTEFUL MINIMAL STUDIO BASE LAYER (visible only when undressed) ====== */}
        {!top && !outerwear && (
          <path
            d="M140 190 Q180 198 220 190 C219 218 216 244 216 262 L144 262 C144 244 141 218 140 190 Z"
            fill="#E3E4E8"
            style={{ mixBlendMode: "multiply" }}
          />
        )}
        {!bottom && (
          <path
            d="M144 260 L216 260 C224 286 231 314 232 346 L228 362 L185 362 L180 344 L175 362 L132 362 L128 346 C129 314 136 286 144 260 Z"
            fill="#E0E1E6"
            style={{ mixBlendMode: "multiply" }}
          />
        )}

        {/* ====== 3. SHOES LAYER (Calibrated to feet x:154..176 & 184..206, y:564..610) ====== */}
        <AnimatePresence>
          {shoes && (
            <motion.g
              key={`${view}-${shoesKey ?? shoes.cut}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <MannequinShoesLayer
                spec={shoes}
                shineId={leatherShineId}
                isBack={isBack}
              />
            </motion.g>
          )}
        </AnimatePresence>

        {/* ====== 4. BOTTOM LAYER (Calibrated to waist y:256, hips x:128..232, ankles y:564..602) ====== */}
        <AnimatePresence>
          {bottom && (
            <motion.g
              key={`${view}-${bottomKey ?? bottom.cut}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              filter={`url(#${softShadowFilterId})`}
            >
              <MannequinBottomLayer
                spec={bottom}
                volumeId={fabricVolumeId}
                isBack={isBack}
              />
            </motion.g>
          )}
        </AnimatePresence>

        {/* Subtle shoe toe peek under full-length wide pants */}
        {shoes && bottomCoversBoots && (
          <g aria-hidden="true">
            <MannequinShoePeek spec={shoes} />
          </g>
        )}

        {/* ====== 5. TOP LAYER (Calibrated to neck y:148, shoulders 128..234, bent arm 76,232, waist y:260) ====== */}
        <AnimatePresence>
          {top && (
            <motion.g
              key={`${view}-${topKey ?? top.cut}`}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              filter={`url(#${softShadowFilterId})`}
            >
              <MannequinTopLayer
                spec={top}
                stripeId={stripeId}
                plaidId={plaidId}
                ribId={ribId}
                volumeId={fabricVolumeId}
                isBack={isBack}
              />
            </motion.g>
          )}
        </AnimatePresence>

        {/* ====== 6. OUTERWEAR LAYER (Open Front over inner top / Solid Tailored Back) ====== */}
        <AnimatePresence>
          {outerwear && (
            <motion.g
              key={`${view}-${outerwearKey ?? outerwear.cut}`}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              filter={`url(#${softShadowFilterId})`}
            >
              <MannequinOuterwearLayer
                spec={outerwear}
                leatherShineId={leatherShineId}
                volumeId={fabricVolumeId}
                isBack={isBack}
              />
            </motion.g>
          )}
        </AnimatePresence>

        {/* ====== 7. REAL 3D STUDIO LIGHTING TRANSFER OVER GARMENTS ====== */}
        {(top || bottom) && (
          <image
            href={mannequinSrc}
            x="0"
            y="0"
            width="360"
            height="640"
            preserveAspectRatio="none"
            opacity="0.2"
            style={{ mixBlendMode: "multiply", pointerEvents: "none" }}
          />
        )}

        {/* ====== 8. REAL SCULPTED WHITE HAND ON HIP OVERLAY (Front View) ====== */}
        {!isBack && (top || bottom || outerwear) && (
          <image
            href={mannequinSrc}
            x="0"
            y="0"
            width="360"
            height="640"
            preserveAspectRatio="none"
            clipPath={`url(#${handClipId})`}
            style={{ pointerEvents: "none" }}
          />
        )}

        {/* ====== 9. REAL DARK HAIR STRANDS FLOATING NATURALLY OVER COLLARS & JACKETS ====== */}
        <image
          href={mannequinSrc}
          x="0"
          y="0"
          width="360"
          height="640"
          preserveAspectRatio="none"
          clipPath={`url(#${isBack ? backHairClipId : frontHairClipId})`}
          filter={`url(#${darkHairFilterId})`}
          style={{ pointerEvents: "none" }}
        />
        </svg>
      </div>
    </div>
  );
}

/* ============================================================================
   CALIBRATED GARMENT LAYERS (PIXEL-ALIGNED TO 360x640 MANNEQUIN RENDERS)
   ============================================================================ */

function MannequinShoesLayer({
  spec,
  shineId,
  isBack,
}: {
  spec: ShoeVisualSpec;
  shineId: string;
  isBack: boolean;
}) {
  const { cut, color, soleColor = "#0C0C0D" } = spec;

  if (cut === "tall_boots") {
    return (
      <g>
        <path
          d="M144 452 L175 454 L175 574 L177 606 C171 612 158 611 153 605 L157 574 Z"
          fill={color}
        />
        <path
          d="M185 454 L216 452 L203 574 L207 605 C202 611 189 612 183 606 L185 574 Z"
          fill={color}
        />
        <path
          d="M144 452 L175 454 L175 574 L177 606 C171 612 158 611 153 605 L157 574 Z"
          fill={`url(#${shineId})`}
        />
        <path
          d="M185 454 L216 452 L203 574 L207 605 C202 611 189 612 183 606 L185 574 Z"
          fill={`url(#${shineId})`}
        />
        {isBack && (
          <g opacity="0.22">
            <line x1="164" y1="458" x2="164" y2="604" stroke="#FFFFFF" strokeWidth="0.9" />
            <line x1="196" y1="458" x2="196" y2="604" stroke="#FFFFFF" strokeWidth="0.9" />
          </g>
        )}
        <path d="M153 606 Q165 612 177 608" stroke={soleColor} strokeWidth="2.8" fill="none" />
        <path d="M183 608 Q195 612 207 606" stroke={soleColor} strokeWidth="2.8" fill="none" />
      </g>
    );
  }

  if (cut === "ankle_boots") {
    return (
      <g>
        <path
          d="M153 536 L175 537 L176 605 C170 612 158 611 153 605 L157 576 Z"
          fill={color}
        />
        <path
          d="M185 537 L207 536 L203 576 L207 605 C202 611 190 612 184 605 Z"
          fill={color}
        />
        <path
          d="M153 536 L175 537 L176 605 C170 612 158 611 153 605 L157 576 Z"
          fill={`url(#${shineId})`}
        />
        <path
          d="M185 537 L207 536 L203 576 L207 605 C202 611 190 612 184 605 Z"
          fill={`url(#${shineId})`}
        />
        <path d="M153 606 Q165 612 176 607" stroke={soleColor} strokeWidth="2.6" fill="none" />
        <path d="M184 607 Q195 612 207 606" stroke={soleColor} strokeWidth="2.6" fill="none" />
      </g>
    );
  }

  if (cut === "sneakers") {
    return (
      <g>
        {/* Clean ribbed white boutique crew socks matching reference */}
        <path d="M156 544 L174 544 L175 582 L157 582 Z" fill="#FAFAFB" stroke="#D2D3D8" strokeWidth="0.7" />
        <path d="M186 544 L204 544 L203 582 L185 582 Z" fill="#FAFAFB" stroke="#D2D3D8" strokeWidth="0.7" />
        <path
          d="M155 580 L175 580 L177 605 C170 611 157 610 151 604 Z"
          fill={color}
          stroke="#C2C3C8"
          strokeWidth="0.9"
        />
        <path
          d="M185 580 L205 580 L209 604 C203 610 190 611 183 605 Z"
          fill={color}
          stroke="#C2C3C8"
          strokeWidth="0.9"
        />
        <path d="M151 605 Q164 611 177 607" stroke={soleColor} strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M183 607 Q196 611 209 605" stroke={soleColor} strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
    );
  }

  // Loafers
  return (
    <g>
      <path
        d="M156 584 Q165 591 174 584 L176 606 C170 611 158 611 153 605 Z"
        fill={color}
      />
      <path
        d="M186 584 Q195 591 204 584 L207 605 C202 611 190 611 184 606 Z"
        fill={color}
      />
      <line x1="156" y1="594" x2="174" y2="594" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.2" />
      <line x1="186" y1="594" x2="204" y2="594" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.2" />
    </g>
  );
}

function MannequinShoePeek({ spec }: { spec: ShoeVisualSpec }) {
  return (
    <g>
      <path
        d="M154 592 L176 592 L176 606 C170 612 158 611 152 605 Z"
        fill={spec.color}
      />
      <path
        d="M184 592 L206 592 L208 605 C202 611 190 612 184 606 Z"
        fill={spec.color}
      />
    </g>
  );
}

function MannequinBottomLayer({
  spec,
  volumeId,
  isBack,
}: {
  spec: BottomVisualSpec;
  volumeId: string;
  isBack: boolean;
}) {
  const { cut, color, beltColor } = spec;

  if (cut === "mini_skirt") {
    const d =
      "M144 256 L216 256 C228 286 235 318 238 378 Q180 388 122 378 C125 318 132 286 144 256 Z";
    return (
      <g>
        <path d={d} fill={color} stroke="#000000" strokeOpacity="0.14" strokeWidth="0.9" />
        <path d={d} fill={`url(#${volumeId})`} />
        <rect x="143" y="256" width="74" height="14" fill={color} stroke="#000000" strokeOpacity="0.12" strokeWidth="0.7" />
        {!isBack && (
          <>
            <circle cx="180" cy="263" r="3" fill={color} stroke="#000000" strokeOpacity="0.25" strokeWidth="0.8" />
            <line x1="180" y1="270" x2="180" y2="334" stroke="#000000" strokeOpacity="0.14" strokeWidth="0.9" />
          </>
        )}
      </g>
    );
  }

  if (cut === "midi_skirt" || cut === "maxi_skirt") {
    const bottomY = cut === "maxi_skirt" ? 582 : 504;
    const spread = cut === "maxi_skirt" ? 54 : 46;
    const d = `M144 256 L216 256 C227 284 234 312 234 342 L${180 + spread} ${bottomY} Q180 ${bottomY + 8} ${180 - spread} ${bottomY} L126 342 C126 312 133 284 144 256 Z`;
    return (
      <g>
        <path d={d} fill={color} stroke="#000000" strokeOpacity="0.14" strokeWidth="0.8" />
        <path d={d} fill={`url(#${volumeId})`} />
        {isBack ? (
          <line x1="180" y1="258" x2="180" y2={bottomY + 2} stroke="#000000" strokeOpacity="0.24" strokeWidth="1.1" />
        ) : (
          <path
            d={`M163 274 L156 ${bottomY + 1} M197 274 L204 ${bottomY + 1}`}
            stroke="#000000"
            strokeOpacity="0.15"
            strokeWidth="1.2"
          />
        )}
      </g>
    );
  }

  if (cut === "culottes") {
    const d =
      "M144 256 L216 256 C228 284 234 314 234 346 L239 506 L186 506 L180 348 L174 506 L121 506 L126 346 C126 314 132 284 144 256 Z";
    return (
      <g>
        <path d={d} fill={color} stroke="#000000" strokeOpacity="0.14" strokeWidth="0.8" />
        <path d={d} fill={`url(#${volumeId})`} />
        {beltColor && (
          <g>
            <rect x="142" y="254" width="76" height="9" rx="2" fill={beltColor} />
            {!isBack && <rect x="175" y="253" width="10" height="11" rx="1.5" fill="#C9B38C" />}
          </g>
        )}
      </g>
    );
  }

  const isNarrower = cut === "straight_jeans";
  const hemY = cut === "straight_jeans" ? 584 : 596;
  const outerSpread = isNarrower ? 41 : cut === "palazzo" ? 54 : 47;
  const innerGap = isNarrower ? 8 : 4;
  const d = `M144 256 L216 256 C228 284 234 314 234 346 L${180 + outerSpread} ${hemY} L${180 + innerGap} ${hemY} L180 346 L${180 - innerGap} ${hemY} L${180 - outerSpread} ${hemY} L126 346 C126 314 132 284 144 256 Z`;

  return (
    <g>
      <path d={d} fill={color} stroke="#000000" strokeOpacity="0.14" strokeWidth="0.8" />
      <path d={d} fill={`url(#${volumeId})`} />

      {isBack ? (
        <g opacity="0.24">
          <path d="M180 258 L180 346" stroke="#000000" strokeWidth="1.2" />
          <path d="M142 296 Q158 300 172 296 M188 296 Q202 300 218 296" fill="none" stroke="#000000" strokeWidth="1.2" />
        </g>
      ) : (
        <>
          <path
            d={`M156 286 L${180 - outerSpread / 2 - 4} ${hemY - 4} M204 286 L${180 + outerSpread / 2 + 4} ${hemY - 4}`}
            stroke="#000000"
            strokeOpacity="0.15"
            strokeWidth="1.1"
          />
          <line x1="180" y1="258" x2="180" y2="334" stroke="#000000" strokeOpacity="0.18" strokeWidth="1" />
        </>
      )}

      {cut === "cargo_wide" && (
        <g opacity="0.22">
          <rect x="128" y="396" width="18" height="38" rx="2" fill="#000000" />
          <rect x="214" y="396" width="18" height="38" rx="2" fill="#000000" />
        </g>
      )}

      {beltColor && (
        <g>
          <rect x="142" y="254" width="76" height="8.5" rx="1.5" fill={beltColor} />
          {!isBack && <rect x="175" y="253" width="10" height="10.5" rx="1" fill="#C4B49A" />}
        </g>
      )}
    </g>
  );
}

function MannequinTopLayer({
  spec,
  stripeId,
  plaidId,
  ribId,
  volumeId,
  isBack,
}: {
  spec: TopVisualSpec;
  stripeId: string;
  plaidId: string;
  ribId: string;
  volumeId: string;
  isBack: boolean;
}) {
  const { cut, color, secondaryColor, pattern, beltColor, buttonColor } = spec;

  const fillRef =
    pattern === "stripes"
      ? `url(#${stripeId})`
      : pattern === "plaid"
        ? `url(#${plaidId})`
        : pattern === "ribbed"
          ? `url(#${ribId})`
          : color;

  // Smooth rounded shoulder caps wrapping cleanly over the real mannequin shoulders
  const rightSleeve = !isBack
    ? "C222 152 238 156 243 172 C249 196 253 242 256 316 L236 316 C233 250 229 212 224 192"
    : "C224 152 240 156 245 174 C250 198 253 246 254 320 L235 320 C233 252 229 214 225 194";

  const leftSleeveClose = !isBack
    ? "L138 192 C124 206 109 224 100 232 C108 244 118 260 127 273 L114 286 C100 268 83 246 74 232 C85 212 106 174 122 158 C134 152 148 150 162 148 Z"
    : "L134 194 C130 214 126 252 123 320 L106 320 C108 246 111 198 116 174 C121 156 136 152 162 148 Z";

  if (cut === "tank_top") {
    const tankD = isBack
      ? "M154 150 L165 150 Q180 164 195 150 L206 150 C208 168 214 184 220 198 L216 268 L144 268 L140 198 C146 184 152 168 154 150 Z"
      : "M154 150 L166 150 Q180 176 194 150 L206 150 C208 170 214 186 221 198 L216 268 L144 268 L139 198 C146 186 152 170 154 150 Z";
    return (
      <g>
        <path d={tankD} fill={fillRef} stroke="#000000" strokeOpacity="0.14" strokeWidth="0.9" />
        <path d={tankD} fill={`url(#${volumeId})`} />
        <path
          d="M150 236 Q180 241 210 236 M148 250 Q180 255 212 250"
          fill="none"
          stroke="#000000"
          strokeOpacity="0.14"
          strokeWidth="0.9"
        />
      </g>
    );
  }

  if (cut === "ruffle_cardigan") {
    const d = `M160 148 Q180 ${isBack ? 152 : 186} 200 148 ${rightSleeve} L218 268 L142 268 ${leftSleeveClose}`;
    return (
      <g>
        <path d={d} fill={fillRef} stroke="#000000" strokeOpacity="0.14" strokeWidth="0.9" />
        <path d={d} fill={`url(#${volumeId})`} />
        {!isBack && (
          <g>
            {/* Sculpted asymmetric knit ruffle collar */}
            <path
              d="M150 148 C144 162 152 176 164 182 C168 192 174 202 180 208 C176 190 172 172 164 152 Z"
              fill={secondaryColor ?? color}
              stroke="#000000"
              strokeOpacity="0.16"
              strokeWidth="0.8"
            />
            <path
              d="M210 148 C216 162 208 176 196 182 C192 190 186 196 180 200 C184 186 188 172 196 152 Z"
              fill={secondaryColor ?? color}
              stroke="#000000"
              strokeOpacity="0.16"
              strokeWidth="0.8"
            />
            <line x1="180" y1="186" x2="180" y2="268" stroke="#000000" strokeOpacity="0.18" strokeWidth="1" />
            {[194, 212, 230, 248].map((cy) => (
              <circle key={cy} cx="180" cy={cy} r="2.4" fill={buttonColor ?? "#F2EFE9"} stroke="#000000" strokeOpacity="0.15" strokeWidth="0.5" />
            ))}
          </g>
        )}
      </g>
    );
  }

  if (cut === "vest_shirt") {
    const shirtD = `M162 148 L198 148 ${rightSleeve} L218 272 L142 272 ${leftSleeveClose}`;
    const vestD = isBack
      ? "M154 150 L206 150 L224 162 L222 194 L217 268 L143 268 L138 194 L136 162 Z"
      : "M154 150 L170 150 L180 184 L190 150 L206 150 L224 162 L222 194 L217 268 L143 268 L138 194 L136 162 Z";
    return (
      <g>
        <path d={shirtD} fill={secondaryColor ?? "#F7F7F5"} stroke="#D2D2CE" strokeWidth="0.8" />
        <path d={shirtD} fill={`url(#${volumeId})`} opacity="0.55" />
        <path d={vestD} fill={color} stroke="#000000" strokeOpacity="0.14" strokeWidth="0.9" />
        <path d={vestD} fill={`url(#${volumeId})`} />
        {!isBack && (
          <>
            <line x1="180" y1="184" x2="180" y2="268" stroke="#000000" strokeOpacity="0.22" strokeWidth="1" />
            {[196, 214, 232, 250].map((cy) => (
              <circle key={cy} cx="180" cy={cy} r="2.3" fill={buttonColor ?? "#36383B"} />
            ))}
          </>
        )}
        {beltColor && (
          <g>
            <rect x="142" y="251" width="76" height="7" rx="1.5" fill={beltColor} />
            {!isBack && <rect x="175" y="250" width="10" height="9" rx="1" fill="#C7B89C" />}
          </g>
        )}
      </g>
    );
  }

  if (cut === "offshoulder") {
    const bodyD = !isBack
      ? "M121 174 Q180 182 239 174 C246 202 251 248 254 316 L237 316 C233 252 228 214 224 196 L217 270 L143 270 L138 196 C124 210 109 225 100 232 C108 244 118 260 127 273 L114 286 C100 268 83 246 74 232 C86 212 106 186 121 174 Z"
      : "M119 174 Q180 182 241 174 C247 202 250 248 252 320 L236 320 C233 252 228 214 225 196 L217 270 L143 270 L135 196 C131 214 126 252 123 320 L107 320 C110 248 113 202 119 174 Z";
    return (
      <g>
        <path d={bodyD} fill={fillRef} stroke="#000000" strokeOpacity="0.12" strokeWidth="0.9" />
        <path d={bodyD} fill={`url(#${volumeId})`} />
        <path
          d="M120 174 Q180 183 240 174 L236 192 Q180 201 124 192 Z"
          fill={fillRef}
          stroke="#000000"
          strokeOpacity="0.12"
          strokeWidth="0.8"
        />
      </g>
    );
  }

  if (cut === "peplum") {
    const d = !isBack
      ? `M162 148 Q180 158 198 148 ${rightSleeve} L216 254 C228 276 236 298 238 320 Q180 330 122 320 C124 298 132 276 144 254 ${leftSleeveClose}`
      : `M162 148 Q180 153 198 148 ${rightSleeve} L216 254 C228 276 236 298 238 320 Q180 330 122 320 C124 298 132 276 144 254 ${leftSleeveClose}`;
    return (
      <g>
        <path d={d} fill={fillRef} stroke="#000000" strokeOpacity="0.16" strokeWidth="0.9" />
        <path d={d} fill={`url(#${volumeId})`} />
        {beltColor && (
          <g>
            <rect x="142" y="249" width="76" height="9.5" rx="2" fill={beltColor} />
            {!isBack && <rect x="175" y="248" width="10" height="11.5" rx="1.5" fill="#C9A875" />}
          </g>
        )}
      </g>
    );
  }

  if (cut === "raglan") {
    const torsoD = "M162 148 Q180 158 198 148 L224 192 L218 274 L142 274 L138 192 Z";
    const rightRaglan = `M198 148 ${rightSleeve} Z`;
    const leftRaglan = !isBack
      ? "M162 148 L126 160 C108 178 85 212 74 232 C83 246 100 268 114 286 L127 273 C118 260 108 244 100 232 C109 224 124 206 138 192 Z"
      : "M162 148 L119 162 C113 190 109 242 107 320 L123 320 C126 252 130 214 134 194 Z";
    return (
      <g>
        <path d={torsoD} fill={color} stroke="#000000" strokeOpacity="0.1" strokeWidth="0.8" />
        <path d={leftRaglan} fill={secondaryColor ?? "#4C342B"} />
        <path d={rightRaglan} fill={secondaryColor ?? "#4C342B"} />
        <path d={torsoD} fill={`url(#${volumeId})`} />
        <path d={leftRaglan} fill={`url(#${volumeId})`} />
        <path d={rightRaglan} fill={`url(#${volumeId})`} />
      </g>
    );
  }

  const hemY = cut === "hoodie" || cut === "cardigan_buttons" ? 282 : 268;
  const neckDip = isBack ? 152 : cut === "cardigan_buttons" ? 182 : 160;
  const d = `M162 148 Q180 ${neckDip} 198 148 ${rightSleeve} L218 ${hemY} L142 ${hemY} ${leftSleeveClose}`;

  return (
    <g>
      <path d={d} fill={fillRef} stroke="#000000" strokeOpacity="0.12" strokeWidth="0.9" />
      <path d={d} fill={`url(#${volumeId})`} />

      {/* Realistic waist fabric creases matching reference */}
      <path
        d="M150 236 Q180 241 210 236 M148 250 Q180 255 212 250"
        fill="none"
        stroke="#000000"
        strokeOpacity="0.12"
        strokeWidth="0.95"
      />

      {!isBack && cut === "choker_blouse" && (
        <g>
          <rect x="166" y="132" width="28" height="7" rx="3" fill={color} />
          <ellipse cx="180" cy="162" rx="7" ry="4.5" fill="#F0F1F4" />
        </g>
      )}

      {!isBack && cut === "cutout_top" && (
        <path d="M168 160 Q180 174 192 160 Q180 165 168 160 Z" fill="#F0F1F4" />
      )}

      {!isBack && (cut === "cardigan_buttons" || cut === "cardigan_polo") && (
        <g>
          <line x1="180" y1="166" x2="180" y2={hemY} stroke="#000000" strokeOpacity="0.16" strokeWidth="1" />
          {[184, 206, 228, 250].map((cy) => (
            <circle key={cy} cx="180" cy={cy} r="2.4" fill={buttonColor ?? "#3A2C24"} />
          ))}
        </g>
      )}

      {!isBack && cut === "hoodie" && (
        <line x1="180" y1="156" x2="180" y2={hemY} stroke="#000000" strokeOpacity="0.24" strokeWidth="1.2" />
      )}

      {beltColor && (
        <g>
          <rect x="142" y="253" width="76" height="7" rx="1.5" fill={beltColor} />
          {!isBack && <rect x="175" y="252" width="10" height="9" rx="1" fill="#C9B38C" />}
        </g>
      )}
    </g>
  );
}

function MannequinOuterwearLayer({
  spec,
  leatherShineId,
  volumeId,
  isBack,
}: {
  spec: OuterwearVisualSpec;
  leatherShineId: string;
  volumeId: string;
  isBack: boolean;
}) {
  const { cut, color, collarColor, isLeather, hasFurCollar } = spec;
  const hemY =
    cut === "long_fur_parka"
      ? 392
      : cut === "fluffy_zip_cardigan"
        ? 294
        : cut === "contrast_bomber"
          ? 276
          : 266;

  if (isBack) {
    const backD = `M160 148 L200 148 C226 152 242 156 247 174 C252 198 255 246 257 320 L235 320 C233 252 229 214 225 194 L224 ${hemY} L136 ${hemY} L135 194 C131 214 127 252 124 320 L103 320 C105 246 108 198 113 174 C118 156 134 152 160 148 Z`;
    return (
      <g>
        <path d={backD} fill={color} stroke="#000000" strokeOpacity="0.2" strokeWidth="0.9" />
        <path d={backD} fill={isLeather ? `url(#${leatherShineId})` : `url(#${volumeId})`} />
        <line x1="180" y1="162" x2="180" y2={hemY} stroke="#000000" strokeOpacity="0.22" strokeWidth="1" />
        {hasFurCollar && (
          <path
            d="M144 150 Q180 138 216 150 C220 162 206 174 180 174 C154 174 140 162 144 150 Z"
            fill={collarColor ?? "#CBB89D"}
            stroke="#000000"
            strokeOpacity="0.16"
            strokeWidth="0.8"
          />
        )}
      </g>
    );
  }

  // Front open panels revealing inner top + smooth rounded shoulder caps
  const leftPanelD = `M160 148 C144 150 130 153 119 160 C102 178 79 212 70 232 C80 248 98 270 113 288 L128 274 C118 260 109 244 100 232 C110 223 124 206 138 194 L136 ${hemY} L168 ${hemY} L170 172 Z`;
  const rightPanelD = `M200 148 C224 152 241 156 246 172 C252 196 256 244 258 316 L236 316 C233 250 229 212 224 194 L224 ${hemY} L192 ${hemY} L190 172 Z`;

  return (
    <g>
      <path d={leftPanelD} fill={color} stroke="#000000" strokeOpacity="0.22" strokeWidth="0.9" />
      <path d={rightPanelD} fill={color} stroke="#000000" strokeOpacity="0.22" strokeWidth="0.9" />
      <path d={leftPanelD} fill={isLeather ? `url(#${leatherShineId})` : `url(#${volumeId})`} />
      <path d={rightPanelD} fill={isLeather ? `url(#${leatherShineId})` : `url(#${volumeId})`} />

      {cut === "utility_jacket" && (
        <g>
          {/* Two structured front flap pockets */}
          <rect x="142" y="210" width="24" height="36" rx="1.5" fill={color} stroke="#000000" strokeOpacity="0.22" strokeWidth="0.8" />
          <path d="M142 210 L166 210 L154 220 Z" fill={collarColor ?? color} stroke="#000000" strokeOpacity="0.2" strokeWidth="0.7" />
          <rect x="194" y="210" width="24" height="36" rx="1.5" fill={color} stroke="#000000" strokeOpacity="0.22" strokeWidth="0.8" />
          <path d="M194 210 L218 210 L206 220 Z" fill={collarColor ?? color} stroke="#000000" strokeOpacity="0.2" strokeWidth="0.7" />
          {/* Silver zipper hint */}
          <line x1="168" y1="166" x2="168" y2={hemY} stroke="#D8D9DC" strokeWidth="1.2" />
          <line x1="192" y1="166" x2="192" y2={hemY} stroke="#D8D9DC" strokeWidth="1.2" />
        </g>
      )}

      {cut === "long_fur_parka" && (
        <path
          d="M136 258 L168 258 M192 258 L224 258"
          stroke="#FFFFFF"
          strokeOpacity="0.25"
          strokeWidth="1.8"
          strokeDasharray="3 2"
        />
      )}

      {hasFurCollar && (
        <g>
          <path
            d="M142 152 C148 140 163 138 173 148 L170 176 C153 177 139 167 142 152 Z"
            fill={collarColor ?? "#CBB89D"}
            stroke="#000000"
            strokeOpacity="0.15"
            strokeWidth="0.8"
          />
          <path
            d="M218 152 C212 140 197 138 187 148 L190 176 C207 177 221 167 218 152 Z"
            fill={collarColor ?? "#CBB89D"}
            stroke="#000000"
            strokeOpacity="0.15"
            strokeWidth="0.8"
          />
        </g>
      )}

      {!hasFurCollar && collarColor && (
        <g>
          <path
            d="M160 146 L146 164 L168 172 L171 154 Z"
            fill={collarColor}
            stroke="#000000"
            strokeOpacity="0.14"
            strokeWidth="0.8"
          />
          <path
            d="M200 146 L214 164 L192 172 L189 154 Z"
            fill={collarColor}
            stroke="#000000"
            strokeOpacity="0.14"
            strokeWidth="0.8"
          />
        </g>
      )}
    </g>
  );
}
