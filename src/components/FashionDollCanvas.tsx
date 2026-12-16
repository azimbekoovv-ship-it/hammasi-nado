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
  top?: TopVisualSpec | null;
  topKey?: string;
  bottom?: BottomVisualSpec | null;
  bottomKey?: string;
  outerwear?: OuterwearVisualSpec | null;
  outerwearKey?: string;
  shoes?: ShoeVisualSpec | null;
  shoesKey?: string;
}

export function FashionDollCanvas({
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
  const skinGradId = `skin-${uid}`;
  const hairGradId = `hair-${uid}`;
  const leatherShineId = `leather-${uid}`;
  const podiumGradId = `podium-${uid}`;

  // Wide pants naturally drape over shoes/boots; skirts & culottes reveal boots cleanly
  const bottomCoversBoots =
    bottom &&
    bottom.cut !== "midi_skirt" &&
    bottom.cut !== "maxi_skirt" &&
    bottom.cut !== "culottes";

  return (
    <div
      data-testid="fashion-doll-stage"
      className="relative flex h-full w-full items-center justify-center select-none"
    >
      <svg
        viewBox="0 0 360 640"
        className="h-full max-h-[595px] w-auto drop-shadow-[0_14px_28px_rgba(0,0,0,0.08)]"
        role="img"
        aria-label="Кукла-модель примерочной Hammasi Nado"
      >
        <defs>
          {/* Soft porcelain studio skin */}
          <linearGradient id={skinGradId} x1="0" y1="0" x2="1" y2="0.15">
            <stop offset="0%" stopColor="#F5DDD0" />
            <stop offset="48%" stopColor="#F8E4D8" />
            <stop offset="100%" stopColor="#E6C7B7" />
          </linearGradient>

          {/* Editorial dark espresso-black hair */}
          <linearGradient id={hairGradId} x1="0.2" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor="#262120" />
            <stop offset="45%" stopColor="#171414" />
            <stop offset="100%" stopColor="#0E0C0C" />
          </linearGradient>

          {/* Subtle leather sheen */}
          <linearGradient id={leatherShineId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
            <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.03" />
            <stop offset="68%" stopColor="#000000" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.1" />
          </linearGradient>

          {/* Sculptural studio pedestal */}
          <linearGradient id={podiumGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#DCDCDC" />
          </linearGradient>

          {/* Dynamic stripe pattern for striped knits */}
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

          {/* Subtle plaid pattern */}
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
              strokeOpacity="0.7"
            />
            <path
              d="M0 14 H18 M14 0 V18"
              stroke="#D8DFEC"
              strokeWidth="0.9"
              strokeOpacity="0.35"
            />
          </pattern>

          {/* Subtle knit rib pattern */}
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
              strokeOpacity="0.065"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        {/* ====== 1. CIRCULAR ARCHITECTURAL PEDESTAL ====== */}
        <g aria-hidden="true">
          <ellipse
            cx="180"
            cy="606"
            rx="112"
            ry="20"
            fill="#000000"
            opacity="0.08"
          />
          <path
            d="M72 588 L72 601 A108 18 0 0 0 288 601 L288 588 Z"
            fill="#D4D4D4"
            stroke="#BFBFBF"
            strokeWidth="0.8"
          />
          <ellipse
            cx="180"
            cy="588"
            rx="108"
            ry="18"
            fill={`url(#${podiumGradId})`}
            stroke="#CFCFCF"
            strokeWidth="0.9"
          />
          {/* Grounded shadow under doll's feet */}
          <ellipse
            cx="155"
            cy="590"
            rx="22"
            ry="4.5"
            fill="#000000"
            opacity="0.16"
          />
          <ellipse
            cx="205"
            cy="590"
            rx="22"
            ry="4.5"
            fill="#000000"
            opacity="0.16"
          />
        </g>

        {/* ====== 2. HAIR BACK SILHOUETTE ====== */}
        <path
          d="M150 56 C140 82 135 128 139 178 C154 184 206 184 221 178 C225 128 220 82 210 56 C201 32 159 32 150 56 Z"
          fill={`url(#${hairGradId})`}
        />

        {/* ====== 3. BASE EDITORIAL DOLL BODY ====== */}
        <g id="doll-base-body">
          {/* Neck */}
          <path
            d="M170 92 L190 92 L192 124 L168 124 Z"
            fill={`url(#${skinGradId})`}
          />
          {/* Subtle neck shadow */}
          <path
            d="M170 94 Q180 105 190 94 L190 104 Q180 112 170 104 Z"
            fill="#C9A392"
            opacity="0.35"
          />

          {/* Left Arm + Hand */}
          <path
            d="M137 132 C129 148 123 196 118 242 C115 268 113 288 112 299 C110 309 112 321 118 323 C122 324 125 316 125 305 C127 294 132 252 137 216 C141 190 146 168 150 156 Z"
            fill={`url(#${skinGradId})`}
          />
          {/* Right Arm + Hand */}
          <path
            d="M223 132 C231 148 237 196 242 242 C245 268 247 288 248 299 C250 309 248 321 242 323 C238 324 235 316 235 305 C233 294 228 252 223 216 C219 190 214 168 210 156 Z"
            fill={`url(#${skinGradId})`}
          />

          {/* Torso + Hips */}
          <path
            d="M168 122 C154 125 142 128 137 134 C140 152 146 170 149 188 C152 206 156 224 155 238 C153 254 140 272 140 294 C140 310 154 322 180 322 C206 322 220 310 220 294 C220 272 207 254 205 238 C204 224 208 206 211 188 C214 170 220 152 223 134 C218 128 206 125 192 122 Z"
            fill={`url(#${skinGradId})`}
          />
          {/* Subtle collarbone lines */}
          <path
            d="M156 135 Q168 140 177 137 M204 135 Q192 140 183 137"
            fill="none"
            stroke="#C9A392"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.55"
          />

          {/* Left Leg + Foot */}
          <path
            d="M140 292 C140 342 144 402 147 446 C149 484 147 528 150 564 C150 574 146 585 148 589 C150 592 162 592 164 587 C165 581 163 572 163 563 C166 528 170 484 171 446 C173 402 177 352 179 316 Z"
            fill={`url(#${skinGradId})`}
          />
          {/* Right Leg + Foot */}
          <path
            d="M220 292 C220 342 216 402 213 446 C211 484 213 528 210 564 C210 574 214 585 212 589 C210 592 198 592 196 587 C195 581 197 572 197 563 C194 528 190 484 189 446 C187 402 183 352 181 316 Z"
            fill={`url(#${skinGradId})`}
          />
          {/* Subtle knee contour shading */}
          <path
            d="M153 446 Q159 450 165 446 M195 446 Q201 450 207 446"
            fill="none"
            stroke="#CFA998"
            strokeWidth="1"
            opacity="0.45"
          />

          {/* Tasteful Minimalist Strapless Studio Bodysuit (no straps peeking under off-shoulder tops) */}
          <path
            d="M151 164 Q180 170 209 164 C209 194 205 224 205 239 C207 254 219 272 219 294 L217 326 L184 326 L180 315 L176 326 L143 326 L141 294 C141 272 153 254 155 239 C155 224 151 194 151 164 Z"
            fill="#E7E2DC"
            stroke="#D5CEC6"
            strokeWidth="0.9"
          />
          <line
            x1="154"
            y1="238"
            x2="206"
            y2="238"
            stroke="#D2CAC1"
            strokeWidth="0.8"
          />
        </g>

        {/* ====== 4. HEAD & EDITORIAL FACE (9-head runway proportions) ====== */}
        <g id="doll-head">
          <ellipse cx="180" cy="69" rx="19.5" ry="26" fill={`url(#${skinGradId})`} />
          {/* Soft brows */}
          <path
            d="M168 61 Q172.5 59.5 176.5 61 M183.5 61 Q187.5 59.5 192 61"
            fill="none"
            stroke="#3A2D2A"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          {/* Calm almond eyes */}
          <ellipse cx="172" cy="66.5" rx="2.7" ry="1.8" fill="#1D1716" />
          <ellipse cx="188" cy="66.5" rx="2.7" ry="1.8" fill="#1D1716" />
          <circle cx="172.8" cy="66" r="0.6" fill="#FFFFFF" opacity="0.85" />
          <circle cx="188.8" cy="66" r="0.6" fill="#FFFFFF" opacity="0.85" />
          {/* Minimal nose hint */}
          <path
            d="M180 69 L179.2 75 Q180 76.2 181.5 75.3"
            fill="none"
            stroke="#C7A08F"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
          {/* Soft muted rose lip */}
          <path
            d="M174.5 81.5 Q180 79.8 185.5 81.5 Q180 85 174.5 81.5 Z"
            fill="#C77E7B"
          />
          {/* Subtle blush */}
          <ellipse cx="168" cy="73.5" rx="3.8" ry="1.8" fill="#DC9892" opacity="0.2" />
          <ellipse cx="192" cy="73.5" rx="3.8" ry="1.8" fill="#DC9892" opacity="0.2" />
        </g>

        {/* ====== 5. SHOES LAYER (under wide pants, over bare legs) ====== */}
        <AnimatePresence>
          {shoes && (
            <motion.g
              key={shoesKey ?? shoes.cut}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <DollShoesLayer spec={shoes} shineId={leatherShineId} />
            </motion.g>
          )}
        </AnimatePresence>

        {/* ====== 6. BOTTOM LAYER (Trousers / Jeans / Skirt) ====== */}
        <AnimatePresence>
          {bottom && (
            <motion.g
              key={bottomKey ?? bottom.cut}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "180px 340px" }}
            >
              <DollBottomLayer spec={bottom} />
            </motion.g>
          )}
        </AnimatePresence>

        {/* Re-render footwear toes cleanly when wide pants drape above shoes */}
        {shoes && bottomCoversBoots && (
          <g aria-hidden="true">
            <DollShoeToesPeek spec={shoes} />
          </g>
        )}

        {/* ====== 7. TOP LAYER (Sweaters / Blouses / Longsleeves / Vests) ====== */}
        <AnimatePresence>
          {top && (
            <motion.g
              key={topKey ?? top.cut}
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "180px 190px" }}
            >
              <DollTopLayer
                spec={top}
                stripeId={stripeId}
                plaidId={plaidId}
                ribId={ribId}
              />
            </motion.g>
          )}
        </AnimatePresence>

        {/* ====== 8. OUTERWEAR LAYER (Open Jackets / Parka / Cardigan) ====== */}
        <AnimatePresence>
          {outerwear && (
            <motion.g
              key={outerwearKey ?? outerwear.cut}
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "180px 195px" }}
            >
              <DollOuterwearLayer
                spec={outerwear}
                leatherShineId={leatherShineId}
              />
            </motion.g>
          )}
        </AnimatePresence>

        {/* ====== 9. HAIR FRONT CROWN & FRAMING STRANDS (Over Collars) ====== */}
        <g id="doll-hair-front">
          <path
            d="M155 56 C158 34 202 34 205 56 C203 44 190 42 180 46 C170 42 157 44 155 56 Z"
            fill={`url(#${hairGradId})`}
          />
          {/* Curtain bangs & soft framing strands */}
          <path
            d="M180 41 C172 44 162 54 156 72 C152 90 151 118 153 142 C148 122 146 92 151 64 C155 44 167 36 180 37 Z"
            fill={`url(#${hairGradId})`}
          />
          <path
            d="M180 41 C188 44 198 54 204 72 C208 90 209 118 207 142 C212 122 214 92 209 64 C205 44 193 36 180 37 Z"
            fill={`url(#${hairGradId})`}
          />
          {/* Subtle crown sheen */}
          <path
            d="M167 44 Q180 40 193 44"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.16"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
}

