import { NextResponse } from "next/server";
import { isNeonConfigured } from "@/db";
import { getSiteContent, listProducts } from "@/lib/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [content, products] = await Promise.all([
      getSiteContent(),
      listProducts(),
    ]);
    return NextResponse.json({
      content,
      products,
      storage: isNeonConfigured() ? "neon" : "local",
    });
  } catch (err) {
    console.error("GET /api/storefront error:", err);
    return NextResponse.json(
      { error: "Не удалось загрузить данные витрины" },
      { status: 500 }
    );
  }
}
