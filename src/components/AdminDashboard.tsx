"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Check,
  FileText,
  Inbox,
  LogOut,
  MessageSquare,
  Package,
  Pencil,
  Plus,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { formatShortDate, formatUzPhoneInput, formatUzs } from "@/lib/format";
import { PRODUCT_CATEGORIES } from "@/lib/seed-data";
import type {
  ChatMessageRecord,
  FeedbackSubmission,
  Product,
  QaEntry,
  SiteContent,
} from "@/types/store";

type AdminTab = "content" | "products" | "qa" | "messages" | "feedback";

interface AdminDashboardProps {
  initialAuthenticated: boolean;
  storageMode: "neon" | "local";
}

export function AdminDashboard({
  initialAuthenticated,
  storageMode,
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<AdminTab>("content");
  const [loading, setLoading] = useState(initialAuthenticated);
  const [toast, setToast] = useState<string | null>(null);

  const [content, setContent] = useState<SiteContent | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [qaEntries, setQaEntries] = useState<QaEntry[]>([]);
  const [messages, setMessages] = useState<ChatMessageRecord[]>([]);
  const [feedback, setFeedback] = useState<FeedbackSubmission[]>([]);

  // New product form
  const [newProduct, setNewProduct] = useState({
    sku: "",
    name: "",
    category: "Верхняя одежда",
    priceUzs: "1200000",
    fabric: "",
    description: "",
    sizes: "S, M, L",
    imageUrl: "/images/product-cotton-shirt.jpg",
  });

  // New Q&A form
  const [newQa, setNewQa] = useState({
    question: "",
    answer: "",
    keywords: "",
  });

  // Inline editing states
  const [editingQaId, setEditingQaId] = useState<number | null>(null);
  const [editingQaDraft, setEditingQaDraft] = useState({
    question: "",
    answer: "",
    keywords: "",
    isApproved: true,
  });

  const [editingMsgId, setEditingMsgId] = useState<number | null>(null);
  const [editingMsgDraft, setEditingMsgDraft] = useState({
    userMessage: "",
    assistantReply: "",
  });

  const showToast = useCallback((text: string) => {
    setToast(text);
    setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    let cancelled = false;
    const fetchAll = async () => {
      try {
        const [contentRes, productsRes, qaRes, msgRes, fbRes] =
          await Promise.all([
            fetch("/api/content"),
            fetch("/api/products"),
            fetch("/api/qa"),
            fetch("/api/messages"),
            fetch("/api/feedback"),
          ]);

        if (cancelled) return;

        if (qaRes.status === 401) {
          setAuthenticated(false);
          return;
        }

        const [cData, pData, qData, mData, fData] = await Promise.all([
          contentRes.json(),
          productsRes.json(),
          qaRes.json(),
          msgRes.json(),
          fbRes.json(),
        ]);

        if (cancelled) return;

        setContent(cData.content);
        setProducts(pData.products ?? []);
        setQaEntries(qData.entries ?? []);
        setMessages(mData.messages ?? []);
        setFeedback(fData.feedback ?? []);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void fetchAll();
    return () => {
      cancelled = true;
    };
  }, [authenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Неверный пароль");
      }
      setAuthenticated(true);
      setPassword("");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Ошибка входа");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  // --- Content Save ---
  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content) return;
    const res = await fetch("/api/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(content),
    });
    if (res.ok) {
      showToast("Контент сайта обновлён");
    } else {
      showToast("Не удалось сохранить контент");
    }
  };

  // --- Products CRUD ---
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sku: newProduct.sku.trim(),
        name: newProduct.name.trim(),
        category: newProduct.category,
        priceUzs: Number(newProduct.priceUzs),
        fabric: newProduct.fabric.trim(),
        description: newProduct.description.trim(),
        sizes: newProduct.sizes
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        imageUrl: newProduct.imageUrl.trim() || "/images/product-cotton-shirt.jpg",
        featured: false,
        inStock: true,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setProducts((prev) => [...prev, data.product]);
      setNewProduct({
        sku: "",
        name: "",
        category: "Верхняя одежда",
        priceUzs: "1200000",
        fabric: "",
        description: "",
        sizes: "S, M, L",
        imageUrl: "/images/product-cotton-shirt.jpg",
      });
      showToast("Товар добавлен");
    } else {
      showToast("Проверьте поля нового товара");
    }
  };

  const handleToggleStock = async (product: Product) => {
    const res = await fetch(`/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inStock: !product.inStock }),
    });
    if (res.ok) {
      const data = await res.json();
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? data.product : p))
      );
      showToast("Статус наличия обновлён");
    }
  };

  const handleDeleteProduct = async (id: number) => {
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      showToast("Товар удалён");
    }
  };

  // --- Q&A CRUD ---
  const handleCreateQa = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/qa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newQa),
    });
    if (res.ok) {
      const data = await res.json();
      setQaEntries((prev) => [data.entry, ...prev]);
      setNewQa({ question: "", answer: "", keywords: "" });
      showToast("Ответ добавлен в базу знаний");
    }
  };

  const handleSaveQaEdit = async (id: number) => {
    const res = await fetch(`/api/qa/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingQaDraft),
    });
    if (res.ok) {
      const data = await res.json();
      setQaEntries((prev) => prev.map((q) => (q.id === id ? data.entry : q)));
      setEditingQaId(null);
      showToast("Запись базы знаний обновлена");
    }
  };

  const handleDeleteQa = async (id: number) => {
    const res = await fetch(`/api/qa/${id}`, { method: "DELETE" });
    if (res.ok) {
      setQaEntries((prev) => prev.filter((q) => q.id !== id));
      showToast("Запись базы знаний удалена");
    }
  };

  // --- User Messages Edit & Delete ---
  const handleSaveMessageEdit = async (id: number) => {
    const res = await fetch(`/api/messages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingMsgDraft),
    });
    if (res.ok) {
      const data = await res.json();
      setMessages((prev) => prev.map((m) => (m.id === id ? data.message : m)));
      setEditingMsgId(null);
      showToast("Сообщение обновлено");
    }
  };

  const handleDeleteMessage = async (id: number) => {
    const res = await fetch(`/api/messages/${id}`, { method: "DELETE" });
    if (res.ok) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
      showToast("Сообщение удалено");
    }
  };

  // --- Feedback Status & Delete ---
  const handleFeedbackStatus = async (
    id: number,
    status: "new" | "in_progress" | "done"
  ) => {
    const res = await fetch(`/api/feedback/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = await res.json();
      setFeedback((prev) => prev.map((f) => (f.id === id ? data.feedback : f)));
      showToast("Статус заявки обновлён");
    }
  };

  const handleDeleteFeedback = async (id: number) => {
    const res = await fetch(`/api/feedback/${id}`, { method: "DELETE" });
    if (res.ok) {
      setFeedback((prev) => prev.filter((f) => f.id !== id));
      showToast("Заявка удалена");
    }
  };

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-page)] px-6">
        <div className="w-full max-w-[400px] rounded-[16px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] p-8">
          <div className="flex items-center gap-2 text-[16px] font-medium text-[var(--ink-primary)]">
            <span className="inline-flex h-6 items-center justify-center rounded-[5px] bg-[var(--accent-indigo)] px-1.5 font-mono text-[11px] font-medium text-white">
              HN
            </span>
            <span>Hammasi Nado Админ</span>
          </div>
          <p className="mt-2 text-[14px] text-[var(--ink-secondary)]">
            Вход в управление витриной, базой знаний ассистента и заявками
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-[13px] font-medium text-[var(--ink-primary)]"
              >
                Пароль администратора
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                data-testid="admin-password-input"
                placeholder="Введите пароль"
                className="mt-1.5 h-10 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 text-[14px] text-[var(--ink-primary)]"
              />
            </div>

            {authError && (
              <p className="text-[13px] text-[var(--semantic-negative)]">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              data-testid="admin-login-submit"
              className="inline-flex h-10 w-full items-center justify-center rounded-[8px] bg-[var(--ink-primary)] text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-indigo)] disabled:opacity-50"
            >
              {authLoading ? "Проверка..." : "Войти"}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-[var(--hairline)] pt-4 text-[12px] text-[var(--ink-muted)]">
            <Link href="/" className="hover:text-[var(--ink-primary)]">
              На витрину
            </Link>
            <span className="font-mono">
              Хранилище: {storageMode === "neon" ? "Neon" : "Локальное"}
            </span>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: typeof FileText;
    count?: number;
  }> = [
    { id: "content", label: "Контент сайта", icon: FileText },
    { id: "products", label: "Товары", icon: Package, count: products.length },
    { id: "qa", label: "База знаний Q&A", icon: BookOpen, count: qaEntries.length },
    {
      id: "messages",
      label: "Сообщения чата",
      icon: MessageSquare,
      count: messages.length,
    },
    { id: "feedback", label: "Обратная связь", icon: Inbox, count: feedback.length },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-page)] lg:flex">
      {/* Sidebar 256px */}
      <aside className="border-b border-[var(--hairline)] bg-[var(--bg-surface)] lg:flex lg:w-[256px] lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex h-16 items-center justify-between border-b border-[var(--hairline)] px-5">
          <div className="flex items-center gap-2 text-[15px] font-medium text-[var(--ink-primary)]">
            <span className="inline-flex h-6 items-center justify-center rounded-[5px] bg-[var(--accent-indigo)] px-1.5 font-mono text-[11px] font-medium text-white">
              {content?.brand_short_name || "HN"}
            </span>
            <span>{content?.brand_name || "Hammasi Nado"}</span>
          </div>
          <span className="font-mono text-[11px] text-[var(--ink-muted)]">
            {storageMode === "neon" ? "Neon DB" : "Local"}
          </span>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-1 lg:flex-col">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                data-testid={`admin-tab-${item.id}`}
                className={`flex h-9 shrink-0 items-center justify-between gap-2.5 rounded-[8px] px-3 text-[14px] transition-colors duration-150 ${
                  active
                    ? "bg-[var(--bg-raised)] font-medium text-[var(--ink-primary)]"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--bg-page)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === "number" && (
                  <span className="font-mono text-[12px] tabular-nums text-[var(--ink-muted)]">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden border-t border-[var(--hairline)] p-3 lg:block">
          <Link
            href="/"
            className="flex h-9 items-center gap-2.5 rounded-[8px] px-3 text-[13px] text-[var(--ink-secondary)] hover:bg-[var(--bg-page)] hover:text-[var(--ink-primary)]"
          >
            <ArrowLeft className="h-4 w-4 text-[var(--ink-muted)]" strokeWidth={1.5} />
            <span>Открыть витрину</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 flex h-9 w-full items-center gap-2.5 rounded-[8px] px-3 text-[13px] text-[var(--ink-muted)] hover:bg-[var(--bg-page)] hover:text-[var(--ink-primary)]"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.5} />
            <span>Выйти</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-6 py-8 lg:px-8">
        {/* Top Stats Row */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-5">
            <p className="text-[13px] text-[var(--ink-muted)]">Товаров в каталоге</p>
            <p className="mt-2 font-mono text-[28px] font-medium leading-none tabular-nums text-[var(--ink-primary)]">
              {products.length}
            </p>
          </div>
          <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-5">
            <p className="text-[13px] text-[var(--ink-muted)]">Ответов в базе Q&A</p>
            <p className="mt-2 font-mono text-[28px] font-medium leading-none tabular-nums text-[var(--ink-primary)]">
              {qaEntries.length}
            </p>
          </div>
          <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-5">
            <p className="text-[13px] text-[var(--ink-muted)]">Сообщений чата</p>
            <p className="mt-2 font-mono text-[28px] font-medium leading-none tabular-nums text-[var(--ink-primary)]">
              {messages.length}
            </p>
          </div>
          <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-5">
            <p className="text-[13px] text-[var(--ink-muted)]">Заявок обратной связи</p>
            <p className="mt-2 font-mono text-[28px] font-medium leading-none tabular-nums text-[var(--ink-primary)]">
              {feedback.length}
            </p>
          </div>
        </div>

        {toast && (
          <div
            role="status"
            data-testid="admin-toast"
            className="mt-4 flex items-center gap-2 rounded-[10px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-4 py-2.5 text-[13px] text-[var(--ink-primary)]"
          >
            <Check className="h-4 w-4 text-[var(--semantic-positive)]" strokeWidth={1.5} />
            <span>{toast}</span>
          </div>
        )}

        {loading && !content ? (
          <div className="mt-8 text-[14px] text-[var(--ink-muted)]">
            Загрузка данных...
          </div>
        ) : (
          <div className="mt-6">
            {/* TAB 1: SITE CONTENT */}
            {tab === "content" && content && (
              <form
                onSubmit={handleSaveContent}
                className="rounded-[14px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-6"
              >
                <div className="flex items-center justify-between border-b border-[var(--hairline)] pb-4">
                  <div>
                    <h1 className="text-[20px] font-medium text-[var(--ink-primary)]">
                      Контент витрины
                    </h1>
                    <p className="mt-0.5 text-[13px] text-[var(--ink-secondary)]">
                      Изменения сразу применяются на главной странице и в Telegram Mini App
                    </p>
                  </div>
                  <button
                    type="submit"
                    data-testid="save-content-btn"
                    className="inline-flex h-10 items-center rounded-[8px] bg-[var(--ink-primary)] px-5 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-indigo)]"
                  >
                    Сохранить изменения
                  </button>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div>
                    <label className="block text-[13px] font-medium text-[var(--ink-primary)]">
                      Название магазина
                    </label>
                    <input
                      type="text"
                      value={content.brand_name}
                      onChange={(e) =>
                        setContent({ ...content, brand_name: e.target.value })
                      }
                      className="mt-1.5 h-10 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 text-[14px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-[var(--ink-primary)]">
                      Сокращённое название
                    </label>
                    <input
                      type="text"
                      value={content.brand_short_name}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          brand_short_name: e.target.value,
                        })
                      }
                      className="mt-1.5 h-10 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 font-mono text-[14px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-[var(--ink-primary)]">
                      Подпись сезона
                    </label>
                    <input
                      type="text"
                      value={content.season_label}
                      onChange={(e) =>
                        setContent({ ...content, season_label: e.target.value })
                      }
                      className="mt-1.5 h-10 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 text-[14px]"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[13px] font-medium text-[var(--ink-primary)]">
                      Заголовок Hero
                    </label>
                    <input
                      type="text"
                      data-testid="input-hero-title"
                      value={content.hero_title}
                      onChange={(e) =>
                        setContent({ ...content, hero_title: e.target.value })
                      }
                      className="mt-1.5 h-10 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 text-[14px]"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[13px] font-medium text-[var(--ink-primary)]">
                      Подзаголовок Hero
                    </label>
                    <textarea
                      rows={2}
                      value={content.hero_subtitle}
                      onChange={(e) =>
                        setContent({ ...content, hero_subtitle: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] p-3 text-[14px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-[var(--ink-primary)]">
                      Телефон шоурума (+998)
                    </label>
                    <input
                      type="text"
                      value={content.phone}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          phone: formatUzPhoneInput(e.target.value),
                        })
                      }
                      className="mt-1.5 h-10 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 font-mono text-[14px] tabular-nums"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-[var(--ink-primary)]">
                      Адрес шоурума
                    </label>
                    <input
                      type="text"
                      value={content.address}
                      onChange={(e) =>
                        setContent({ ...content, address: e.target.value })
                      }
                      className="mt-1.5 h-10 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 text-[14px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-[var(--ink-primary)]">
                      Режим работы
                    </label>
                    <input
                      type="text"
                      value={content.working_hours}
                      onChange={(e) =>
                        setContent({ ...content, working_hours: e.target.value })
                      }
                      className="mt-1.5 h-10 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 text-[14px]"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-medium text-[var(--ink-primary)]">
                      Telegram-бот
                    </label>
                    <input
                      type="text"
                      value={content.telegram_handle}
                      onChange={(e) =>
                        setContent({ ...content, telegram_handle: e.target.value })
                      }
                      className="mt-1.5 h-10 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 font-mono text-[14px]"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[13px] font-medium text-[var(--ink-primary)]">
                      Приветствие ИИ-консультанта
                    </label>
                    <textarea
                      rows={2}
                      value={content.ai_welcome}
                      onChange={(e) =>
                        setContent({ ...content, ai_welcome: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] p-3 text-[14px]"
                    />
                  </div>
                </div>
              </form>
            )}

            {/* TAB 2: PRODUCTS */}
            {tab === "products" && (
              <div className="space-y-6">
                <form
                  onSubmit={handleCreateProduct}
                  className="rounded-[14px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-6"
                >
                  <h2 className="text-[17px] font-medium text-[var(--ink-primary)]">
                    Добавить модель в каталог
                  </h2>
                  <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                    <input
                      type="text"
                      placeholder="Артикул (HN-2607)"
                      value={newProduct.sku}
                      onChange={(e) =>
                        setNewProduct({ ...newProduct, sku: e.target.value })
                      }
                      required
                      className="h-10 rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 font-mono text-[14px]"
                    />
                    <input
                      type="text"
                      placeholder="Название модели"
                      value={newProduct.name}
                      onChange={(e) =>
                        setNewProduct({ ...newProduct, name: e.target.value })
                      }
                      required
                      className="h-10 rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 text-[14px]"
                    />
                    <select
                      value={newProduct.category}
                      onChange={(e) =>
                        setNewProduct({ ...newProduct, category: e.target.value })
                      }
                      className="h-10 rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 text-[14px]"
                    >
                      {PRODUCT_CATEGORIES.filter((c) => c !== "Все").map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      placeholder="Цена в сумах (напр. 1250000)"
                      value={newProduct.priceUzs}
                      onChange={(e) =>
                        setNewProduct({ ...newProduct, priceUzs: e.target.value })
                      }
                      required
                      className="h-10 rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 font-mono text-[14px] tabular-nums"
                    />
                    <input
                      type="text"
                      placeholder="Состав ткани"
                      value={newProduct.fabric}
                      onChange={(e) =>
                        setNewProduct({ ...newProduct, fabric: e.target.value })
                      }
                      required
                      className="h-10 rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 text-[14px]"
                    />
                    <input
                      type="text"
                      placeholder="Размеры через запятую (S, M, L)"
                      value={newProduct.sizes}
                      onChange={(e) =>
                        setNewProduct({ ...newProduct, sizes: e.target.value })
                      }
                      required
                      className="h-10 rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 text-[14px]"
                    />
                    <input
                      type="text"
                      placeholder="Описание кроя"
                      value={newProduct.description}
                      onChange={(e) =>
                        setNewProduct({
                          ...newProduct,
                          description: e.target.value,
                        })
                      }
                      required
                      className="h-10 rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 text-[14px] md:col-span-2"
                    />
                    <button
                      type="submit"
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-[8px] bg-[var(--ink-primary)] px-4 text-[14px] font-medium text-white hover:bg-[var(--accent-indigo)]"
                    >
                      <Plus className="h-4 w-4" strokeWidth={1.5} />
                      <span>Добавить товар</span>
                    </button>
                  </div>
                </form>

                <div className="overflow-hidden rounded-[14px] border border-[var(--hairline)] bg-[var(--bg-surface)]">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-[14px]">
                      <thead className="border-b border-[var(--hairline)] bg-[var(--bg-page)] text-[12px] text-[var(--ink-muted)]">
                        <tr>
                          <th className="px-4 py-3 font-medium">Артикул</th>
                          <th className="px-4 py-3 font-medium">Модель</th>
                          <th className="px-4 py-3 font-medium">Категория</th>
                          <th className="px-4 py-3 text-right font-medium">Цена</th>
                          <th className="px-4 py-3 font-medium">Наличие</th>
                          <th className="px-4 py-3 text-right font-medium">Действия</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--hairline)]">
                        {products.map((product) => (
                          <tr key={product.id} className="hover:bg-[var(--bg-page)]/60">
                            <td className="px-4 py-3 font-mono text-[12px] text-[var(--ink-muted)]">
                              {product.sku}
                            </td>
                            <td className="px-4 py-3 font-medium text-[var(--ink-primary)]">
                              {product.name}
                            </td>
                            <td className="px-4 py-3 text-[var(--ink-secondary)]">
                              {product.category}
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums text-[var(--ink-primary)]">
                              {formatUzs(product.priceUzs)}
                            </td>
                            <td className="px-4 py-3">
                              <button
                                type="button"
                                onClick={() => handleToggleStock(product)}
                                className={`rounded-[6px] px-2.5 py-1 text-[12px] font-medium ${
                                  product.inStock
                                    ? "bg-[var(--bg-raised)] text-[var(--accent-indigo)]"
                                    : "bg-[var(--bg-page)] text-[var(--ink-muted)]"
                                }`}
                              >
                                {product.inStock ? "В наличии" : "Скрыт"}
                              </button>
                            </td>
                            <td className="px-4 py-3 text-right">
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(product.id)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--ink-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--semantic-negative)]"
                                aria-label={`Удалить ${product.name}`}
                              >
                                <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Q&A KNOWLEDGE BASE */}
            {tab === "qa" && (
              <div className="space-y-6">
                <form
                  onSubmit={handleCreateQa}
                  className="rounded-[14px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-6"
                >
                  <h2 className="text-[17px] font-medium text-[var(--ink-primary)]">
                    Добавить вопрос и ответ в базу знаний
                  </h2>
                  <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
                    Ассистент проверяет эту базу первой. Если ответа здесь нет, вопрос уходит в Gemini 3.1 Flash Lite / Groq и автоматически сохраняется сюда.
                  </p>
                  <div className="mt-4 space-y-3">
                    <input
                      type="text"
                      data-testid="qa-new-question"
                      placeholder="Вопрос клиента"
                      value={newQa.question}
                      onChange={(e) =>
                        setNewQa({ ...newQa, question: e.target.value })
                      }
                      required
                      className="h-10 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 text-[14px]"
                    />
                    <textarea
                      rows={3}
                      data-testid="qa-new-answer"
                      placeholder="Точный ответ, который получит пользователь"
                      value={newQa.answer}
                      onChange={(e) =>
                        setNewQa({ ...newQa, answer: e.target.value })
                      }
                      required
                      className="w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] p-3 text-[14px]"
                    />
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <input
                        type="text"
                        data-testid="qa-new-keywords"
                        placeholder="Ключевые слова через запятую (опционально)"
                        value={newQa.keywords}
                        onChange={(e) =>
                          setNewQa({ ...newQa, keywords: e.target.value })
                        }
                        className="h-10 flex-1 rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 text-[14px]"
                      />
                      <button
                        type="submit"
                        data-testid="qa-create-btn"
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-[8px] bg-[var(--ink-primary)] px-5 text-[14px] font-medium text-white hover:bg-[var(--accent-indigo)]"
                      >
                        <Plus className="h-4 w-4" strokeWidth={1.5} />
                        <span>Сохранить в базу</span>
                      </button>
                    </div>
                  </div>
                </form>

                <div className="space-y-3">
                  {qaEntries.map((entry) => {
                    const isEditing = editingQaId === entry.id;
                    return (
                      <div
                        key={entry.id}
                        data-testid={`qa-row-${entry.id}`}
                        className="rounded-[12px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-5"
                      >
                        {isEditing ? (
                          <div className="space-y-3">
                            <input
                              type="text"
                              value={editingQaDraft.question}
                              onChange={(e) =>
                                setEditingQaDraft({
                                  ...editingQaDraft,
                                  question: e.target.value,
                                })
                              }
                              className="h-10 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 text-[14px]"
                            />
                            <textarea
                              rows={3}
                              value={editingQaDraft.answer}
                              onChange={(e) =>
                                setEditingQaDraft({
                                  ...editingQaDraft,
                                  answer: e.target.value,
                                })
                              }
                              className="w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] p-3 text-[14px]"
                            />
                            <input
                              type="text"
                              value={editingQaDraft.keywords}
                              onChange={(e) =>
                                setEditingQaDraft({
                                  ...editingQaDraft,
                                  keywords: e.target.value,
                                })
                              }
                              placeholder="Ключевые слова"
                              className="h-10 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 text-[13px]"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleSaveQaEdit(entry.id)}
                                className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-[var(--accent-indigo)] px-4 text-[13px] font-medium text-white"
                              >
                                <Check className="h-4 w-4" strokeWidth={1.5} />
                                <span>Сохранить</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingQaId(null)}
                                className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[var(--hairline-strong)] px-3 text-[13px] text-[var(--ink-secondary)]"
                              >
                                <X className="h-4 w-4" strokeWidth={1.5} />
                                <span>Отмена</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-start justify-between gap-4">
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--ink-muted)]">
                                <span
                                  className={`rounded-[4px] px-2 py-0.5 ${
                                    entry.source === "admin"
                                      ? "bg-[var(--bg-raised)] text-[var(--accent-indigo)]"
                                      : "bg-[var(--bg-page)] text-[var(--ink-secondary)]"
                                  }`}
                                >
                                  {entry.source === "admin"
                                    ? "Админ"
                                    : "Сохранено ИИ"}
                                </span>
                                <span className="tabular-nums">
                                  Выдач: {entry.hits}
                                </span>
                              </div>
                              <p className="text-[15px] font-medium text-[var(--ink-primary)]">
                                {entry.question}
                              </p>
                              <p className="text-[14px] leading-[1.55] text-[var(--ink-secondary)]">
                                {entry.answer}
                              </p>
                              {entry.keywords && (
                                <p className="font-mono text-[12px] text-[var(--ink-muted)]">
                                  Ключи: {entry.keywords}
                                </p>
                              )}
                            </div>

                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingQaId(entry.id);
                                  setEditingQaDraft({
                                    question: entry.question,
                                    answer: entry.answer,
                                    keywords: entry.keywords,
                                    isApproved: entry.isApproved,
                                  });
                                }}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--ink-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--ink-primary)]"
                                aria-label="Редактировать запись Q&A"
                              >
                                <Pencil className="h-4 w-4" strokeWidth={1.5} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteQa(entry.id)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--ink-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--semantic-negative)]"
                                aria-label="Удалить запись Q&A"
                              >
                                <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 4: USER CHAT MESSAGES (EDIT & DELETE) */}
            {tab === "messages" && (
              <div className="space-y-4">
                <div className="rounded-[14px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-5">
                  <h2 className="text-[17px] font-medium text-[var(--ink-primary)]">
                    Сообщения пользователей из чата
                  </h2>
                  <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
                    Вы можете отредактировать или удалить любое сообщение пользователя и ответ ассистента
                  </p>
                </div>

                {messages.length === 0 ? (
                  <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-10 text-center text-[14px] text-[var(--ink-muted)]">
                    Сообщений от пользователей пока нет
                  </div>
                ) : (
                  <div className="space-y-3">
                    {messages.map((msg) => {
                      const isEditing = editingMsgId === msg.id;
                      return (
                        <div
                          key={msg.id}
                          data-testid={`message-row-${msg.id}`}
                          className="rounded-[12px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-5"
                        >
                          {isEditing ? (
                            <div className="space-y-3">
                              <div>
                                <label className="text-[12px] text-[var(--ink-muted)]">
                                  Сообщение пользователя
                                </label>
                                <textarea
                                  rows={2}
                                  data-testid={`edit-user-msg-${msg.id}`}
                                  value={editingMsgDraft.userMessage}
                                  onChange={(e) =>
                                    setEditingMsgDraft({
                                      ...editingMsgDraft,
                                      userMessage: e.target.value,
                                    })
                                  }
                                  className="mt-1 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] p-2.5 text-[14px]"
                                />
                              </div>
                              <div>
                                <label className="text-[12px] text-[var(--ink-muted)]">
                                  Ответ ассистента
                                </label>
                                <textarea
                                  rows={3}
                                  data-testid={`edit-reply-msg-${msg.id}`}
                                  value={editingMsgDraft.assistantReply}
                                  onChange={(e) =>
                                    setEditingMsgDraft({
                                      ...editingMsgDraft,
                                      assistantReply: e.target.value,
                                    })
                                  }
                                  className="mt-1 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] p-2.5 text-[14px]"
                                />
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  data-testid={`save-msg-${msg.id}`}
                                  onClick={() => handleSaveMessageEdit(msg.id)}
                                  className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-[var(--accent-indigo)] px-4 text-[13px] font-medium text-white"
                                >
                                  <Check className="h-4 w-4" strokeWidth={1.5} />
                                  <span>Сохранить</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingMsgId(null)}
                                  className="inline-flex h-9 items-center gap-1.5 rounded-[8px] border border-[var(--hairline-strong)] px-3 text-[13px] text-[var(--ink-secondary)]"
                                >
                                  <X className="h-4 w-4" strokeWidth={1.5} />
                                  <span>Отмена</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-start justify-between gap-4">
                              <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--ink-muted)]">
                                  <span>#{msg.id}</span>
                                  <span>{formatShortDate(msg.createdAt)}</span>
                                  <span className="rounded-[4px] bg-[var(--bg-page)] px-2 py-0.5 text-[var(--ink-secondary)]">
                                    {msg.source === "knowledge_base"
                                      ? "База знаний"
                                      : msg.source}
                                  </span>
                                </div>
                                <p className="text-[14px] font-medium text-[var(--ink-primary)]">
                                  Клиент: {msg.userMessage}
                                </p>
                                <p className="text-[14px] leading-[1.55] text-[var(--ink-secondary)]">
                                  Ответ: {msg.assistantReply}
                                </p>
                              </div>

                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                  type="button"
                                  data-testid={`edit-msg-btn-${msg.id}`}
                                  onClick={() => {
                                    setEditingMsgId(msg.id);
                                    setEditingMsgDraft({
                                      userMessage: msg.userMessage,
                                      assistantReply: msg.assistantReply,
                                    });
                                  }}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--ink-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--ink-primary)]"
                                  aria-label="Редактировать сообщение"
                                >
                                  <Pencil className="h-4 w-4" strokeWidth={1.5} />
                                </button>
                                <button
                                  type="button"
                                  data-testid={`delete-msg-btn-${msg.id}`}
                                  onClick={() => handleDeleteMessage(msg.id)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--ink-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--semantic-negative)]"
                                  aria-label="Удалить сообщение"
                                >
                                  <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: FEEDBACK & ORDERS */}
            {tab === "feedback" && (
              <div className="space-y-4">
                <div className="rounded-[14px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-5">
                  <h2 className="text-[17px] font-medium text-[var(--ink-primary)]">
                    Обратная связь и заказы
                  </h2>
                  <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
                    Все обращения с сайта и Telegram Mini App сохраняются здесь и отправляются в Telegram-бота
                  </p>
                </div>

                {feedback.length === 0 ? (
                  <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-10 text-center text-[14px] text-[var(--ink-muted)]">
                    Обращений пока нет
                  </div>
                ) : (
                  <div className="space-y-3">
                    {feedback.map((item) => (
                      <div
                        key={item.id}
                        data-testid={`feedback-row-${item.id}`}
                        className="rounded-[12px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--ink-muted)]">
                              <span>#{item.id}</span>
                              <span>{formatShortDate(item.createdAt)}</span>
                              <span className="rounded-[4px] bg-[var(--bg-page)] px-2 py-0.5 text-[var(--ink-secondary)]">
                                {item.channel === "telegram_mini_app"
                                  ? "Telegram Mini App"
                                  : "Сайт"}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-[4px] bg-[var(--bg-page)] px-2 py-0.5">
                                <Send className="h-3 w-3" strokeWidth={1.5} />
                                {item.telegramSent
                                  ? "Отправлено в Telegram"
                                  : "Бот не настроен (сохранено в БД)"}
                              </span>
                            </div>
                            <p className="text-[15px] font-medium text-[var(--ink-primary)]">
                              {item.name} ·{" "}
                              <span className="font-mono tabular-nums">
                                {item.phone}
                              </span>
                            </p>
                            <p className="whitespace-pre-line text-[14px] leading-[1.55] text-[var(--ink-secondary)]">
                              {item.message}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <select
                              value={item.status}
                              onChange={(e) =>
                                handleFeedbackStatus(
                                  item.id,
                                  e.target.value as "new" | "in_progress" | "done"
                                )
                              }
                              className="h-9 rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-2.5 text-[13px]"
                            >
                              <option value="new">Новая</option>
                              <option value="in_progress">В работе</option>
                              <option value="done">Закрыта</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => handleDeleteFeedback(item.id)}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] text-[var(--ink-muted)] hover:bg-[var(--bg-raised)] hover:text-[var(--semantic-negative)]"
                              aria-label="Удалить заявку"
                            >
                              <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
