import { StorefrontClient } from "@/components/StorefrontClient";
import { DEFAULT_PRODUCTS, DEFAULT_SITE_CONTENT } from "@/lib/seed-data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  return (
    <StorefrontClient
      initialContent={DEFAULT_SITE_CONTENT}
      initialProducts={DEFAULT_PRODUCTS}
    />
  );
}
