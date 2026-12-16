import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import {
  calculateRecommendedSize,
  getStylingRecipe,
  pickAutoPairings,
  STYLE_MODES,
} from "@/lib/fitting-room";
import { formatUzs } from "@/lib/format";
import { listProducts } from "@/lib/repository";

export const dynamic = "force-dynamic";

const lookRequestSchema = z.object({
  productId: z.number().int().positive().optional(),
  styleMode: z.enum(["casual", "office", "evening", "layered"]).default("casual"),
  heightCm: z.number().min(140).max(210).default(168),
  fitPreference: z.enum(["fitted", "regular", "oversized"]).default("regular"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = lookRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Неверные параметры запроса" },
        { status: 400 }
      );
    }

    const { productId, styleMode, heightCm, fitPreference } = parsed.data;
    const products = (await listProducts()).filter((p) => p.inStock);
    if (products.length === 0) {
      return NextResponse.json({ error: "Каталог пуст" }, { status: 404 });
    }

    const modeMeta =
      STYLE_MODES.find((m) => m.id === styleMode) ?? STYLE_MODES[0];

    // If productId is provided, style THAT exact garment; otherwise let AI / fallback pick one
    const requestedProduct = productId
      ? products.find((p) => p.id === productId) ?? null
      : null;

    let mainProduct =
      requestedProduct ??
      products[Math.floor(Math.random() * products.length)] ??
      products[0];

    let pairingProducts = pickAutoPairings(mainProduct, products, styleMode);
    const fallbackRecipe = getStylingRecipe(mainProduct, styleMode, fitPreference);
    let recommendedSize = calculateRecommendedSize(
      heightCm,
      fitPreference,
      mainProduct.sizes
    );
    let headline = fallbackRecipe.headline;
    let howToWear = fallbackRecipe.howToWear;
    let silhouetteNote = fallbackRecipe.silhouetteNote;
    let source: "gemini" | "curated" = "curated";

    const apiKey =
      process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim();

    if (apiKey) {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite";
        const catalogText = products
          .map(
            (p) =>
              `${p.sku} | ${p.name} | ${p.category} | ${formatUzs(p.priceUzs)} | ткань: ${p.fabric}`
          )
          .join("\n");

        const fitRu =
          fitPreference === "fitted"
            ? "по фигуре"
            : fitPreference === "oversized"
              ? "свободная / оверсайз"
              : "классическая";

        const prompt = requestedProduct
          ? `Клиент примеряет конкретную вещь: ${requestedProduct.sku} — «${requestedProduct.name}» (${requestedProduct.category}, ткань: ${requestedProduct.fabric}).
Стиль образа: ${modeMeta.label} (${modeMeta.tagline}).
Рост клиента: ${heightCm} см. Предпочитаемая посадка: ${fitRu}.
Подбери 1–2 реальные дополняющие вещи из каталога ниже, чтобы показать, как носить ИМЕННО ЭТУ вещь в стиле «${modeMeta.label}», и дай 3 конкретных способа стилизации этой вещи (как застегнуть/заправить/накинуть/с чем сочетать).

Каталог:
${catalogText}`
          : `Собери цельный образ для стиля «${modeMeta.label}» (${modeMeta.tagline}).
Рост клиента: ${heightCm} см. Предпочитаемая посадка: ${fitRu}.
Выбери 1 главную вещь (mainSku) и 1–2 дополняющие вещи (pairingSkus) из каталога ниже, и дай 3 конкретных способа, как носить главную вещь по-разному.

Каталог:
${catalogText}`;

        const interaction = await ai.interactions.create({
          model,
          system_instruction:
            'Ты персональный стилист бутика Hammasi Nado (Ташкент). Отвечай строго на русском языке, лаконично, со вкусом, без эмодзи и без восклицательных знаков. Верни ТОЛЬКО валидный JSON без markdown-обёртки в формате: {"mainSku":"HN-05","pairingSkus":["HN-12"],"headline":"Короткий заголовок образа (3-6 слов)","howToWear":["Способ 1 (1 предложение)","Способ 2 (1 предложение)","Способ 3 (1 предложение)"],"silhouetteNote":"Короткий комментарий по посадке для роста клиента (1 предложение)"}',
          input: prompt,
          store: false,
        });

        const raw = interaction.output_text?.trim() ?? "";
        const jsonMatch = raw.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const obj = JSON.parse(jsonMatch[0]) as {
            mainSku?: string;
            pairingSkus?: string[];
            headline?: string;
            howToWear?: string[];
            silhouetteNote?: string;
          };

          if (!requestedProduct && obj.mainSku) {
            const foundMain = products.find((p) => p.sku === obj.mainSku);
            if (foundMain) mainProduct = foundMain;
          }

          if (Array.isArray(obj.pairingSkus)) {
            const foundPairings = obj.pairingSkus
              .map((sku) =>
                products.find((p) => p.sku === sku && p.id !== mainProduct.id)
              )
              .filter((p): p is NonNullable<typeof p> => Boolean(p))
              .slice(0, 2);
            if (foundPairings.length > 0) {
              pairingProducts = foundPairings;
            }
          }

          if (obj.headline && obj.headline.trim().length > 3) {
            headline = obj.headline.trim();
          }
          if (Array.isArray(obj.howToWear) && obj.howToWear.length >= 2) {
            howToWear = obj.howToWear
              .map((s) => String(s).trim())
              .filter(Boolean)
              .slice(0, 3);
          }
          if (obj.silhouetteNote && obj.silhouetteNote.trim().length > 8) {
            silhouetteNote = obj.silhouetteNote.trim();
          }

          recommendedSize = calculateRecommendedSize(
            heightCm,
            fitPreference,
            mainProduct.sizes
          );
          source = "gemini";
        }
      } catch (err) {
        console.error("Stylist AI fallback used:", err);
      }
    }

    const liveTryOnConfigured = Boolean(process.env.TRYON_API_KEY?.trim());

    return NextResponse.json({
      mainProductId: mainProduct.id,
      pairingProductIds: pairingProducts.map((p) => p.id),
      recommendedSize,
      headline,
      howToWear,
      silhouetteNote,
      source,
      liveTryOnConfigured,
    });
  } catch (err) {
    console.error("POST /api/stylist-look error:", err);
    return NextResponse.json(
      { error: "Не удалось подобрать образ" },
      { status: 500 }
    );
  }
}
