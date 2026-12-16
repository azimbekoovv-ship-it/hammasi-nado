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
      className="border-t border-black/10 bg-[#f5f5f5] py-16 lg:py-20"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-5 lg:grid-cols-12 lg:px-10">
        <div className="lg:col-span-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#6e6e6e]">
            Ташкент · Шоурум
          </p>
          <h2 className="mt-2 font-display text-[26px] font-extrabold uppercase leading-[1.1] tracking-[0.02em] text-[#0a0a0a] sm:text-[34px]">
            Обратная связь
          </h2>
          <p className="mt-4 max-w-[34rem] text-[14px] leading-[1.6] text-[#404040]">
            Запишитесь на примерку или задайте вопрос — обращение сразу поступит менеджеру в админ-панель и в наш Telegram-бот.
          </p>

          <dl className="mt-8 space-y-4 border-t border-black/10 pt-6">
            <div className="flex items-start gap-3">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-[#0a0a0a]/65"
                strokeWidth={1.5}
              />
              <div>
                <dt className="text-[11px] uppercase tracking-[0.14em] text-[#6e6e6e]">
                  Адрес шоурума
                </dt>
                <dd
                  data-testid="store-address"
                  className="mt-0.5 text-[14px] text-[#0a0a0a]"
                >
                  {content.address}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone
                className="mt-0.5 h-4 w-4 shrink-0 text-[#0a0a0a]/65"
                strokeWidth={1.5}
              />
              <div>
                <dt className="text-[11px] uppercase tracking-[0.14em] text-[#6e6e6e]">
                  Телефон
                </dt>
                <dd
                  data-testid="store-phone"
                  className="mt-0.5 font-mono text-[14px] tabular-nums text-[#0a0a0a]"
                >
                  {content.phone}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock
                className="mt-0.5 h-4 w-4 shrink-0 text-[#0a0a0a]/65"
                strokeWidth={1.5}
              />
              <div>
                <dt className="text-[11px] uppercase tracking-[0.14em] text-[#6e6e6e]">
                  Режим работы
                </dt>
                <dd className="mt-0.5 text-[14px] text-[#0a0a0a]">
                  {content.working_hours}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Send
                className="mt-0.5 h-4 w-4 shrink-0 text-[#0a0a0a]/65"
                strokeWidth={1.5}
              />
              <div>
                <dt className="text-[11px] uppercase tracking-[0.14em] text-[#6e6e6e]">
                  Telegram Mini App
                </dt>
                <dd className="mt-0.5 flex items-center gap-3 text-[14px] text-[#0a0a0a]">
                  <span className="font-mono">{content.telegram_handle}</span>
                  <Link
                    href="/tma"
                    className="border-b border-[#0a0a0a] pb-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0a0a0a] hover:opacity-65"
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
            className="border border-black/15 bg-white p-6 sm:p-8"
          >
            <h3 className="font-display text-[16px] font-bold uppercase tracking-[0.08em] text-[#0a0a0a]">
              Написать в шоурум
            </h3>
            <p className="mt-1 text-[13px] text-[#6e6e6e]">
              Отвечаем в течение 15 минут в рабочее время
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="feedback-name"
                  className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0a0a0a]"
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
                  className="mt-1.5 h-10 w-full border border-black/20 bg-[#f5f5f5] px-3 text-[14px] text-[#0a0a0a] placeholder:text-[#6e6e6e] focus:border-[#0a0a0a] focus:bg-white"
                />
              </div>

              <div>
                <label
                  htmlFor="feedback-phone"
                  className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0a0a0a]"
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
                  className="mt-1.5 h-10 w-full border border-black/20 bg-[#f5f5f5] px-3 font-mono text-[14px] tabular-nums text-[#0a0a0a] placeholder:text-[#6e6e6e] focus:border-[#0a0a0a] focus:bg-white"
                />
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="feedback-message"
                className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0a0a0a]"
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
                className="mt-1.5 w-full border border-black/20 bg-[#f5f5f5] p-3 text-[14px] text-[#0a0a0a] placeholder:text-[#6e6e6e] focus:border-[#0a0a0a] focus:bg-white"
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
                className="mt-4 flex items-center gap-2 border border-black/15 bg-[#f5f5f5] px-3.5 py-2.5 text-[13px] text-[#0a0a0a]"
              >
                <Check
                  className="h-4 w-4 text-[var(--semantic-positive)]"
                  strokeWidth={1.5}
                />
                <span>
                  Обращение отправлено и сохранено для менеджера шоурума
                </span>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-[12px] text-[#6e6e6e]">
                Уведомление дублируется в Telegram-бот {content.telegram_handle}
              </p>
              <button
                type="submit"
                disabled={submitting}
                data-testid="feedback-submit"
                className="inline-flex h-11 shrink-0 items-center justify-center bg-[#0a0a0a] px-7 text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition-colors duration-150 hover:bg-[#6b1d2a] active:scale-[0.98] disabled:opacity-50"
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