/* ============================================================================
   GARMENT LAYER RENDERERS
   ============================================================================ */

function DollShoesLayer({
  spec,
  shineId,
}: {
  spec: ShoeVisualSpec;
  shineId: string;
}) {
  const { cut, color, soleColor = "#0C0C0D" } = spec;

  if (cut === "tall_boots") {
    return (
      <g>
        {/* Left boot */}
        <path
          d="M146 436 L172 438 L166 566 L165 591 C159 594 148 593 145 588 L149 564 Z"
          fill={color}
          stroke="#0A0A0A"
          strokeOpacity="0.25"
          strokeWidth="0.8"
        />
        <path
          d="M146 436 L172 438 L166 566 L165 591 C159 594 148 593 145 588 L149 564 Z"
          fill={`url(#${shineId})`}
        />
        {/* Right boot */}
        <path
          d="M188 438 L214 436 L211 564 L215 588 C212 593 201 594 195 591 L194 566 Z"
          fill={color}
          stroke="#0A0A0A"
          strokeOpacity="0.25"
          strokeWidth="0.8"
        />
        <path
          d="M188 438 L214 436 L211 564 L215 588 C212 593 201 594 195 591 L194 566 Z"
          fill={`url(#${shineId})`}
        />
        {/* Crisp boot soles */}
        <path d="M145 589 Q155 594 165 591" stroke={soleColor} strokeWidth="2.5" fill="none" />
        <path d="M195 591 Q205 594 215 589" stroke={soleColor} strokeWidth="2.5" fill="none" />
      </g>
    );
  }

  if (cut === "ankle_boots") {
    return (
      <g>
        <path
          d="M148 528 L165 529 L164 589 C158 594 148 593 145 588 L149 564 Z"
          fill={color}
        />
        <path
          d="M195 529 L212 528 L211 564 L215 588 C212 593 202 594 196 589 Z"
          fill={color}
        />
        <path
          d="M148 528 L165 529 L164 589 C158 594 148 593 145 588 L149 564 Z"
          fill={`url(#${shineId})`}
        />
        <path
          d="M195 529 L212 528 L211 564 L215 588 C212 593 202 594 196 589 Z"
          fill={`url(#${shineId})`}
        />
        <path d="M145 589 Q155 594 164 590" stroke={soleColor} strokeWidth="2.4" fill="none" />
        <path d="M196 590 Q205 594 215 589" stroke={soleColor} strokeWidth="2.4" fill="none" />
      </g>
    );
  }

  if (cut === "sneakers") {
    return (
      <g>
        <path
          d="M149 568 L164 568 L165 589 C158 593 147 592 144 587 Z"
          fill={color}
          stroke="#C8C4BC"
          strokeWidth="0.9"
        />
        <path
          d="M196 568 L211 568 L216 587 C213 592 202 593 195 589 Z"
          fill={color}
          stroke="#C8C4BC"
          strokeWidth="0.9"
        />
        <path d="M144 588 Q155 593 165 590" stroke={soleColor} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <path d="M195 590 Q205 593 216 588" stroke={soleColor} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </g>
    );
  }

  // Loafers
  return (
    <g>
      <path
        d="M149 573 Q156 579 164 573 L165 589 C158 593 148 593 145 588 Z"
        fill={color}
      />
      <path
        d="M196 573 Q204 579 211 573 L215 588 C212 593 202 593 195 589 Z"
        fill={color}
      />
      <line x1="148" y1="581" x2="164" y2="581" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.2" />
      <line x1="196" y1="581" x2="212" y2="581" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.2" />
    </g>
  );
}

