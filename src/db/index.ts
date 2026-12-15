import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

function createDb(connectionString: string) {
  const sql = neon(connectionString);
  return drizzle(sql, { schema });
}

type DbInstance = ReturnType<typeof createDb>;

let _db: DbInstance | null = null;
let _cachedUrl: string | null = null;

export function isNeonConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function getDb(): DbInstance {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error(
      "DATABASE_URL is not configured. Run `npm run neon:setup` or set DATABASE_URL in .env.local"
    );
  }
  if (!_db || _cachedUrl !== url) {
    _db = createDb(url);
    _cachedUrl = url;
  }
  return _db;
}
