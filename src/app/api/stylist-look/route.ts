import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { buildDollWardrobe, STUDIO_SHOES } from "@/lib/doll-wardrobe";
import { listProducts } from "@/lib/repository";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const products = (await listProducts()).filter((p) => p.inStock);
    if (products.length === 0) {
      return NextResponse.json({ error: "Каталог пуст" }, { status: 404 });
    }

    const wardrobe = buildDollWardrobe(products);
    const tops = wardrobe.filter((w) => w.category === "top");
    const bottoms = wardrobe.filter((w) => w.category === "bottom");
    const outerwears = wardrobe.filter((w) => w.category === "outerwear");

    // Instant curated fallback outfit
    let topId: string | null =
      tops[Math.floor(Math.random() * Math.max(1, tops.length))]?.id ?? null;
    let bottomId: string | null =
      bottoms[Math.floor(Math.random() * Math.max(1, bottoms.length))]?.id ??
      null;
    let outerwearId: string | null =
      outerwears[Math.floor(Math.random() * Math.max(1, outerwears.length))]
        ?.id ?? null;
    let shoesId: string | null =
      STUDIO_SHOES[Math.floor(Math.random() * STUDIO_SHOES.length)]?.id ??
      STUDIO_SHOES[0].id;
    let note =
      "Собранный городской образ Hammasi Nado: базовый верх, свободный низ и акцентный верхний слой.";
    let source: "gemini" | "curated" = "curated";

    const apiKey =
      process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim();

    if (apiKey) {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const model =
          process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite";

        const wardrobeText = [
          "ВЕРХ: " + tops.map((i) => `${i.id}=${i.shortName}`).join(", "),
          "НИЗ: " + bottoms.map((i) => `${i.id}=${i.shortName}`).join(", "),
          "ВЕРХНЯЯ: " +
            outerwears.map((i) => `${i.id}=${i.shortName}`).join(", "),
          "ОБУВЬ: " +
            STUDIO_SHOES.map((i) => `${i.id}=${i.shortName}`).join(", "),
        ].join("\n");

        const interaction = await ai.interactions.create({
          model,
          system_instruction:
            'Ты стилист минималистичного бутика Hammasi Nado. Собери один гармоничный образ на куклу-модель из списков ниже. Верни ТОЛЬКО валидный JSON без markdown: {"topId":"...","bottomId":"...","outerwearId":"... или null","shoesId":"...","note":"1 короткое предложение на русском без эмодзи и восклицательных знаков."}',
          input: `Подбери стильное сочетание по цвету и силуэту:\n${wardrobeText}`,
          store: false,
        });

        const raw = interaction.output_text?.trim() ?? "";
        const jsonMatch = raw.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const obj = JSON.parse(jsonMatch[0]) as {
            topId?: string | null;
            bottomId?: string | null;
            outerwearId?: string | null;
            shoesId?: string | null;
            note?: string;
          };

          if (obj.topId && tops.some((t) => t.id === obj.topId)) {
            topId = obj.topId;
          }
          if (obj.bottomId && bottoms.some((b) => b.id === obj.bottomId)) {
            bottomId = obj.bottomId;
          }
          if (obj.outerwearId === null) {
            outerwearId = null;
          } else if (
            obj.outerwearId &&
            outerwears.some((o) => o.id === obj.outerwearId)
          ) {
            outerwearId = obj.outerwearId;
          }
          if (obj.shoesId && STUDIO_SHOES.some((s) => s.id === obj.shoesId)) {
            shoesId = obj.shoesId;
          }
          if (obj.note && obj.note.trim().length > 8) {
            note = obj.note.trim();
          }
          source = "gemini";
        }
      } catch (err) {
        console.error("Stylist AI fallback used:", err);
      }
    }

    return NextResponse.json({
      topId,
      bottomId,
      outerwearId,
      shoesId,
      note,
      source,
    });
  } catch (err) {
    console.error("POST /api/stylist-look error:", err);
    return NextResponse.json(
      { error: "Не удалось подобрать образ" },
      { status: 500 }
    );
  }
}
