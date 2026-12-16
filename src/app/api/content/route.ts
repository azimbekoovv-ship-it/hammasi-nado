import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getSiteContent, updateSiteContent } from "@/lib/repository";

export const dynamic = "force-dynamic";

const contentPatchSchema = z.object({
  brand_name: z.string().min(1).max(60).optional(),
  brand_short_name: z.string().min(1).max(16).optional(),
  season_label: z.string().min(1).max(120).optional(),
  hero_title: z.string().min(2).max(200).optional(),
  hero_subtitle: z.string().min(2).max(500).optional(),
  hero_cta_primary: z.string().min(1).max(60).optional(),
  hero_cta_secondary: z.string().min(1).max(60).optional(),
  about_title: z.string().min(2).max(200).optional(),
  about_body: z.string().min(2).max(1200).optional(),
  phone: z.string().min(5).max(40).optional(),
  address: z.string().min(3).max(200).optional(),
  working_hours: z.string().min(3).max(120).optional(),
  telegram_handle: z.string().min(2).max(80).optional(),
  ai_welcome: z.string().min(5).max(500).optional(),
});

export async function GET() {
  const content = await getSiteContent();
  return NextResponse.json({ content });
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = contentPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Некорректные данные контента", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await updateSiteContent(parsed.data);
    return NextResponse.json({ content: updated });
  } catch (err) {
    console.error("PATCH /api/content error:", err);
    return NextResponse.json(
      { error: "Ошибка сохранения контента" },
      { status: 500 }
    );
  }
}