function DollShoeToesPeek({ spec }: { spec: ShoeVisualSpec }) {
  return (
    <g>
      <path
        d="M145 578 L165 578 L165 590 C158 594 148 593 144 588 Z"
        fill={spec.color}
      />
      <path
        d="M195 578 L215 578 L216 588 C212 593 202 594 195 590 Z"
        fill={spec.color}
      />
    </g>
  );
}

function DollBottomLayer({ spec }: { spec: BottomVisualSpec }) {
  const { cut, color, beltColor } = spec;

  if (cut === "midi_skirt" || cut === "maxi_skirt") {
    const bottomY = cut === "maxi_skirt" ? 566 : 494;
    const spread = cut === "maxi_skirt" ? 49 : 41;
    return (
      <g>
        <path
          d={`M153 235 L207 235 C215 262 222 284 223 306 L${180 + spread} ${bottomY} Q180 ${bottomY + 8} ${180 - spread} ${bottomY} L137 306 C138 284 145 262 153 235 Z`}
          fill={color}
          stroke="#000000"
          strokeOpacity="0.14"
          strokeWidth="0.9"
        />
        {/* Soft fabric vertical drape */}
        <path
          d={`M166 250 L160 ${bottomY + 1} M194 250 L200 ${bottomY + 1}`}
          stroke="#000000"
          strokeOpacity="0.16"
          strokeWidth="1.2"
        />
        <path
          d={`M180 248 L180 ${bottomY + 2}`}
          stroke="#FFFFFF"
          strokeOpacity="0.06"
          strokeWidth="1"
        />
      </g>
    );
  }

  if (cut === "culottes") {
    return (
      <g>
        <path
          d="M153 235 L207 235 C217 262 223 288 224 316 L232 496 L186 496 L180 322 L174 496 L128 496 L136 316 C137 288 143 262 153 235 Z"
          fill={color}
          stroke="#000000"
          strokeOpacity="0.14"
          strokeWidth="0.9"
        />
        {beltColor && (
          <g>
            <rect x="152" y="233" width="56" height="8" rx="2" fill={beltColor} />
            <rect x="176" y="232" width="8" height="10" rx="1.5" fill="#C9B38C" />
          </g>
        )}
      </g>
    );
  }

  // Trousers variants (palazzo, wide_trousers, cargo_wide, straight_jeans, relaxed_fleece)
  const isNarrower = cut === "straight_jeans";
  const hemY = cut === "straight_jeans" ? 570 : 580;
  const outerSpread = isNarrower ? 39 : cut === "palazzo" ? 52 : 46;
  const innerGap = isNarrower ? 10 : 5;

  return (
    <g>
      <path
        d={`M153 235 L207 235 C217 262 223 286 224 314 L${180 + outerSpread} ${hemY} L${180 + innerGap} ${hemY} L180 318 L${180 - innerGap} ${hemY} L${180 - outerSpread} ${hemY} L136 314 C137 286 143 262 153 235 Z`}
        fill={color}
        stroke="#000000"
        strokeOpacity="0.14"
        strokeWidth="0.9"
      />
      {/* Tailored trouser center crease */}
      <path
        d={`M160 258 L${180 - outerSpread / 2 - 4} ${hemY - 4} M200 258 L${180 + outerSpread / 2 + 4} ${hemY - 4}`}
        stroke="#000000"
        strokeOpacity="0.14"
        strokeWidth="1.1"
      />
      {/* Subtle center fly seam */}
      <line
        x1="180"
        y1="238"
        x2="180"
        y2="306"
        stroke="#000000"
        strokeOpacity="0.18"
        strokeWidth="1"
      />
      {/* Cargo side pockets */}
      {cut === "cargo_wide" && (
        <g opacity="0.24">
          <rect x="133" y="378" width="16" height="36" rx="2" fill="#000000" />
          <rect x="211" y="378" width="16" height="36" rx="2" fill="#000000" />
        </g>
      )}
      {/* Denim topstitch */}
      {cut === "straight_jeans" && (
        <path
          d="M154 252 Q162 260 164 270 M206 252 Q198 260 196 270"
          fill="none"
          stroke="#DCE6F2"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
      )}
      {/* Optional trouser belt */}
      {beltColor && (
        <g>
          <rect x="152" y="233" width="56" height="7.5" rx="1.5" fill={beltColor} />
          <rect x="176" y="232" width="8" height="9.5" rx="1" fill="#C4B49A" />
        </g>
      )}
    </g>
  );
}

