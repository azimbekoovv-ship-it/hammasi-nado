"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Clock, MapPin, Phone, Send } from "lucide-react";
import { formatUzPhoneInput, isValidUzPhone } from "@/lib/format";
import type { SiteContent } from "@/types/store";

interface FeedbackSectionProps {
  content: SiteContent;
  channel?: "web" | "telegram_mini_app";
  telegramUserId?: string | null;
}

export function FeedbackSection({
  content,
  channel = "web",
  telegramUserId = null,
}: FeedbackSectionProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitted(false);

    if (name.trim().length < 2) {
      setError("Введите имя (минимум 2 символа)");
      return;
    }
    if (!isValidUzPhone(phone)) {
      setError("Укажите телефон в формате Узбекистана: +998 (XX) XXX-XX-XX");
      return;
    }
    if (message.trim().length < 5) {
      setError("Напишите короткое сообщение (минимум 5 символов)");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          message: message.trim(),
          channel,
          telegramUserId,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Не удалось отправить обращение");
      }

      setSubmitted(true);
      setName("");
      setPhone("+998 ");
      setMessage("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Не удалось отправить обращение. Попробуйте ещё раз"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="mx-auto max-w-[1440px] px-6 py-20 lg:px-8 lg:py-24"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="font-display text-[34px] font-normal leading-[1.12] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[42px]">
            Шоурум и обратная связь
          </h2>
          <p className="mt-4 max-w-[34rem] text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
            Запишитесь на примерку, уточните индивидуальный пошив или оставьте обращение — оно сразу поступит менеджеру в админ-панель и в наш Telegram-бот.
          </p>

          <dl className="mt-8 space-y-4 border-t border-[var(--hairline)] pt-6">
            <div className="flex items-start gap-3">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-muted)]"
                strokeWidth={1.5}
              />
              <div>
                <dt className="text-[12px] text-[var(--ink-muted)]">Адрес шоурума</dt>
                <dd
                  data-testid="store-address"
                  className="mt-0.5 text-[14px] text-[var(--ink-primary)]"
                >
                  {content.address}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-muted)]"
                strokeWidth={1.5}
              />
              <div>
                <dt className="text-[12px] text-[var(--ink-muted)]">Телефон</dt>
                <dd
                  data-testid="store-phone"
                  className="mt-0.5 font-mono text-[14px] tabular-nums text-[var(--ink-primary)]"
                >
                  {content.phone}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-muted)]"
                strokeWidth={1.5}
              />
              <div>
                <dt className="text-[12px] text-[var(--ink-muted)]">Режим работы</dt>
                <dd className="mt-0.5 text-[14px] text-[var(--ink-primary)]">
                  {content.working_hours}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Send
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-muted)]"
                strokeWidth={1.5}
              />
              <div>
                <dt className="text-[12px] text-[var(--ink-muted)]">
                  Telegram Mini App и бот
                </dt>
                <dd className="mt-0.5 flex items-center gap-3 text-[14px] text-[var(--ink-primary)]">
                  <span className="font-mono">{content.telegram_handle}</span>
                  <Link
                    href="/tma"
                    className="text-[13px] font-medium text-[var(--accent-indigo)] underline-offset-4 hover:underline"
                  >
                    Открыть Mini App
                  </Link>
                </dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            data-testid="feedback-form"
            className="rounded-[14px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-6 sm:p-8"
          >
            <h3 className="text-[18px] font-medium text-[var(--ink-primary)]">
              Написать в ателье
            </h3>
            <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
              Отвечаем в течение 15 минут в рабочее время
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="feedback-name"
                  className="block text-[13px] font-medium text-[var(--ink-primary)]"
                >
                  Имя
                </label>
                <input
                  id="feedback-name"
                  name="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Азиза"
                  className="mt-1.5 h-10 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 text-[14px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                />
              </div>

              <div>
                <label
                  htmlFor="feedback-phone"
                  className="block text-[13px] font-medium text-[var(--ink-primary)]"
                >
                  Телефон
                </label>
                <input
                  id="feedback-phone"
                  name="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(formatUzPhoneInput(e.target.value))}
                  placeholder="+998 (90) 123-45-67"
                  className="mt-1.5 h-10 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 font-mono text-[14px] tabular-nums text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                />
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="feedback-message"
                className="block text-[13px] font-medium text-[var(--ink-primary)]"
              >
                Сообщение
              </label>
              <textarea
                id="feedback-message"
                name="message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Подскажите, есть ли тренч HN-2601 в размере M для примерки сегодня вечером"
                className="mt-1.5 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] p-3 text-[14px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="mt-3 text-[13px] text-[var(--semantic-negative)]"
              >
                {error}
              </p>
            )}

            {submitted && (
              <div
                data-testid="feedback-success"
                className="mt-4 flex items-center gap-2 rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-page)] px-3.5 py-2.5 text-[13px] text-[var(--ink-primary)]"
              >
                <Check
                  className="h-4 w-4 text-[var(--semantic-positive)]"
                  strokeWidth={1.5}
                />
                <span>
                  Обращение отправлено и сохранено для менеджера ателье
                </span>
              </div>
            )}

            <div className="mt-6 flex items-center justify-between gap-4">
              <p className="text-[12px] text-[var(--ink-muted)]">
                Уведомление дублируется в Telegram-бот {content.telegram_handle}
              </p>
              <button
                type="submit"
                disabled={submitting}
                data-testid="feedback-submit"
                className="inline-flex h-11 shrink-0 items-center justify-center rounded-[8px] bg-[var(--ink-primary)] px-6 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-indigo)] active:scale-[0.98] disabled:opacity-50"
              >
                {submitting ? "Отправка..." : "Отправить обращение"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
