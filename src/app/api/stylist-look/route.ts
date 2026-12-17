import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { MODEL_LOOKS } from "@/lib/model-looks";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    let currentLookId: string | undefined;
    try {
      const body = (await request.json()) as { currentLookId?: string };
      currentLookId = body?.currentLookId;
    } catch {
      // Empty body is fine
    }

    // Only pick from shoppable real looks (looks that have catalog items)
    const shoppable = MODEL_LOOKS.filter((l) => l.skus.length > 0);
    const pool = shoppable.filter((l) => l.id !== currentLookId);
    const candidates = pool.length > 0 ? pool : shoppable;

    let chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? MODEL_LOOKS[0];
    let note = chosen.stylingTip;
    let source: "gemini" | "curated" = "curated";

    const apiKey =
      process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim();

    if (apiKey) {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const model =
          process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite";

        const looksSummary = candidates
          .map(
            (l) =>
              `${l.id} | ${l.title} | настроение: ${l.mood} | артикулы: ${l.skus.join(", ")}`
          )
          .join("\n");

        const interaction = await ai.interactions.create({
          model,
          system_instruction:
            'Ты стилист женского бутика Hammasi Nado (Ташкент). Выбери одну вещь ниже для примерки на манекене и напиши 1 лаконичный совет стилиста на русском (без эмодзи и восклицательных знаков). Верни ТОЛЬКО JSON: {"lookId":"fit-hn-01","note":"..."}',
          input: `Выбери вещь для примерки:\n${looksSummary}`,
          store: false,
        });

        const raw = interaction.output_text?.trim() ?? "";
        const match = raw.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]) as {
            lookId?: string;
            note?: string;
          };
          const found = candidates.find((l) => l.id === parsed.lookId);
          if (found) chosen = found;
          if (parsed.note && parsed.note.trim().length > 8) {
            note = parsed.note.trim();
          }
          source = "gemini";
        }
      } catch (err) {
        console.error("Stylist look Gemini fallback:", err);
      }
    }

    return NextResponse.json({
      lookId: chosen.id,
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