function DollTopLayer({
  spec,
  stripeId,
  plaidId,
  ribId,
}: {
  spec: TopVisualSpec;
  stripeId: string;
  plaidId: string;
  ribId: string;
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

  if (cut === "vest_shirt") {
    return (
      <g>
        {/* Crisp White Shirt Sleeves & Hem underneath */}
        <path
          d="M167 121 L193 121 L225 133 C234 152 241 206 247 294 L233 295 C228 232 222 184 214 162 L211 264 L149 264 L146 162 C138 184 132 232 127 295 L113 294 C119 206 126 152 135 133 Z"
          fill={secondaryColor ?? "#F7F7F5"}
          stroke="#D6D6D2"
          strokeWidth="0.9"
        />
        {/* Crisp shirt collar */}
        <path
          d="M167 121 L180 138 L193 121 L187 117 L180 128 L173 117 Z"
          fill="#FFFFFF"
          stroke="#CFCFCC"
          strokeWidth="0.8"
        />
        {/* Tailored Grey Sleeveless Vest over Shirt */}
        <path
          d="M159 124 L173 124 L180 156 L187 124 L201 124 L212 136 L209 166 L208 256 L152 256 L151 166 L148 136 Z"
          fill={color}
          stroke="#000000"
          strokeOpacity="0.14"
          strokeWidth="0.9"
        />
        {/* Vest center seam & buttons */}
        <line x1="180" y1="156" x2="180" y2="256" stroke="#000000" strokeOpacity="0.2" strokeWidth="1" />
        {[174, 194, 214, 234].map((cy) => (
          <circle key={cy} cx="180" cy={cy} r="2.2" fill={buttonColor ?? "#36383B"} />
        ))}
        {beltColor && (
          <g>
            <rect x="150" y="229" width="60" height="6.5" rx="1.5" fill={beltColor} />
            <rect x="176" y="228" width="8" height="8.5" rx="1" fill="#C7B89C" />
          </g>
        )}
      </g>
    );
  }

  if (cut === "offshoulder") {
    return (
      <g>
        {/* Off-shoulder sleeves + torso leaving shoulders/collarbones bare */}
        <path
          d="M133 148 Q180 155 227 148 C236 172 242 220 246 294 L232 294 C228 236 221 190 214 172 L209 258 L151 258 L146 172 C139 190 132 236 128 294 L114 294 C118 220 124 172 133 148 Z"
          fill={fillRef}
          stroke="#000000"
          strokeOpacity="0.12"
          strokeWidth="0.9"
        />
        {/* Folded neckline lapel band */}
        <path
          d="M132 148 Q180 156 228 148 L225 164 Q180 172 135 164 Z"
          fill={fillRef}
          stroke="#000000"
          strokeOpacity="0.12"
          strokeWidth="0.9"
        />
      </g>
    );
  }

  if (cut === "asymmetric") {
    return (
      <g>
        <path
          d="M167 122 L200 124 L225 134 C234 156 241 210 246 293 L233 294 C228 232 221 182 213 162 L211 264 L149 264 L147 166 C139 186 132 234 127 294 L114 293 C119 214 125 168 134 148 Q154 144 167 122 Z"
          fill={fillRef}
          stroke="#000000"
          strokeOpacity="0.12"
          strokeWidth="0.9"
        />
        {beltColor && (
          <g>
            <rect x="150" y="232" width="60" height="6.5" rx="1.5" fill={beltColor} />
            <rect x="176" y="231" width="8" height="8.5" rx="1" fill="#C9B490" />
          </g>
        )}
      </g>
    );
  }

  if (cut === "peplum") {
    return (
      <g>
        {/* Dramatic full sleeves + cinched waist + flared peplum hem */}
        <path
          d="M166 122 Q180 130 194 122 L226 133 C238 160 245 214 247 290 L232 292 C228 230 221 182 213 164 L206 234 C216 254 224 276 226 296 Q180 306 134 296 C136 276 144 254 154 234 L147 164 C139 182 132 230 128 292 L113 290 C115 214 122 160 134 133 Z"
          fill={fillRef}
          stroke="#000000"
          strokeOpacity="0.16"
          strokeWidth="0.9"
        />
        {/* Peplum flare shadow lines */}
        <path
          d="M163 242 L152 296 M197 242 L208 296"
          stroke="#FFFFFF"
          strokeOpacity="0.1"
          strokeWidth="1.2"
        />
        {beltColor && (
          <g>
            <rect x="151" y="227" width="58" height="9" rx="2" fill={beltColor} />
            <rect x="175" y="226" width="10" height="11" rx="1.5" fill="#C9A875" />
          </g>
        )}
      </g>
    );
  }

  if (cut === "raglan") {
    return (
      <g>
        {/* Cream torso */}
        <path
          d="M166 122 Q180 131 194 122 L212 162 L211 262 L149 262 L148 162 Z"
          fill={color}
          stroke="#000000"
          strokeOpacity="0.1"
          strokeWidth="0.9"
        />
        {/* Contrast dark espresso raglan sleeves */}
        <path
          d="M166 122 L135 133 C126 156 119 210 113 292 L127 293 C132 230 139 182 148 162 Z"
          fill={secondaryColor ?? "#4C342B"}
        />
        <path
          d="M194 122 L225 133 C234 156 241 210 247 292 L233 293 C228 230 221 182 212 162 Z"
          fill={secondaryColor ?? "#4C342B"}
        />
        {/* Minimal chest graphic hint */}
        <line x1="168" y1="168" x2="192" y2="168" stroke={secondaryColor ?? "#4C342B"} strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />
      </g>
    );
  }

  // Standard architectural longsleeve / hoodie / cardigans / cowl / draped / choker / cutout
  const hemY = cut === "hoodie" || cut === "cardigan_buttons" ? 268 : 254;
  return (
    <g>
      <path
        d={`M166 121 Q180 ${cut === "cardigan_buttons" ? 154 : 131} 194 121 L226 133 C235 156 242 210 247 293 L233 294 C228 232 221 182 213 162 L210 ${hemY} L150 ${hemY} L147 162 C139 182 132 232 127 294 L113 293 C118 210 125 156 134 133 Z`}
        fill={fillRef}
        stroke="#000000"
        strokeOpacity="0.12"
        strokeWidth="0.9"
      />

      {/* Choker detail */}
      {cut === "choker_blouse" && (
        <g>
          <rect x="169" y="109" width="22" height="6.5" rx="3" fill={color} />
          <ellipse cx="180" cy="133" rx="6" ry="4" fill="#F4DCD0" />
        </g>
      )}

      {/* Architectural cutout neckline */}
      {cut === "cutout_top" && (
        <path d="M170 132 Q180 144 190 132 Q180 136 170 132 Z" fill="#F4DCD0" />
      )}

      {/* Soft draped cowl */}
      {(cut === "draped_top" || cut === "cowl_knit") && (
        <path
          d="M161 128 Q180 148 199 128 M165 136 Q180 153 195 136"
          fill="none"
          stroke="#000000"
          strokeOpacity="0.14"
          strokeWidth="1.2"
        />
      )}

      {/* Polo collar */}
      {cut === "cardigan_polo" && (
        <path
          d="M166 121 L179 138 L194 121 L188 117 L180 127 L172 117 Z"
          fill={secondaryColor ?? "#DDD8CC"}
          stroke="#000000"
          strokeOpacity="0.12"
          strokeWidth="0.8"
        />
      )}

      {/* Zip hoodie front */}
      {cut === "hoodie" && (
        <g>
          <path
            d="M162 120 Q180 136 198 120 Q192 108 180 112 Q168 108 162 120 Z"
            fill={secondaryColor ?? "#CBC8C0"}
          />
          <line x1="180" y1="128" x2="180" y2={hemY} stroke="#000000" strokeOpacity="0.22" strokeWidth="1.2" />
        </g>
      )}

      {/* Button placket for cardigans */}
      {(cut === "cardigan_buttons" || cut === "cardigan_polo") && (
        <g>
          <line x1="180" y1="138" x2="180" y2={hemY} stroke="#000000" strokeOpacity="0.16" strokeWidth="1" />
          {[156, 178, 200, 222, 244].map((cy) => (
            <circle key={cy} cx="180" cy={cy} r="2.3" fill={buttonColor ?? "#3A2C24"} />
          ))}
        </g>
      )}

      {/* Waist belt if included on top */}
      {beltColor && (
        <g>
          <rect x="150" y="232" width="60" height="6.5" rx="1.5" fill={beltColor} />
          <rect x="176" y="231" width="8" height="8.5" rx="1" fill="#C9B38C" />
        </g>
      )}
    </g>
  );
}

function DollOuterwearLayer({
  spec,
  leatherShineId,
}: {
  spec: OuterwearVisualSpec;
  leatherShineId: string;
}) {
  const { cut, color, collarColor, isLeather, hasFurCollar } = spec;
  const hemY =
    cut === "long_fur_parka"
      ? 374
      : cut === "fluffy_zip_cardigan"
        ? 276
        : cut === "contrast_bomber"
          ? 258
          : 248;

  // Open center front (x: 169..191) so the underlying sweater/blouse visibly peeks through!
  return (
    <g>
      {/* Left front panel + sleeve */}
      <path
        d={`M165 121 L131 133 C121 158 114 212 108 293 L126 294 C131 232 138 184 146 164 L145 ${hemY} L170 ${hemY} L171 144 Z`}
        fill={color}
        stroke="#000000"
        strokeOpacity="0.2"
        strokeWidth="0.9"
      />
      {/* Right front panel + sleeve */}
      <path
        d={`M195 121 L229 133 C239 158 246 212 252 293 L234 294 C229 232 222 184 214 164 L215 ${hemY} L190 ${hemY} L189 144 Z`}
        fill={color}
        stroke="#000000"
        strokeOpacity="0.2"
        strokeWidth="0.9"
      />

      {/* Specular leather sheen overlay */}
      {isLeather && (
        <g opacity="0.85">
          <path
            d={`M165 121 L131 133 C121 158 114 212 108 293 L126 294 C131 232 138 184 146 164 L145 ${hemY} L170 ${hemY} L171 144 Z`}
            fill={`url(#${leatherShineId})`}
          />
          <path
            d={`M195 121 L229 133 C239 158 246 212 252 293 L234 294 C229 232 222 184 214 164 L215 ${hemY} L190 ${hemY} L189 144 Z`}
            fill={`url(#${leatherShineId})`}
          />
        </g>
      )}

      {/* Drawstring waist detail for long parka */}
      {cut === "long_fur_parka" && (
        <path
          d="M145 238 L169 238 M191 238 L215 238"
          stroke="#FFFFFF"
          strokeOpacity="0.24"
          strokeWidth="1.8"
          strokeDasharray="3 2"
        />
      )}

      {/* Plush Shearling/Fur Shawl Collar for HN-05 / HN-06 / HN-07 */}
      {hasFurCollar && (
        <g>
          <path
            d="M148 125 C154 115 167 113 175 121 L172 146 C158 147 146 139 148 125 Z"
            fill={collarColor ?? "#CBB89D"}
            stroke="#000000"
            strokeOpacity="0.14"
            strokeWidth="0.8"
          />
          <path
            d="M212 125 C206 115 193 113 185 121 L188 146 C202 147 214 139 212 125 Z"
            fill={collarColor ?? "#CBB89D"}
            stroke="#000000"
            strokeOpacity="0.14"
            strokeWidth="0.8"
          />
          <path
            d="M154 128 Q163 135 170 133 M206 128 Q197 135 190 133"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.28"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Contrast Turn-Down Collar for Espresso Bomber HN-09 */}
      {!hasFurCollar && collarColor && (
        <g>
          <path
            d="M165 119 L154 135 L171 142 L173 125 Z"
            fill={collarColor}
            stroke="#000000"
            strokeOpacity="0.14"
            strokeWidth="0.8"
          />
          <path
            d="M195 119 L206 135 L189 142 L187 125 Z"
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
