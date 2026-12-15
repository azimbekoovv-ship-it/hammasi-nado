import fs from "node:fs";
import path from "node:path";
import { desc, eq, sql } from "drizzle-orm";
import { getDb, isNeonConfigured } from "@/db";
import {
  chatMessages,
  feedbackSubmissions,
  products,
  qaEntries,
  siteContent,
} from "@/db/schema";
import { normalizeQuestion } from "@/lib/qa-matcher";
import {
  DEFAULT_PRODUCTS,
  DEFAULT_QA_ENTRIES,
  DEFAULT_SITE_CONTENT,
} from "@/lib/seed-data";
import type {
  ChatMessageRecord,
  FeedbackSubmission,
  Product,
  QaEntry,
  SiteContent,
} from "@/types/store";

interface LocalStore {
  content: SiteContent;
  products: Product[];
  qaEntries: QaEntry[];
  chatMessages: ChatMessageRecord[];
  feedback: FeedbackSubmission[];
  counters: {
    product: number;
    qa: number;
    chat: number;
    feedback: number;
  };
}

const LOCAL_STORE_PATH = path.join(process.cwd(), ".data", "local-store.json");

function createInitialStore(): LocalStore {
  return {
    content: { ...DEFAULT_SITE_CONTENT },
    products: DEFAULT_PRODUCTS.map((p) => ({ ...p, sizes: [...p.sizes] })),
    qaEntries: DEFAULT_QA_ENTRIES.map((q) => ({ ...q })),
    chatMessages: [],
    feedback: [],
    counters: {
      product: DEFAULT_PRODUCTS.length + 1,
      qa: DEFAULT_QA_ENTRIES.length + 1,
      chat: 1,
      feedback: 1,
    },
  };
}

