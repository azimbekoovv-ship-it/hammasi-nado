import { NextResponse } from "next/server";
import {
  clearAdminSession,
  createAdminSession,
  getAdminPassword,
  isAdminAuthenticated,
} from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { password?: string };
    if (!body.password || body.password !== getAdminPassword()) {
      return NextResponse.json(
        { error: "Неверный пароль администратора" },
        { status: 401 }
      );
    }
    await createAdminSession();
    return NextResponse.json({ authenticated: true });
  } catch {
    return NextResponse.json({ error: "Ошибка авторизации" }, { status: 400 });
  }
}

export async function DELETE() {
  await clearAdminSession();
  return NextResponse.json({ authenticated: false });
}
