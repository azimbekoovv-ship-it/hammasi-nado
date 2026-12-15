import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteChatMessage, updateChatMessage } from "@/lib/repository";

export const dynamic = "force-dynamic";

const messageUpdateSchema = z.object({
  userMessage: z.string().min(1).max(1000).optional(),
  assistantReply: z.string().min(1).max(2000).optional(),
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
    return NextResponse.json({ error: "Неверный ID сообщения" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = messageUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Некорректные данные сообщения" },
        { status: 400 }
      );
    }

    const updated = await updateChatMessage(numId, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Сообщение не найдено" }, { status: 404 });
    }
    return NextResponse.json({ message: updated });
  } catch (err) {
    console.error("PATCH /api/messages/[id] error:", err);
    return NextResponse.json(
      { error: "Не удалось обновить сообщение" },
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
    return NextResponse.json({ error: "Неверный ID сообщения" }, { status: 400 });
  }

  const deleted = await deleteChatMessage(numId);
  if (!deleted) {
    return NextResponse.json({ error: "Сообщение не найдено" }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
