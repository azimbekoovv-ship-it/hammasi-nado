import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteQaEntry, updateQaEntry } from "@/lib/repository";

export const dynamic = "force-dynamic";

const qaUpdateSchema = z.object({
  question: z.string().min(2).max(500).optional(),
  answer: z.string().min(2).max(2000).optional(),
  keywords: z.string().max(400).optional(),
  isApproved: z.boolean().optional(),
  source: z.enum(["admin", "ai"]).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }

  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ error: "Неверный ID записи" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = qaUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Некорректные данные", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const updated = await updateQaEntry(numId, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Запись не найдена" }, { status: 404 });
    }
    return NextResponse.json({ entry: updated });
  } catch (err) {
    console.error("PATCH /api/qa/[id] error:", err);
    return NextResponse.json(
      { error: "Не удалось обновить запись Q&A" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }

  const { id } = await context.params;
  const numId = Number(id);
  if (!Number.isInteger(numId) || numId <= 0) {
    return NextResponse.json({ error: "Неверный ID записи" }, { status: 400 });
  }

  const deleted = await deleteQaEntry(numId);
  if (!deleted) {
    return NextResponse.json({ error: "Запись не найдена" }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
