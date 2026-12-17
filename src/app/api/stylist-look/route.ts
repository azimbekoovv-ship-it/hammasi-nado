import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { STYLIST_COMBO_PRESETS } from "@/lib/model-looks";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    let currentTopSku: string | null = null;
    let currentBottomSku: string | null = null;
    try {
      const body = (await request.json()) as {
        currentTopSku?: string | null;
        currentBottomSku?: string | null;
      };
      currentTopSku = body?.currentTopSku ?? null;
      currentBottomSku = body?.currentBottomSku ?? null;
    } catch {
      // Empty body is fine
    }

    const pool = STYLIST_COMBO_PRESETS.filter(
      (c) => !(c.topSku === currentTopSku && c.bottomSku === currentBottomSku)
    );
    const candidates = pool.length > 0 ? pool : STYLIST_COMBO_PRESETS;

    let chosen =
      candidates[Math.floor(Math.random() * candidates.length)] ??
      STYLIST_COMBO_PRESETS[0];
    let note = chosen.note;
    let source: "gemini" | "curated" = "curated";

    const apiKey =
      process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim();

    if (apiKey) {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const model =
          process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite";

        const summary = candidates
          .map(
            (c) => `${c.id} | ${c.title} | верх: ${c.topSku}, низ: ${c.bottomSku}`
          )
          .join("\n");

        const interaction = await ai.interactions.create({
          model,
          system_instruction:
            'Ты стилист женского бутика Hammasi Nado (Ташкент). Выбери одну комбинацию (верх + низ) из списка и напиши 1 короткий совет стилиста на русском (без эмодзи и восклицательных знаков). Верни ТОЛЬКО JSON: {"comboId":"combo-01","note":"..."}',
          input: `Выбери образ для манекена:\n${summary}`,
          store: false,
        });

        const raw = interaction.output_text?.trim() ?? "";
        const match = raw.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]) as {
            comboId?: string;
            note?: string;
          };
          const found = candidates.find((c) => c.id === parsed.comboId);
          if (found) chosen = found;
          if (parsed.note && parsed.note.trim().length > 8) {
            note = parsed.note.trim();
          }
          source = "gemini";
        }
      } catch (err) {
        console.error("Stylist combo Gemini fallback:", err);
      }
    }

    return NextResponse.json({
      topSku: chosen.topSku,
      bottomSku: chosen.bottomSku,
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
