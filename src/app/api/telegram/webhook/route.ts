import { NextResponse } from "next/server";
import { sendTelegramMiniAppButton } from "@/lib/telegram";

export const dynamic = "force-dynamic";

interface TelegramUpdate {
  message?: {
    chat?: { id: number };
    text?: string;
  };
}

export async function POST(request: Request) {
  try {
    const update = (await request.json()) as TelegramUpdate;
    const chatId = update.message?.chat?.id;
    const text = update.message?.text?.trim() ?? "";

    if (chatId && (text.startsWith("/start") || text.startsWith("/shop"))) {
      const appUrl =
        process.env.NEXT_PUBLIC_APP_URL?.trim() || "https://example.com";
      await sendTelegramMiniAppButton(chatId, appUrl);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/telegram/webhook error:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
