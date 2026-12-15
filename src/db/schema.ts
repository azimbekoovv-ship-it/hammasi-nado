import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const siteContent = pgTable("site_content", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  sku: text("sku").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  priceUzs: integer("price_uzs").notNull(),
  description: text("description").notNull(),
  fabric: text("fabric").notNull(),
  sizes: jsonb("sizes").$type<string[]>().notNull().default(["S", "M", "L"]),
  imageUrl: text("image_url").notNull(),
  featured: boolean("featured").notNull().default(false),
  inStock: boolean("in_stock").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const qaEntries = pgTable("qa_entries", {
  id: serial("id").primaryKey(),
  question: text("question").notNull(),
  normalizedQuestion: text("normalized_question").notNull(),
  answer: text("answer").notNull(),
  keywords: text("keywords").notNull().default(""),
  source: text("source").$type<"admin" | "ai">().notNull().default("admin"),
  isApproved: boolean("is_approved").notNull().default(true),
  hits: integer("hits").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id").notNull(),
  userMessage: text("user_message").notNull(),
  assistantReply: text("assistant_reply").notNull(),
  source: text("source")
    .$type<"knowledge_base" | "gemini" | "groq" | "fallback">()
    .notNull()
    .default("knowledge_base"),
  qaEntryId: integer("qa_entry_id").references(() => qaEntries.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const feedbackSubmissions = pgTable("feedback_submissions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  message: text("message").notNull(),
  channel: text("channel")
    .$type<"web" | "telegram_mini_app">()
    .notNull()
    .default("web"),
  telegramUserId: text("telegram_user_id"),
  telegramSent: boolean("telegram_sent").notNull().default(false),
  status: text("status")
    .$type<"new" | "in_progress" | "done">()
    .notNull()
    .default("new"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