function readLocalStore(): LocalStore {
  try {
    if (!fs.existsSync(LOCAL_STORE_PATH)) {
      const initial = createInitialStore();
      writeLocalStore(initial);
      return initial;
    }
    const raw = fs.readFileSync(LOCAL_STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalStore>;
    const defaults = createInitialStore();
    return {
      content: { ...defaults.content, ...(parsed.content ?? {}) },
      products: parsed.products ?? defaults.products,
      qaEntries: parsed.qaEntries ?? defaults.qaEntries,
      chatMessages: parsed.chatMessages ?? [],
      feedback: parsed.feedback ?? [],
      counters: { ...defaults.counters, ...(parsed.counters ?? {}) },
    };
  } catch {
    return createInitialStore();
  }
}

function writeLocalStore(store: LocalStore): void {
  const dir = path.dirname(LOCAL_STORE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(LOCAL_STORE_PATH, JSON.stringify(store, null, 2), "utf8");
}

function toIso(d: Date | string): string {
  return d instanceof Date ? d.toISOString() : String(d);
}

// ---------- SITE CONTENT ----------

export async function getSiteContent(): Promise<SiteContent> {
  if (!isNeonConfigured()) {
    return readLocalStore().content;
  }

  const db = getDb();
  const rows = await db.select().from(siteContent);
  const merged: SiteContent = { ...DEFAULT_SITE_CONTENT };
  for (const row of rows) {
    if (row.key in merged) {
      merged[row.key as keyof SiteContent] = row.value;
    }
  }
  return merged;
}

export async function updateSiteContent(
  updates: Partial<SiteContent>
): Promise<SiteContent> {
  if (!isNeonConfigured()) {
    const store = readLocalStore();
    store.content = { ...store.content, ...updates };
    writeLocalStore(store);
    return store.content;
  }

  const db = getDb();
  const now = new Date();
  for (const [key, value] of Object.entries(updates)) {
    if (typeof value !== "string") continue;
    await db
      .insert(siteContent)
      .values({ key, value, updatedAt: now })
      .onConflictDoUpdate({
        target: siteContent.key,
        set: { value, updatedAt: now },
      });
  }
  return getSiteContent();
}

// ---------- PRODUCTS ----------

export async function listProducts(): Promise<Product[]> {
  if (!isNeonConfigured()) {
    return readLocalStore().products;
  }

  const db = getDb();
  const rows = await db.select().from(products).orderBy(products.id);
  return rows.map((r) => ({
    id: r.id,
    sku: r.sku,
    name: r.name,
    category: r.category,
    priceUzs: r.priceUzs,
    description: r.description,
    fabric: r.fabric,
    sizes: Array.isArray(r.sizes) ? r.sizes : ["S", "M", "L"],
    imageUrl: r.imageUrl,
    featured: r.featured,
    inStock: r.inStock,
    createdAt: toIso(r.createdAt),
    updatedAt: toIso(r.updatedAt),
  }));
}

export type CreateProductInput = Omit<Product, "id" | "createdAt" | "updatedAt">;

export async function createProduct(input: CreateProductInput): Promise<Product> {
  const now = new Date().toISOString();
  if (!isNeonConfigured()) {
    const store = readLocalStore();
    const created: Product = {
      ...input,
      id: store.counters.product++,
      createdAt: now,
      updatedAt: now,
    };
    store.products.push(created);
    writeLocalStore(store);
    return created;
  }

  const db = getDb();
  const [inserted] = await db
    .insert(products)
    .values({
      sku: input.sku,
      name: input.name,
      category: input.category,
      priceUzs: input.priceUzs,
      description: input.description,
      fabric: input.fabric,
      sizes: input.sizes,
      imageUrl: input.imageUrl,
      featured: input.featured,
      inStock: input.inStock,
    })
    .returning();

  return {
    ...inserted,
    sizes: Array.isArray(inserted.sizes) ? inserted.sizes : ["S", "M", "L"],
    createdAt: toIso(inserted.createdAt),
    updatedAt: toIso(inserted.updatedAt),
  };
}

export async function updateProduct(
  id: number,
  updates: Partial<CreateProductInput>
): Promise<Product | null> {
  if (!isNeonConfigured()) {
    const store = readLocalStore();
    const idx = store.products.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    store.products[idx] = {
      ...store.products[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    writeLocalStore(store);
    return store.products[idx];
  }

  const db = getDb();
  const [updated] = await db
    .update(products)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(products.id, id))
    .returning();

  if (!updated) return null;
  return {
    ...updated,
    sizes: Array.isArray(updated.sizes) ? updated.sizes : ["S", "M", "L"],
    createdAt: toIso(updated.createdAt),
    updatedAt: toIso(updated.updatedAt),
  };
}

export async function deleteProduct(id: number): Promise<boolean> {
  if (!isNeonConfigured()) {
    const store = readLocalStore();
    const before = store.products.length;
    store.products = store.products.filter((p) => p.id !== id);
    writeLocalStore(store);
    return store.products.length < before;
  }

  const db = getDb();
  const deleted = await db
    .delete(products)
    .where(eq(products.id, id))
    .returning({ id: products.id });
  return deleted.length > 0;
}

// ---------- Q&A KNOWLEDGE BASE ----------

export async function listQaEntries(): Promise<QaEntry[]> {
  if (!isNeonConfigured()) {
    return [...readLocalStore().qaEntries].sort((a, b) => b.id - a.id);
  }

  const db = getDb();
  const rows = await db
    .select()
    .from(qaEntries)
    .orderBy(desc(qaEntries.id));
  return rows.map((r) => ({
    id: r.id,
    question: r.question,
    normalizedQuestion: r.normalizedQuestion,
    answer: r.answer,
    keywords: r.keywords,
    source: r.source,
    isApproved: r.isApproved,
    hits: r.hits,
    createdAt: toIso(r.createdAt),
    updatedAt: toIso(r.updatedAt),
  }));
}

export async function createQaEntry(input: {
  question: string;
  answer: string;
  keywords?: string;
  source?: "admin" | "ai";
  isApproved?: boolean;
}): Promise<QaEntry> {
  const normalized = normalizeQuestion(input.question);
  const now = new Date().toISOString();

  if (!isNeonConfigured()) {
    const store = readLocalStore();
    const entry: QaEntry = {
      id: store.counters.qa++,
      question: input.question.trim(),
      normalizedQuestion: normalized,
      answer: input.answer.trim(),
      keywords: (input.keywords ?? "").trim(),
      source: input.source ?? "admin",
      isApproved: input.isApproved ?? true,
      hits: 0,
      createdAt: now,
      updatedAt: now,
    };
    store.qaEntries.push(entry);
    writeLocalStore(store);
    return entry;
  }

  const db = getDb();
  const [inserted] = await db
    .insert(qaEntries)
    .values({
      question: input.question.trim(),
      normalizedQuestion: normalized,
      answer: input.answer.trim(),
      keywords: (input.keywords ?? "").trim(),
      source: input.source ?? "admin",
      isApproved: input.isApproved ?? true,
    })
    .returning();

  return {
    ...inserted,
    createdAt: toIso(inserted.createdAt),
    updatedAt: toIso(inserted.updatedAt),
  };
}

export async function incrementQaHits(id: number): Promise<void> {
  if (!isNeonConfigured()) {
    const store = readLocalStore();
    const found = store.qaEntries.find((q) => q.id === id);
    if (found) {
      found.hits += 1;
      writeLocalStore(store);
    }
    return;
  }

  const db = getDb();
  await db
    .update(qaEntries)
    .set({ hits: sql`${qaEntries.hits} + 1` })
    .where(eq(qaEntries.id, id));
}

export async function updateQaEntry(
  id: number,
  updates: Partial<{
    question: string;
    answer: string;
    keywords: string;
    isApproved: boolean;
    source: "admin" | "ai";
  }>
): Promise<QaEntry | null> {
  const patch: Record<string, unknown> = { ...updates };
  if (typeof updates.question === "string") {
    patch.normalizedQuestion = normalizeQuestion(updates.question);
  }

  if (!isNeonConfigured()) {
    const store = readLocalStore();
    const idx = store.qaEntries.findIndex((q) => q.id === id);
    if (idx === -1) return null;
    store.qaEntries[idx] = {
      ...store.qaEntries[idx],
      ...updates,
      normalizedQuestion:
        typeof updates.question === "string"
          ? normalizeQuestion(updates.question)
          : store.qaEntries[idx].normalizedQuestion,
      updatedAt: new Date().toISOString(),
    };
    writeLocalStore(store);
    return store.qaEntries[idx];
  }

  const db = getDb();
  const [updated] = await db
    .update(qaEntries)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(qaEntries.id, id))
    .returning();

  if (!updated) return null;
  return {
    ...updated,
    createdAt: toIso(updated.createdAt),
    updatedAt: toIso(updated.updatedAt),
  };
}

export async function deleteQaEntry(id: number): Promise<boolean> {
  if (!isNeonConfigured()) {
    const store = readLocalStore();
    const before = store.qaEntries.length;
    store.qaEntries = store.qaEntries.filter((q) => q.id !== id);
    writeLocalStore(store);
    return store.qaEntries.length < before;
  }

  const db = getDb();
  const deleted = await db
    .delete(qaEntries)
    .where(eq(qaEntries.id, id))
    .returning({ id: qaEntries.id });
  return deleted.length > 0;
}

// ---------- USER CHAT MESSAGES ----------

export async function listChatMessages(): Promise<ChatMessageRecord[]> {
  if (!isNeonConfigured()) {
    return [...readLocalStore().chatMessages].sort((a, b) => b.id - a.id);
  }

  const db = getDb();
  const rows = await db
    .select()
    .from(chatMessages)
    .orderBy(desc(chatMessages.id));
  return rows.map((r) => ({
    id: r.id,
    sessionId: r.sessionId,
    userMessage: r.userMessage,
    assistantReply: r.assistantReply,
    source: r.source,
    qaEntryId: r.qaEntryId ?? null,
    createdAt: toIso(r.createdAt),
    updatedAt: toIso(r.updatedAt),
  }));
}

export async function createChatMessage(input: {
  sessionId: string;
  userMessage: string;
  assistantReply: string;
  source: "knowledge_base" | "gemini" | "groq" | "fallback";
  qaEntryId?: number | null;
}): Promise<ChatMessageRecord> {
  const now = new Date().toISOString();
  if (!isNeonConfigured()) {
    const store = readLocalStore();
    const msg: ChatMessageRecord = {
      id: store.counters.chat++,
      sessionId: input.sessionId,
      userMessage: input.userMessage,
      assistantReply: input.assistantReply,
      source: input.source,
      qaEntryId: input.qaEntryId ?? null,
      createdAt: now,
      updatedAt: now,
    };
    store.chatMessages.push(msg);
    writeLocalStore(store);
    return msg;
  }

  const db = getDb();
  const [inserted] = await db
    .insert(chatMessages)
    .values({
      sessionId: input.sessionId,
      userMessage: input.userMessage,
      assistantReply: input.assistantReply,
      source: input.source,
      qaEntryId: input.qaEntryId ?? null,
    })
    .returning();

  return {
    ...inserted,
    qaEntryId: inserted.qaEntryId ?? null,
    createdAt: toIso(inserted.createdAt),
    updatedAt: toIso(inserted.updatedAt),
  };
}

export async function updateChatMessage(
  id: number,
  updates: Partial<{ userMessage: string; assistantReply: string }>
): Promise<ChatMessageRecord | null> {
  if (!isNeonConfigured()) {
    const store = readLocalStore();
    const idx = store.chatMessages.findIndex((m) => m.id === id);
    if (idx === -1) return null;
    store.chatMessages[idx] = {
      ...store.chatMessages[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    writeLocalStore(store);
    return store.chatMessages[idx];
  }

  const db = getDb();
  const [updated] = await db
    .update(chatMessages)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(chatMessages.id, id))
    .returning();

  if (!updated) return null;
  return {
    ...updated,
    qaEntryId: updated.qaEntryId ?? null,
    createdAt: toIso(updated.createdAt),
    updatedAt: toIso(updated.updatedAt),
  };
}

export async function deleteChatMessage(id: number): Promise<boolean> {
  if (!isNeonConfigured()) {
    const store = readLocalStore();
    const before = store.chatMessages.length;
    store.chatMessages = store.chatMessages.filter((m) => m.id !== id);
    writeLocalStore(store);
    return store.chatMessages.length < before;
  }

  const db = getDb();
  const deleted = await db
    .delete(chatMessages)
    .where(eq(chatMessages.id, id))
    .returning({ id: chatMessages.id });
  return deleted.length > 0;
}

// ---------- FEEDBACK SUBMISSIONS ----------

export async function listFeedback(): Promise<FeedbackSubmission[]> {
  if (!isNeonConfigured()) {
    return [...readLocalStore().feedback].sort((a, b) => b.id - a.id);
  }

  const db = getDb();
  const rows = await db
    .select()
    .from(feedbackSubmissions)
    .orderBy(desc(feedbackSubmissions.id));
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    phone: r.phone,
    message: r.message,
    channel: r.channel,
    telegramUserId: r.telegramUserId ?? null,
    telegramSent: r.telegramSent,
    status: r.status,
    createdAt: toIso(r.createdAt),
  }));
}

