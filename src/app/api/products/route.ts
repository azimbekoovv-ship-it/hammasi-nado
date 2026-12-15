import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createProduct, listProducts } from "@/lib/repository";

export const dynamic = "force-dynamic";

const productSchema = z.object({
  sku: z.string().min(2).max(32),
  name: z.string().min(2).max(140),
  category: z.string().min(2).max(60),
  priceUzs: z.coerce.number().int().min(1000).max(500000000),
  description: z.string().min(5).max(1000),
  fabric: z.string().min(2).max(200),
  sizes: z.array(z.string().min(1).max(12)).min(1),
  imageUrl: z.string().min(1).max(400),
  featured: z.boolean().default(false),
  inStock: z.boolean().default(true),
});

export async function GET() {
  const products = await listProducts();
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Проверьте поля товара", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const created = await createProduct(parsed.data);
    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/products error:", err);
    return NextResponse.json(
      { error: "Не удалось создать товар" },
      { status: 500 }
    );
  }
}
