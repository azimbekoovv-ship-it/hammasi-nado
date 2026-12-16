"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, MessageSquare, Send, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface ChatTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
  source?: "knowledge_base" | "gemini" | "groq" | "fallback";
}

interface AiAssistantWidgetProps {
  brandName?: string;
  brandShortName?: string;
  welcomeMessage: string;
  externalPrompt?: { text: string; nonce: number } | null;
}

const QUICK_QUESTIONS = [
  "Как работает доставка по Ташкенту и Узбекистану?",
  "Какие способы оплаты вы принимаете?",
  "Где находится ваш шоурум?",
];

export function AiAssistantWidget({
  brandName = "Hammasi Nado",
  brandShortName = "HN",
  welcomeMessage,
  externalPrompt,
}: AiAssistantWidgetProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastPromptNonce, setLastPromptNonce] = useState(0);
  const [sessionId] = useState(
    () => `sess_${Math.random().toString(36).slice(2, 10)}`
  );
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      id: "welcome",
      role: "assistant",
      text: welcomeMessage,
    },
  ]);

  const listRef = useRef<HTMLDivElement>(null);
  const turnSeqRef = useRef(1);

  if (externalPrompt && externalPrompt.nonce !== lastPromptNonce) {
    setLastPromptNonce(externalPrompt.nonce);
    setOpen(true);
    if (externalPrompt.text) {
      setInput(externalPrompt.text);
    }
  }

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    const userTurnId = `u_${++turnSeqRef.current}`;
    const userTurn: ChatTurn = {
      id: userTurnId,
      role: "user",
      text,
    };
    setMessages((prev) => [...prev, userTurn]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          sessionId,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Сервис временно недоступен");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a_${++turnSeqRef.current}`,
          role: "assistant",
          text: data.reply,
          source: data.source,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${++turnSeqRef.current}`,
          role: "assistant",
          text: "Не удалось получить ответ прямо сейчас. Напишите нам через форму обратной связи или позвоните по номеру +998 (71) 200-48-19.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const renderSourceLabel = (source?: ChatTurn["source"]) => {
    if (!source) return null;
    if (source === "knowledge_base") {
      return (
        <span
          data-testid="reply-source-kb"
          className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--accent-indigo)]"
        >
          <BookOpen className="h-3 w-3" strokeWidth={1.5} />
          <span>Ответ из базы знаний</span>
        </span>
      );
    }
    return (
      <span
        data-testid="reply-source-ai"
        className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--ink-muted)]"
      >
        <Sparkles className="h-3 w-3" strokeWidth={1.5} />
        <span>
          {source === "groq"
            ? "ИИ-консультант (Groq)"
            : source === "gemini"
              ? "ИИ-консультант (Gemini 3.1)"
              : "ИИ-консультант · сохранено в базу"}
        </span>
      </span>
    );
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            data-testid="ai-assistant-panel"
            aria-label={`Консультант ${brandName}`}
            className="mb-3 flex h-[520px] max-h-[calc(100vh-110px)] w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-[16px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] shadow-[0_8px_24px_rgba(0,0,0,0.08)] sm:w-[396px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--hairline)] bg-[var(--bg-page)] px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-7 min-w-[28px] items-center justify-center rounded-[6px] bg-[var(--accent-indigo)] px-1.5 font-mono text-[11px] font-medium text-white">
                  {brandShortName}
                </span>
                <div>
                  <p className="text-[14px] font-medium text-[var(--ink-primary)]">
                    Консультант {brandName}
                  </p>
                  <p className="text-[12px] text-[var(--ink-muted)]">
                    База знаний и ИИ-стилист
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--ink-muted)] transition-colors duration-150 hover:bg-[var(--bg-raised)] hover:text-[var(--ink-primary)]"
                aria-label="Свернуть чат"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Messages */}
            <div
              ref={listRef}
              className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
            >
              {messages.map((turn) => (
                <div
                  key={turn.id}
                  data-testid={`chat-turn-${turn.role}`}
                  className={`flex flex-col ${
                    turn.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[86%] rounded-[12px] px-3.5 py-2.5 text-[14px] leading-[1.5] ${
                      turn.role === "user"
                        ? "bg-[var(--ink-primary)] text-white"
                        : "border border-[var(--hairline)] bg-[var(--bg-page)] text-[var(--ink-primary)]"
                    }`}
                  >
                    <p className="whitespace-pre-line">{turn.text}</p>
                    {turn.role === "assistant" && renderSourceLabel(turn.source)}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-start">
                  <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-[13px] text-[var(--ink-muted)]">
                    Подбираю ответ...
                  </div>
                </div>
              )}

              {messages.length <= 1 && (
                <div className="pt-2">
                  <p className="mb-2 text-[12px] text-[var(--ink-muted)]">
                    Частые вопросы
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_QUESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void sendMessage(q)}
                        className="rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-left text-[12px] text-[var(--ink-secondary)] transition-colors duration-150 hover:bg-[var(--bg-raised)] hover:text-[var(--ink-primary)]"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[var(--hairline)] bg-[var(--bg-surface)] p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Задайте вопрос о вещах или доставке"
                aria-label="Сообщение ассистенту"
                data-testid="ai-chat-input"
                className="h-10 flex-1 rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 text-[14px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-indigo)]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                data-testid="ai-chat-send"
                aria-label="Отправить сообщение"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[var(--accent-indigo)] text-white transition-colors duration-150 hover:bg-[var(--accent-indigo-hover)] active:scale-[0.97] disabled:opacity-45"
              >
                <Send className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Fixed bottom-right launcher */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        data-testid="ai-assistant-toggle"
        aria-expanded={open}
        className="inline-flex h-12 items-center gap-2.5 rounded-[12px] border border-[var(--hairline-strong)] bg-[var(--ink-primary)] px-4 text-[14px] font-medium text-white shadow-[0_8px_24px_rgba(0,0,0,0.12)] transition-colors duration-150 hover:bg-[var(--accent-indigo)] active:scale-[0.98]"
      >
        <MessageSquare className="h-4 w-4 text-white/90" strokeWidth={1.5} />
        <span>{open ? "Скрыть чат" : "Консультант"}</span>
      </button>
    </div>
  );
}
