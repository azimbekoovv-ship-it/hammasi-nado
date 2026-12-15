import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteProduct, updateProduct } from "@/lib/repository";

export const dynamic = "force-dynamic";

const productUpdateSchema = z.object({
  sku: z.string().min(2).max(32).optional(),
  name: z.string().min(2).max(140).optional(),
  category: z.string().min(2).max(60).optional(),
  priceUzs: z.coerce.number().int().min(1000).max(500000000).optional(),
  description: z.string().min(5).max(1000).optional(),
  fabric: z.string().min(2).max(200).optional(),
  sizes: z.array(z.string().min(1).max(12)).min(1).optional(),
  imageUrl: z.string().min(1).max(400).optional(),
  featured: z.boolean().optional(),
  inStock: z.boolean().optional(),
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
    return NextResponse.json({ error: "Неверный ID товара" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = productUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Некорректные данные", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await updateProduct(numId, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: "Товар не найден" }, { status: 404 });
    }
    return NextResponse.json({ product: updated });
  } catch (err) {
    console.error("PATCH /api/products/[id] error:", err);
    return NextResponse.json(
      { error: "Не удалось обновить товар" },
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
    return NextResponse.json({ error: "Неверный ID товара" }, { status: 400 });
  }

  const ok = await deleteProduct(numId);
  if (!ok) {
    return NextResponse.json({ error: "Товар не найден" }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
