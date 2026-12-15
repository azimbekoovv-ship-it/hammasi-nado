import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import { getDb, isNeonConfigured } from "./index";
import { products, qaEntries, siteContent } from "./schema";
import {
  DEFAULT_PRODUCTS,
  DEFAULT_QA_ENTRIES,
  DEFAULT_SITE_CONTENT,
} from "../lib/seed-data";

async function seed() {
  if (!isNeonConfigured()) {
    console.error(
      "DATABASE_URL is not set. Run `npm run neon:setup` first to provision Neon via CLI."
    );
    process.exit(1);
  }

  const db = getDb();

  console.log("Seeding site_content...");
  for (const [key, value] of Object.entries(DEFAULT_SITE_CONTENT)) {
    await db
      .insert(siteContent)
      .values({ key, value })
      .onConflictDoNothing({ target: siteContent.key });
  }

  console.log("Seeding products...");
  for (const item of DEFAULT_PRODUCTS) {
    await db
      .insert(products)
      .values({
        sku: item.sku,
        name: item.name,
        category: item.category,
        priceUzs: item.priceUzs,
        description: item.description,
        fabric: item.fabric,
        sizes: item.sizes,
        imageUrl: item.imageUrl,
        featured: item.featured,
        inStock: item.inStock,
      })
      .onConflictDoNothing({ target: products.sku });
  }

  console.log("Seeding qa_entries...");
  const existingQa = await db.select().from(qaEntries);
  if (existingQa.length === 0) {
    for (const qa of DEFAULT_QA_ENTRIES) {
      await db.insert(qaEntries).values({
        question: qa.question,
        normalizedQuestion: qa.normalizedQuestion,
        answer: qa.answer,
        keywords: qa.keywords,
        source: qa.source,
        isApproved: qa.isApproved,
        hits: qa.hits,
      });
    }
  }

  console.log("Neon database seeded successfully.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
