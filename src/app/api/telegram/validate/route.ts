import { NextResponse } from "next/server";
import { validateTelegramInitData } from "@/lib/telegram";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { initData?: string };
    const result = validateTelegramInitData(body.initData ?? "");
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { valid: false, reason: "invalid_payload" },
      { status: 400 }
    );
  }
}
