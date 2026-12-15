import { StorefrontClient } from "@/components/StorefrontClient";
import { getSiteContent, listProducts } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [content, products] = await Promise.all([
    getSiteContent(),
    listProducts(),
  ]);

  return (
    <StorefrontClient
      initialContent={content}
      initialProducts={products}
    />
  );
}