export async function createFeedback(input: {
  name: string;
  phone: string;
  message: string;
  channel: "web" | "telegram_mini_app";
  telegramUserId?: string | null;
  telegramSent: boolean;
}): Promise<FeedbackSubmission> {
  const now = new Date().toISOString();
  if (!isNeonConfigured()) {
    const store = readLocalStore();
    const record: FeedbackSubmission = {
      id: store.counters.feedback++,
      name: input.name,
      phone: input.phone,
      message: input.message,
      channel: input.channel,
      telegramUserId: input.telegramUserId ?? null,
      telegramSent: input.telegramSent,
      status: "new",
      createdAt: now,
    };
    store.feedback.push(record);
    writeLocalStore(store);
    return record;
  }

  const db = getDb();
  const [inserted] = await db
    .insert(feedbackSubmissions)
    .values({
      name: input.name,
      phone: input.phone,
      message: input.message,
      channel: input.channel,
      telegramUserId: input.telegramUserId ?? null,
      telegramSent: input.telegramSent,
      status: "new",
    })
    .returning();

  return {
    ...inserted,
    telegramUserId: inserted.telegramUserId ?? null,
    createdAt: toIso(inserted.createdAt),
  };
}

export async function updateFeedbackStatus(
  id: number,
  status: "new" | "in_progress" | "done"
): Promise<FeedbackSubmission | null> {
  if (!isNeonConfigured()) {
    const store = readLocalStore();
    const idx = store.feedback.findIndex((f) => f.id === id);
    if (idx === -1) return null;
    store.feedback[idx].status = status;
    writeLocalStore(store);
    return store.feedback[idx];
  }

  const db = getDb();
  const [updated] = await db
    .update(feedbackSubmissions)
    .set({ status })
    .where(eq(feedbackSubmissions.id, id))
    .returning();

  if (!updated) return null;
  return {
    ...updated,
    telegramUserId: updated.telegramUserId ?? null,
    createdAt: toIso(updated.createdAt),
  };
}

export async function deleteFeedback(id: number): Promise<boolean> {
  if (!isNeonConfigured()) {
    const store = readLocalStore();
    const before = store.feedback.length;
    store.feedback = store.feedback.filter((f) => f.id !== id);
    writeLocalStore(store);
    return store.feedback.length < before;
  }

  const db = getDb();
  const deleted = await db
    .delete(feedbackSubmissions)
    .where(eq(feedbackSubmissions.id, id))
    .returning({ id: feedbackSubmissions.id });
  return deleted.length > 0;
}
