import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isValidUzPhone } from "@/lib/format";
import { createFeedback, listFeedback } from "@/lib/repository";
import { sendTelegramFeedbackNotification } from "@/lib/telegram";

export const dynamic = "force-dynamic";

const feedbackCreateSchema = z.object({
  name: z.string().min(2).max(120),
  phone: z
    .string()
    .min(9)
    .max(30)
    .refine((val) => isValidUzPhone(val), {
      message: "Телефон должен быть в формате +998 (XX) XXX-XX-XX",
    }),
  message: z.string().min(3).max(2000),
  channel: z.enum(["web", "telegram_mini_app"]).default("web"),
  telegramUserId: z.string().nullable().optional(),
});

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }
  const items = await listFeedback();
  return NextResponse.json({ feedback: items });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = feedbackCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Проверьте поля формы обращения",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    // Attempt sending notification to the same Telegram bot used for Telegram Mini App
    const tgResult = await sendTelegramFeedbackNotification({
      id: Date.now(),
      name: parsed.data.name.trim(),
      phone: parsed.data.phone.trim(),
      message: parsed.data.message.trim(),
      channel: parsed.data.channel,
      telegramUserId: parsed.data.telegramUserId ?? null,
    });

    const created = await createFeedback({
      name: parsed.data.name.trim(),
      phone: parsed.data.phone.trim(),
      message: parsed.data.message.trim(),
      channel: parsed.data.channel,
      telegramUserId: parsed.data.telegramUserId ?? null,
      telegramSent: tgResult.sent,
    });

    return NextResponse.json(
      {
        feedback: created,
        telegramNotified: tgResult.sent,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/feedback error:", err);
    return NextResponse.json(
      { error: "Не удалось сохранить обращение" },
      { status: 500 }
    );
  }
}
