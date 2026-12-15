import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createQaEntry, listQaEntries } from "@/lib/repository";

export const dynamic = "force-dynamic";

const qaCreateSchema = z.object({
  question: z.string().min(2).max(500),
  answer: z.string().min(2).max(2000),
  keywords: z.string().max(400).optional(),
  isApproved: z.boolean().optional(),
});

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }
  const entries = await listQaEntries();
  return NextResponse.json({ entries });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = qaCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Заполните вопрос и ответ", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const entry = await createQaEntry({
      ...parsed.data,
      source: "admin",
    });
    return NextResponse.json({ entry }, { status: 201 });
  } catch (err) {
    console.error("POST /api/qa error:", err);
    return NextResponse.json(
      { error: "Не удалось создать запись Q&A" },
      { status: 500 }
    );
  }
}
