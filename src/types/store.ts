export interface Product {
  id: number;
  sku: string;
  name: string;
  category: string;
  priceUzs: number;
  description: string;
  fabric: string;
  sizes: string[];
  imageUrl: string;
  featured: boolean;
  inStock: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SiteContent {
  brand_name: string;
  brand_short_name: string;
  season_label: string;
  hero_title: string;
  hero_subtitle: string;
  hero_cta_primary: string;
  hero_cta_secondary: string;
  about_title: string;
  about_body: string;
  phone: string;
  address: string;
  working_hours: string;
  telegram_handle: string;
  ai_welcome: string;
}

export interface QaEntry {
  id: number;
  question: string;
  normalizedQuestion: string;
  answer: string;
  keywords: string;
  source: "admin" | "ai";
  isApproved: boolean;
  hits: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessageRecord {
  id: number;
  sessionId: string;
  userMessage: string;
  assistantReply: string;
  source: "knowledge_base" | "gemini" | "groq" | "fallback";
  qaEntryId: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface FeedbackSubmission {
  id: number;
  name: string;
  phone: string;
  message: string;
  channel: "web" | "telegram_mini_app";
  telegramUserId: string | null;
  telegramSent: boolean;
  status: "new" | "in_progress" | "done";
  createdAt: string;
}

export interface CartItem {
  product: Product;
  size: string;
  quantity: number;
}
