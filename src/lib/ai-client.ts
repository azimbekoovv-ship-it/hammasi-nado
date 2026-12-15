import { GoogleGenAI } from "@google/genai";
import { formatUzs } from "@/lib/format";
import type { Product, SiteContent } from "@/types/store";

export interface AiReplyResult {
  reply: string;
  provider: "gemini" | "groq" | "fallback";
}

function buildSystemInstruction(
  content: SiteContent,
  products: Product[]
): string {
  const catalogLines = products
    .map(
      (p) =>
        `- ${p.sku}: ${p.name} (${p.category}) — ${formatUzs(p.priceUzs)}, размеры: ${p.sizes.join(", ")}, состав: ${p.fabric}, наличие: ${p.inStock ? "в наличии" : "нет"}`
    )
    .join("\n");

  return [
    `Ты — вежливый и точный консультант бутика современной одежды ${content.brand_name} в Ташкенте.`,
    `Все цены называй строго в узбекских сумах (формат: 1 490 000 сум). Телефоны — строго в формате Узбекистана (${content.phone}).`,
    `Адрес шоурума: ${content.address}. График: ${content.working_hours}. Telegram: ${content.telegram_handle}.`,
    `Отвечай кратко (2–4 предложения), по существу, без восклицательных знаков и без эмодзи.`,
    `Актуальный каталог:\n${catalogLines}`,
  ].join("\n\n");
}

async function callGemini(
  userMessage: string,
  systemInstruction: string
): Promise<string | null> {
  const apiKey =
    process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite";
  const client = new GoogleGenAI({ apiKey });

  const interaction = await client.interactions.create({
    model,
    system_instruction: systemInstruction,
    input: userMessage,
    store: false,
  });

  const text = interaction.output_text?.trim();
  return text || null;
}

async function callGroq(
  userMessage: string,
  systemInstruction: string
): Promise<string | null> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile";
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      max_tokens: 350,
      messages: [
        { role: "system", content: systemInstruction },
        { role: "user", content: userMessage },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error(`Groq API error: ${res.status}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content?.trim() || null;
}

function buildCatalogFallbackReply(
  userMessage: string,
  content: SiteContent,
  products: Product[]
): string {
  const lower = userMessage.toLowerCase();

  // Check if user asks about a specific product or SKU
  const matchedProduct = products.find(
    (p) =>
      lower.includes(p.sku.toLowerCase()) ||
      p.name
        .toLowerCase()
        .split(/\s+/)
        .some((w) => w.length >= 5 && lower.includes(w))
  );

  if (matchedProduct) {
    return `${matchedProduct.name} (${matchedProduct.sku}) стоит ${formatUzs(matchedProduct.priceUzs)}. Состав: ${matchedProduct.fabric}. Доступные размеры: ${matchedProduct.sizes.join(", ")}. Примерить можно в шоуруме по адресу ${content.address} или заказать с доставкой по Ташкенту.`;
  }

  if (lower.includes("размер") || lower.includes("рост") || lower.includes("посадк")) {
    return `Изделия ${content.brand_name} имеют слегка свободный архитектурный крой. Если вы между размерами, для более чёткой посадки выбирайте меньший размер, а для свободного силуэта — свой обычный. Для точного замера напишите нам или позвоните по номеру ${content.phone}.`;
  }

  if (lower.includes("уход") || lower.includes("стир") || lower.includes("ткань") || lower.includes("шёлк") || lower.includes("шелк") || lower.includes("лён") || lower.includes("лен")) {
    return `Для изделий из узбекского хлопка и льна рекомендуем деликатную стирку при 30 градусах без отбеливателя и сушку на плечиках. Для маргиланского шёлка и стёганого чапана подходит бережная химчистка.`;
  }

  if (lower.includes("цена") || lower.includes("стоит") || lower.includes("сумах") || lower.includes("каталог")) {
    const minPrice = Math.min(...products.map((p) => p.priceUzs));
    const maxPrice = Math.max(...products.map((p) => p.priceUzs));
    return `В текущей капсуле ${content.brand_name} представлено ${products.length} моделей в диапазоне от ${formatUzs(minPrice)} до ${formatUzs(maxPrice)}. Вы можете примерить любую модель в шоуруме (${content.address}) или оформить доставку по Узбекистану.`;
  }

  return `Спасибо за вопрос. В шоуруме ${content.brand_name} (${content.address}) доступны модели от ${formatUzs(Math.min(...products.map((p) => p.priceUzs)))} с доставкой по Ташкенту и регионам Узбекистана. Для индивидуальной консультации свяжитесь с нами по номеру ${content.phone} или в Telegram ${content.telegram_handle}.`;
}

export async function generateAiReply(
  userMessage: string,
  content: SiteContent,
  products: Product[]
): Promise<AiReplyResult> {
  const systemInstruction = buildSystemInstruction(content, products);
  const preferred = (process.env.AI_PROVIDER || "gemini").toLowerCase();

  const order: Array<"gemini" | "groq"> =
    preferred === "groq" ? ["groq", "gemini"] : ["gemini", "groq"];

  for (const provider of order) {
    try {
      const reply =
        provider === "gemini"
          ? await callGemini(userMessage, systemInstruction)
          : await callGroq(userMessage, systemInstruction);
      if (reply) {
        return { reply, provider };
      }
    } catch (err) {
      console.error(`AI provider (${provider}) failed, trying next:`, err);
    }
  }

  return {
    reply: buildCatalogFallbackReply(userMessage, content, products),
    provider: "fallback",
  };
}
