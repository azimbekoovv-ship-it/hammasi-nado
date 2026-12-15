import { TelegramMiniAppShell } from "@/components/TelegramMiniAppShell";
import { getSiteContent, listProducts } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function TelegramMiniAppPage() {
  const [content, products] = await Promise.all([
    getSiteContent(),
    listProducts(),
  ]);

  return <TelegramMiniAppShell content={content} products={products} />;
}
