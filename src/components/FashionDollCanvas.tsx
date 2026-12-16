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
  const mannequinBodyGrad = `m-body-${uid}`;
  const mannequinHeadGrad = `m-head-${uid}`;
  const mannequinLimbGrad = `m-limb-${uid}`;
  const hairGradId = `m-hair-${uid}`;
  const hairHighlightId = `m-hair-hi-${uid}`;
  const fabricVolumeId = `m-vol-${uid}`;
  const leatherShineId = `m-leather-${uid}`;
  const podiumGradId = `m-podium-${uid}`;

  const isBack = view === "back";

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
        viewBox="0 0 360 650"
        className="h-full max-h-[600px] w-auto"
        role="img"
        aria-label={
          isBack
            ? "Манекен Hammasi Nado — вид сзади"
            : "Манекен Hammasi Nado — вид спереди"
        }
      >
        <defs>
          {/* Matte-white sculptural boutique mannequin body gradient (3D studio lit) */}
          <linearGradient id={mannequinBodyGrad} x1="0" y1="0" x2="1" y2="0.12">
            <stop offset="0%" stopColor="#D7D8DC" />
            <stop offset="22%" stopColor="#F3F4F6" />
            <stop offset="48%" stopColor="#FFFFFF" />
            <stop offset="76%" stopColor="#EAEBEE" />
            <stop offset="100%" stopColor="#C8C9CE" />
          </linearGradient>

          {/* Sculpted faceless oval mannequin head radial studio lighting */}
          <radialGradient id={mannequinHeadGrad} cx="42%" cy="38%" r="62%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#F2F3F5" />
            <stop offset="85%" stopColor="#DCDDE2" />
            <stop offset="100%" stopColor="#C4C5CA" />
          </radialGradient>

          {/* Slender mannequin limbs cylindrical lighting */}
          <linearGradient id={mannequinLimbGrad} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#CECFD4" />
            <stop offset="35%" stopColor="#FAFAFB" />
            <stop offset="68%" stopColor="#EFEFF2" />
            <stop offset="100%" stopColor="#C6C7CC" />
          </linearGradient>

          {/* Glossy dark espresso-black wig/ponytail */}
          <linearGradient id={hairGradId} x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor="#2A2423" />
            <stop offset="42%" stopColor="#161313" />
            <stop offset="100%" stopColor="#090808" />
          </linearGradient>

          <linearGradient id={hairHighlightId} x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* 3D cylindrical fabric drape volume overlay applied to every garment */}
          <linearGradient id={fabricVolumeId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.2" />
            <stop offset="22%" stopColor="#FFFFFF" stopOpacity="0.1" />
            <stop offset="48%" stopColor="#FFFFFF" stopOpacity="0.14" />
            <stop offset="78%" stopColor="#000000" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.24" />
          </linearGradient>

          {/* Specular leather sheen */}
          <linearGradient id={leatherShineId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.26" />
            <stop offset="32%" stopColor="#FFFFFF" stopOpacity="0.04" />
            <stop offset="68%" stopColor="#000000" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.12" />
          </linearGradient>

          {/* Minimalist studio podium */}
          <linearGradient id={podiumGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#DCDDE0" />
          </linearGradient>

          {/* Dynamic stripe pattern */}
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

          {/* Dynamic plaid pattern */}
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

          {/* Dynamic ribbed knit pattern */}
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
              strokeOpacity="0.07"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        {/* ====== 1. MINIMAL STUDIO GROUND SHADOW & SUBTLE PEDESTAL ====== */}
        <g aria-hidden="true">
          <ellipse
            cx="180"
            cy="616"
            rx="110"
            ry="18"
            fill="#000000"
            opacity="0.07"
          />
          <path
            d="M74 600 L74 611 A106 16 0 0 0 286 611 L286 600 Z"
            fill="#D3D4D8"
            stroke="#C2C3C8"
            strokeWidth="0.7"
          />
          <ellipse
            cx="180"
            cy="600"
            rx="106"
            ry="16"
            fill={`url(#${podiumGradId})`}
            stroke="#D0D1D6"
            strokeWidth="0.8"
          />
          {/* Crisp contact shadows directly beneath both feet */}
          <ellipse
            cx="157"
            cy="601"
            rx="20"
            ry="4"
            fill="#000000"
            opacity="0.2"
          />
          <ellipse
            cx="203"
            cy="601"
            rx="20"
            ry="4"
            fill="#000000"
            opacity="0.2"
          />
        </g>

        {/* ====== 2. PONYTAIL BACK LAYER (Front view: draped behind shoulder) ====== */}
        {!isBack && (
          <g aria-hidden="true">
            {/* High ponytail crown bun peeking behind top of head */}
            <ellipse
              cx="180"
              cy="39"
              rx="17"
              ry="12"
              fill={`url(#${hairGradId})`}
            />
            {/* Wavy dark ponytail tail draping gracefully behind viewer's right shoulder */}
            <path
              d="M194 46 C209 62 214 96 207 132 C202 154 214 176 218 198 C207 194 198 182 195 162 C192 140 194 114 190 88 Z"
              fill={`url(#${hairGradId})`}
            />
            <path
              d="M161 52 C152 68 151 96 156 122 L204 122 C209 96 208 68 199 52 Z"
              fill={`url(#${hairGradId})`}
            />
          </g>
        )}

        {/* ====== 3. SCULPTURAL MATTE-WHITE FACELESS MANNEQUIN BODY ====== */}
        <g id="mannequin-base-body">
          {/* Neck */}
          <path
            d="M170 92 L190 92 L192 125 L168 125 Z"
            fill={`url(#${mannequinBodyGrad})`}
            stroke="#C7C8CE"
            strokeWidth="0.6"
          />
          {/* Soft ambient occlusion shadow beneath chin/head */}
          <path
            d="M170 94 Q180 106 190 94 L190 105 Q180 113 170 105 Z"
            fill="#9A9CA3"
            opacity="0.32"
          />

          {/* LEFT ARM (Front view: hand resting on hip like reference! Back view: relaxed straight) */}
          {!isBack ? (
            <path
              d="M137 132 C125 152 111 190 105 212 C102 222 106 232 117 240 L144 256 C149 259 154 254 150 248 L126 226 C122 221 122 215 125 208 C131 190 140 168 148 156 Z"
              fill={`url(#${mannequinLimbGrad})`}
              stroke="#C5C6CC"
              strokeWidth="0.65"
            />
          ) : (
            <path
              d="M137 132 C129 152 123 198 119 246 C117 272 115 292 114 305 C112 316 115 328 120 329 C125 330 127 320 127 308 C129 294 134 252 139 216 C143 190 147 168 150 156 Z"
              fill={`url(#${mannequinLimbGrad})`}
              stroke="#C5C6CC"
              strokeWidth="0.65"
            />
          )}

          {/* RIGHT ARM (Relaxed slender boutique stance) */}
          <path
            d="M223 132 C231 152 237 198 241 246 C243 272 245 292 246 305 C248 316 245 328 240 329 C235 330 233 320 233 308 C231 294 226 252 221 216 C217 190 213 168 210 156 Z"
            fill={`url(#${mannequinLimbGrad})`}
            stroke="#C5C6CC"
            strokeWidth="0.65"
          />

          {/* Sculpted Hourglass Mannequin Torso & Hips */}
          <path
            d="M168 122 C154 125 142 128 137 134 C140 154 146 172 149 190 C152 208 156 226 154 240 C151 258 135 276 136 300 C137 318 152 330 180 330 C208 330 223 318 224 300 C225 276 209 258 206 240 C204 226 208 208 211 190 C214 172 220 154 223 134 C218 128 206 125 192 122 Z"
            fill={`url(#${mannequinBodyGrad})`}
            stroke="#C7C8CE"
            strokeWidth="0.65"
          />

          {/* Subtle Sculpted 3D Mannequin Contour Shading (Collarbones / Bust / Back Spine) */}
          {!isBack ? (
            <g aria-hidden="true" opacity="0.35">
              <path
                d="M155 136 Q167 141 177 137 M205 136 Q193 141 183 137"
                fill="none"
                stroke="#9EA0A8"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              <path
                d="M152 178 Q165 194 178 184 M208 178 Q195 194 182 184"
                fill="none"
                stroke="#A5A7B0"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </g>
          ) : (
            <g aria-hidden="true" opacity="0.3">
              <line
                x1="180"
                y1="138"
                x2="180"
                y2="255"
                stroke="#9EA0A8"
                strokeWidth="1.2"
              />
              <path
                d="M158 152 Q165 174 162 192 M202 152 Q195 174 198 192"
                fill="none"
                stroke="#A5A7B0"
                strokeWidth="1.1"
              />
            </g>
          )}

          {/* Sculpted Athletic Legs (matching reference hourglass-to-ankle flow) */}
          <path
            d="M137 298 C135 346 142 406 148 450 C150 486 147 532 151 572 C151 582 146 593 149 598 C152 601 163 601 165 595 C166 588 164 579 164 570 C168 532 172 486 172 450 C174 406 177 356 179 322 Z"
            fill={`url(#${mannequinLimbGrad})`}
            stroke="#C7C8CE"
            strokeWidth="0.6"
          />
          <path
            d="M223 298 C225 346 218 406 212 450 C210 486 213 532 209 572 C209 582 214 593 211 598 C208 601 197 601 195 595 C194 588 196 579 196 570 C192 532 188 486 188 450 C186 406 183 356 181 322 Z"
            fill={`url(#${mannequinLimbGrad})`}
            stroke="#C7C8CE"
            strokeWidth="0.6"
          />

          {/* Subtle Mannequin Knee / Ankle Articulation Shading */}
          <path
            d="M153 450 Q159 455 166 450 M194 450 Q201 455 207 450"
            fill="none"
            stroke="#A5A7B0"
            strokeWidth="1"
            opacity="0.4"
          />

          {/* Minimalist Matte White Seamless Undergarment Contour (when slots are empty) */}
          <path
            d="M151 166 Q180 172 209 166 C209 196 205 226 205 241 C208 258 223 276 223 300 L220 330 L184 330 L180 318 L176 330 L140 330 L137 300 C137 276 152 258 155 241 C155 226 151 196 151 166 Z"
            fill="#ECECEF"
            fillOpacity="0.65"
            stroke="#D6D7DC"
            strokeWidth="0.7"
          />
        </g>

        {/* ====== 4. PURE FACELESS WHITE SCULPTURAL MANNEQUIN HEAD ====== */}
        <g id="mannequin-head">
          <path
            d="M180 41 C193 41 200 52 200 66 C200 80 191 96 180 98 C169 96 160 80 160 66 C160 52 167 41 180 41 Z"
            fill={`url(#${mannequinHeadGrad})`}
            stroke="#C8C9CE"
            strokeWidth="0.7"
          />
          {/* Subtle sculptural nose/brow light ridge only — 100% faceless mannequin */}
          {!isBack && (
            <path
              d="M180 54 L180 78"
              stroke="#FFFFFF"
              strokeOpacity="0.65"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}
        </g>

        {/* ====== 5. SHOES LAYER ====== */}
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

        {/* ====== 6. BOTTOM LAYER (Trousers / Jeans / Skirt) ====== */}
        <AnimatePresence>
          {bottom && (
            <motion.g
              key={`${view}-${bottomKey ?? bottom.cut}`}
              initial={{ opacity: 0, y: 10, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "180px 350px" }}
            >
              <MannequinBottomLayer
                spec={bottom}
                volumeId={fabricVolumeId}
                isBack={isBack}
              />
            </motion.g>
          )}
        </AnimatePresence>

        {/* Footwear toes/heels peeking cleanly under wide trousers */}
        {shoes && bottomCoversBoots && (
          <g aria-hidden="true">
            <MannequinShoePeek spec={shoes} />
          </g>
        )}

        {/* ====== 7. TOP LAYER (Sweaters / Blouses / Longsleeves / Vests) ====== */}
        <AnimatePresence>
          {top && (
            <motion.g
              key={`${view}-${topKey ?? top.cut}`}
              initial={{ opacity: 0, y: -10, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "180px 190px" }}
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

        {/* ====== 8. OUTERWEAR LAYER (Open Front / Tailored Back) ====== */}
        <AnimatePresence>
          {outerwear && (
            <motion.g
              key={`${view}-${outerwearKey ?? outerwear.cut}`}
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: "180px 195px" }}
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

        {/* Re-render bent white mannequin hand resting cleanly ON TOP of hip/garment in Front View! */}
        {!isBack && (
          <g aria-hidden="true">
            <path
              d="M137 244 C143 244 152 248 154 254 C155 258 148 261 141 259 L132 252 Z"
              fill={`url(#${mannequinLimbGrad})`}
              stroke="#BDBEC4"
              strokeWidth="0.6"
            />
            {/* Delicate sculpted fingers on hip */}
            <path
              d="M144 251 L152 253 M143 255 L150 257"
              stroke="#B5B6BC"
              strokeWidth="0.65"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* ====== 9. SIGNATURE DARK PONYTAIL & FRAMING HAIR ====== */}
        {!isBack ? (
          <g id="mannequin-hair-front">
            {/* Crown volume */}
            <path
              d="M158 58 C160 36 200 36 202 58 C197 46 188 45 180 48 C172 45 163 46 158 58 Z"
              fill={`url(#${hairGradId})`}
            />
            {/* Wispy framing bangs & tendrils matching reference */}
            <path
              d="M180 43 C172 47 162 58 158 78 C156 90 158 104 162 114 C153 104 150 86 154 66 C158 48 168 39 180 39 Z"
              fill={`url(#${hairGradId})`}
            />
            <path
              d="M180 43 C188 47 198 58 202 78 C204 90 202 104 198 114 C207 104 210 86 206 66 C202 48 192 39 180 39 Z"
              fill={`url(#${hairGradId})`}
            />
            {/* Glossy hair crown highlight */}
            <path
              d="M167 45 Q180 41 193 45"
              fill="none"
              stroke={`url(#${hairHighlightId})`}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        ) : (
          <g id="mannequin-hair-back">
            {/* Full back of head dark hair */}
            <path
              d="M158 62 C158 38 202 38 202 62 C202 82 195 96 180 96 C165 96 158 82 158 62 Z"
              fill={`url(#${hairGradId})`}
            />
            {/* Lush long wavy high ponytail flowing down upper back like reference */}
            <path
              d="M174 52 C192 48 208 66 206 94 C204 116 212 138 206 164 C201 186 198 208 188 224 C178 210 171 192 169 168 C166 144 160 120 164 96 C167 78 164 56 174 52 Z"
              fill={`url(#${hairGradId})`}
            />
            {/* Soft glossy wave highlights along the ponytail */}
            <path
              d="M183 68 C192 88 182 114 190 138 C196 156 186 180 185 204"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.16"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M174 86 C170 108 179 130 175 154"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.1"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
        )}
      </svg>
    </div>
  );
}

/* ============================================================================
   VOLUMETRIC 3D-SHADED GARMENT LAYERS FOR FRONT & BACK MANNEQUIN VIEWS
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
          d="M146 442 L173 444 L166 574 L166 599 C160 603 149 602 146 597 L150 572 Z"
          fill={color}
        />
        <path
          d="M187 444 L214 442 L210 572 L214 597 C211 602 200 603 194 599 L194 574 Z"
          fill={color}
        />
        <path
          d="M146 442 L173 444 L166 574 L166 599 C160 603 149 602 146 597 L150 572 Z"
          fill={`url(#${shineId})`}
        />
        <path
          d="M187 444 L214 442 L210 572 L214 597 C211 602 200 603 194 599 L194 574 Z"
          fill={`url(#${shineId})`}
        />
        {isBack && (
          <g opacity="0.22">
            <line x1="158" y1="448" x2="157" y2="594" stroke="#FFFFFF" strokeWidth="0.9" />
            <line x1="202" y1="448" x2="203" y2="594" stroke="#FFFFFF" strokeWidth="0.9" />
          </g>
        )}
        <path d="M146 598 Q156 603 166 600" stroke={soleColor} strokeWidth="2.6" fill="none" />
        <path d="M194 600 Q204 603 214 598" stroke={soleColor} strokeWidth="2.6" fill="none" />
      </g>
    );
  }

  if (cut === "ankle_boots") {
    return (
      <g>
        <path
          d="M149 536 L166 537 L165 598 C159 603 149 602 146 597 L150 572 Z"
          fill={color}
        />
        <path
          d="M194 537 L211 536 L210 572 L214 597 C211 602 201 603 195 598 Z"
          fill={color}
        />
        <path
          d="M149 536 L166 537 L165 598 C159 603 149 602 146 597 L150 572 Z"
          fill={`url(#${shineId})`}
        />
        <path
          d="M194 537 L211 536 L210 572 L214 597 C211 602 201 603 195 598 Z"
          fill={`url(#${shineId})`}
        />
        <path d="M146 598 Q156 603 165 599" stroke={soleColor} strokeWidth="2.5" fill="none" />
        <path d="M195 599 Q204 603 214 598" stroke={soleColor} strokeWidth="2.5" fill="none" />
      </g>
    );
  }

  if (cut === "sneakers") {
    return (
      <g>
        {/* Minimalist ribbed white socks like reference */}
        <path d="M150 546 L165 546 L165 578 L150 578 Z" fill="#FFFFFF" stroke="#D5D6DC" strokeWidth="0.7" />
        <path d="M195 546 L210 546 L210 578 L195 578 Z" fill="#FFFFFF" stroke="#D5D6DC" strokeWidth="0.7" />
        <path
          d="M149 576 L165 576 L166 598 C158 602 147 601 144 596 Z"
          fill={color}
          stroke="#C2C3C8"
          strokeWidth="0.9"
        />
        <path
          d="M195 576 L211 576 L216 596 C213 601 202 602 194 598 Z"
          fill={color}
          stroke="#C2C3C8"
          strokeWidth="0.9"
        />
        <path d="M144 597 Q155 602 166 599" stroke={soleColor} strokeWidth="3.8" fill="none" strokeLinecap="round" />
        <path d="M194 599 Q205 602 216 597" stroke={soleColor} strokeWidth="3.8" fill="none" strokeLinecap="round" />
      </g>
    );
  }

  return (
    <g>
      <path
        d="M150 580 Q157 586 165 580 L166 598 C159 602 149 602 146 597 Z"
        fill={color}
      />
      <path
        d="M195 580 Q203 586 210 580 L214 597 C211 602 201 602 194 598 Z"
        fill={color}
      />
      <line x1="149" y1="589" x2="165" y2="589" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.2" />
      <line x1="195" y1="589" x2="211" y2="589" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1.2" />
    </g>
  );
}

function MannequinShoePeek({ spec }: { spec: ShoeVisualSpec }) {
  return (
    <g>
      <path
        d="M146 586 L166 586 L166 599 C159 603 149 602 145 597 Z"
        fill={spec.color}
      />
      <path
        d="M194 586 L214 586 L215 597 C211 602 201 603 194 599 Z"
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

  if (cut === "midi_skirt" || cut === "maxi_skirt") {
    const bottomY = cut === "maxi_skirt" ? 574 : 500;
    const spread = cut === "maxi_skirt" ? 49 : 41;
    const d = `M153 237 L207 237 C217 264 224 288 225 312 L${180 + spread} ${bottomY} Q180 ${bottomY + 8} ${180 - spread} ${bottomY} L135 312 C136 288 143 264 153 237 Z`;
    return (
      <g>
        <path d={d} fill={color} stroke="#000000" strokeOpacity="0.14" strokeWidth="0.9" />
        <path d={d} fill={`url(#${volumeId})`} />
        {isBack ? (
          <line x1="180" y1="240" x2="180" y2={bottomY + 2} stroke="#000000" strokeOpacity="0.25" strokeWidth="1.1" />
        ) : (
          <path
            d={`M166 254 L160 ${bottomY + 1} M194 254 L200 ${bottomY + 1}`}
            stroke="#000000"
            strokeOpacity="0.16"
            strokeWidth="1.2"
          />
        )}
      </g>
    );
  }

  if (cut === "culottes") {
    const d =
      "M153 237 L207 237 C218 264 224 290 225 318 L233 502 L186 502 L180 326 L174 502 L127 502 L135 318 C136 290 142 264 153 237 Z";
    return (
      <g>
        <path d={d} fill={color} stroke="#000000" strokeOpacity="0.14" strokeWidth="0.9" />
        <path d={d} fill={`url(#${volumeId})`} />
        {beltColor && (
          <g>
            <rect x="152" y="235" width="56" height="8" rx="2" fill={beltColor} />
            {!isBack && <rect x="176" y="234" width="8" height="10" rx="1.5" fill="#C9B38C" />}
          </g>
        )}
      </g>
    );
  }

  const isNarrower = cut === "straight_jeans";
  const hemY = cut === "straight_jeans" ? 578 : 588;
  const outerSpread = isNarrower ? 39 : cut === "palazzo" ? 52 : 46;
  const innerGap = isNarrower ? 10 : 5;
  const d = `M153 237 L207 237 C218 264 224 290 225 318 L${180 + outerSpread} ${hemY} L${180 + innerGap} ${hemY} L180 324 L${180 - innerGap} ${hemY} L${180 - outerSpread} ${hemY} L135 318 C136 290 142 264 153 237 Z`;

  return (
    <g>
      <path d={d} fill={color} stroke="#000000" strokeOpacity="0.14" strokeWidth="0.9" />
      <path d={d} fill={`url(#${volumeId})`} />

      {isBack ? (
        <g opacity="0.24">
          {/* Sculpted back seat seam & welt pockets */}
          <path d="M180 239 L180 322" stroke="#000000" strokeWidth="1.2" />
          <path d="M148 272 Q162 276 172 272 M188 272 Q198 276 212 272" fill="none" stroke="#000000" strokeWidth="1.2" />
        </g>
      ) : (
        <>
          <path
            d={`M160 262 L${180 - outerSpread / 2 - 4} ${hemY - 4} M200 262 L${180 + outerSpread / 2 + 4} ${hemY - 4}`}
            stroke="#000000"
            strokeOpacity="0.15"
            strokeWidth="1.1"
          />
          <line x1="180" y1="240" x2="180" y2="310" stroke="#000000" strokeOpacity="0.18" strokeWidth="1" />
        </>
      )}

      {cut === "cargo_wide" && (
        <g opacity="0.22">
          <rect x="132" y="384" width="16" height="36" rx="2" fill="#000000" />
          <rect x="212" y="384" width="16" height="36" rx="2" fill="#000000" />
        </g>
      )}

      {beltColor && (
        <g>
          <rect x="152" y="235" width="56" height="7.5" rx="1.5" fill={beltColor} />
          {!isBack && <rect x="176" y="234" width="8" height="9.5" rx="1" fill="#C4B49A" />}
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

  // Left sleeve path adapts seamlessly to bent hip pose (front) vs straight pose (back)!
  const leftSleevePath = (shoulderY = 133) =>
    !isBack
      ? `L134 ${shoulderY} C121 154 109 190 104 212 C101 222 106 232 118 240 L138 252 L145 242 L126 225 C122 220 122 214 125 207 C131 190 140 168 148 158`
      : `L134 ${shoulderY} C125 156 118 210 113 296 L127 297 C132 234 139 184 147 162`;

  const rightSleevePath = (shoulderY = 133) =>
    `L226 ${shoulderY} C235 156 242 210 247 296 L233 297 C228 234 221 184 213 162`;

  if (cut === "vest_shirt") {
    const shirtD = `M166 121 L194 121 ${rightSleevePath(133)} L210 264 L150 264 L148 158 ${!isBack ? "C140 168 131 190 125 207 C122 214 122 220 126 225 L145 242 L138 252 L118 240 C106 232 101 222 104 212 C109 190 121 154 134 133 Z" : "L147 162 C139 184 132 234 127 297 L113 296 C118 210 125 156 134 133 Z"}`;
    const vestD = isBack
      ? "M159 124 L201 124 L212 136 L209 166 L208 256 L152 256 L151 166 L148 136 Z"
      : "M159 124 L173 124 L180 156 L187 124 L201 124 L212 136 L209 166 L208 256 L152 256 L151 166 L148 136 Z";
    return (
      <g>
        <path d={shirtD} fill={secondaryColor ?? "#F7F7F5"} stroke="#D2D2CE" strokeWidth="0.8" />
        <path d={shirtD} fill={`url(#${volumeId})`} opacity="0.55" />
        <path d={vestD} fill={color} stroke="#000000" strokeOpacity="0.14" strokeWidth="0.9" />
        <path d={vestD} fill={`url(#${volumeId})`} />
        {!isBack && (
          <>
            <line x1="180" y1="156" x2="180" y2="256" stroke="#000000" strokeOpacity="0.22" strokeWidth="1" />
            {[174, 194, 214, 234].map((cy) => (
              <circle key={cy} cx="180" cy={cy} r="2.2" fill={buttonColor ?? "#36383B"} />
            ))}
          </>
        )}
        {beltColor && (
          <g>
            <rect x="150" y="231" width="60" height="6.5" rx="1.5" fill={beltColor} />
            {!isBack && <rect x="176" y="230" width="8" height="8.5" rx="1" fill="#C7B89C" />}
          </g>
        )}
      </g>
    );
  }

  if (cut === "offshoulder") {
    const bodyD = !isBack
      ? "M132 148 Q180 156 228 148 C237 172 243 220 247 296 L233 297 C228 236 221 190 214 172 L209 258 L151 258 L146 172 C138 188 130 202 125 212 C122 218 123 223 128 228 L145 243 L138 252 L118 240 C106 232 101 222 105 210 C111 190 123 164 132 148 Z"
      : "M132 148 Q180 156 228 148 C237 172 243 220 247 296 L233 297 C228 236 221 190 214 172 L209 258 L151 258 L146 172 C139 190 132 236 127 297 L113 296 C117 220 123 172 132 148 Z";
    return (
      <g>
        <path d={bodyD} fill={fillRef} stroke="#000000" strokeOpacity="0.12" strokeWidth="0.9" />
        <path d={bodyD} fill={`url(#${volumeId})`} />
        <path
          d="M131 148 Q180 157 229 148 L225 165 Q180 173 135 165 Z"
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
      ? "M166 121 Q180 130 194 121 L226 133 C237 160 244 214 247 294 L233 295 C228 232 221 184 213 164 L206 236 C217 256 225 278 227 298 Q180 308 133 298 C135 278 143 256 154 236 L147 164 C139 180 130 200 125 212 C122 218 123 223 128 228 L145 243 L138 252 L118 240 C106 232 101 222 105 210 C112 188 124 152 134 133 Z"
      : "M166 121 Q180 126 194 121 L226 133 C237 160 244 214 247 294 L233 295 C228 232 221 184 213 164 L206 236 C217 256 225 278 227 298 Q180 308 133 298 C135 278 143 256 154 236 L147 164 C139 184 132 232 127 295 L113 294 C116 214 123 160 134 133 Z";
    return (
      <g>
        <path d={d} fill={fillRef} stroke="#000000" strokeOpacity="0.16" strokeWidth="0.9" />
        <path d={d} fill={`url(#${volumeId})`} />
        {beltColor && (
          <g>
            <rect x="151" y="229" width="58" height="9" rx="2" fill={beltColor} />
            {!isBack && <rect x="175" y="228" width="10" height="11" rx="1.5" fill="#C9A875" />}
          </g>
        )}
      </g>
    );
  }

  if (cut === "raglan") {
    const torsoD = "M166 121 Q180 130 194 121 L212 162 L211 262 L149 262 L148 162 Z";
    const leftRaglan = `M166 121 ${leftSleevePath(133)} Z`;
    const rightRaglan = `M194 121 ${rightSleevePath(133)} Z`;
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

  // Tailored longsleeve / hoodie / cardigans / asymmetric / draped / choker / cutout
  const hemY = cut === "hoodie" || cut === "cardigan_buttons" ? 268 : 254;
  const neckDip = isBack ? 124 : cut === "cardigan_buttons" ? 154 : 131;
  const d = !isBack
    ? `M166 121 Q180 ${neckDip} 194 121 ${rightSleevePath(133)} L210 ${hemY} L150 ${hemY} L148 160 C140 172 131 192 125 208 C122 215 123 221 127 226 L145 243 L138 252 L118 240 C106 232 101 222 104 212 C110 190 122 154 134 133 Z`
    : `M166 121 Q180 124 194 121 ${rightSleevePath(133)} L210 ${hemY} L150 ${hemY} L147 162 C139 184 132 234 127 297 L113 296 C118 210 125 156 134 133 Z`;

  return (
    <g>
      <path d={d} fill={fillRef} stroke="#000000" strokeOpacity="0.12" strokeWidth="0.9" />
      <path d={d} fill={`url(#${volumeId})`} />

      {/* Subtle realistic waist compression wrinkles like reference top */}
      <path
        d="M158 212 Q180 216 202 212 M156 226 Q180 230 204 226"
        fill="none"
        stroke="#000000"
        strokeOpacity="0.12"
        strokeWidth="0.9"
      />

      {!isBack && cut === "choker_blouse" && (
        <g>
          <rect x="169" y="109" width="22" height="6.5" rx="3" fill={color} />
          <ellipse cx="180" cy="133" rx="6" ry="4" fill="#F2F3F5" />
        </g>
      )}

      {!isBack && cut === "cutout_top" && (
        <path d="M170 132 Q180 144 190 132 Q180 136 170 132 Z" fill="#F2F3F5" />
      )}

      {!isBack && (cut === "cardigan_buttons" || cut === "cardigan_polo") && (
        <g>
          <line x1="180" y1="138" x2="180" y2={hemY} stroke="#000000" strokeOpacity="0.16" strokeWidth="1" />
          {[156, 178, 200, 222, 244].map((cy) => (
            <circle key={cy} cx="180" cy={cy} r="2.3" fill={buttonColor ?? "#3A2C24"} />
          ))}
        </g>
      )}

      {!isBack && cut === "hoodie" && (
        <line x1="180" y1="128" x2="180" y2={hemY} stroke="#000000" strokeOpacity="0.22" strokeWidth="1.2" />
      )}

      {beltColor && (
        <g>
          <rect x="150" y="233" width="60" height="6.5" rx="1.5" fill={beltColor} />
          {!isBack && <rect x="176" y="232" width="8" height="8.5" rx="1" fill="#C9B38C" />}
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
      ? 378
      : cut === "fluffy_zip_cardigan"
        ? 278
        : cut === "contrast_bomber"
          ? 260
          : 250;

  if (isBack) {
    // Solid tailored back of jacket/coat!
    const backD = `M165 121 L195 121 L230 133 C240 158 247 212 252 296 L234 297 C229 234 222 184 214 164 L216 ${hemY} L144 ${hemY} L146 164 C138 184 131 234 126 297 L108 296 C113 212 120 158 130 133 Z`;
    return (
      <g>
        <path d={backD} fill={color} stroke="#000000" strokeOpacity="0.2" strokeWidth="0.9" />
        <path d={backD} fill={isLeather ? `url(#${leatherShineId})` : `url(#${volumeId})`} />
        <line x1="180" y1="138" x2="180" y2={hemY} stroke="#000000" strokeOpacity="0.22" strokeWidth="1" />
        {hasFurCollar && (
          <path
            d="M150 124 Q180 112 210 124 C213 134 202 144 180 144 C158 144 147 134 150 124 Z"
            fill={collarColor ?? "#CBB89D"}
            stroke="#000000"
            strokeOpacity="0.16"
            strokeWidth="0.8"
          />
        )}
      </g>
    );
  }

  // Front view: Open center front revealing inner top + bent left sleeve matching mannequin pose
  const leftPanelD = `M165 121 L130 133 C118 156 105 190 100 212 C97 224 103 234 116 242 L137 254 L145 242 L125 224 C121 219 121 213 124 206 C130 190 139 170 146 162 L144 ${hemY} L170 ${hemY} L171 144 Z`;
  const rightPanelD = `M195 121 L230 133 C240 158 247 212 252 296 L234 297 C229 234 222 184 214 164 L216 ${hemY} L190 ${hemY} L189 144 Z`;

  return (
    <g>
      <path d={leftPanelD} fill={color} stroke="#000000" strokeOpacity="0.2" strokeWidth="0.9" />
      <path d={rightPanelD} fill={color} stroke="#000000" strokeOpacity="0.2" strokeWidth="0.9" />
      <path d={leftPanelD} fill={isLeather ? `url(#${leatherShineId})` : `url(#${volumeId})`} />
      <path d={rightPanelD} fill={isLeather ? `url(#${leatherShineId})` : `url(#${volumeId})`} />

      {cut === "long_fur_parka" && (
        <path
          d="M144 240 L169 240 M191 240 L216 240"
          stroke="#FFFFFF"
          strokeOpacity="0.25"
          strokeWidth="1.8"
          strokeDasharray="3 2"
        />
      )}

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
        </g>
      )}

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
