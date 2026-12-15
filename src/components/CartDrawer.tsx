"use client";

import { useState } from "react";
import { Check, Minus, Plus, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { formatUzPhoneInput, formatUzs, isValidUzPhone } from "@/lib/format";
import type { CartItem } from "@/types/store";

const FREE_DELIVERY_THRESHOLD = 1500000;
const TASHKENT_DELIVERY_FEE = 35000;

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (productId: number, size: string, delta: number) => void;
  onRemove: (productId: number, size: string) => void;
  onClearCart: () => void;
  channel?: "web" | "telegram_mini_app";
  telegramUserId?: string | null;
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onClearCart,
  channel = "web",
  telegramUserId = null,
}: CartDrawerProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+998 ");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderDone, setOrderDone] = useState(false);

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.priceUzs * item.quantity,
    0
  );
  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : TASHKENT_DELIVERY_FEE;
  const total = subtotal + deliveryFee;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Укажите ваше имя");
      return;
    }
    if (!isValidUzPhone(phone)) {
      setError("Введите номер в формате +998 (XX) XXX-XX-XX");
      return;
    }

    const summary = items
      .map(
        (i) =>
          `${i.product.name} (${i.product.sku}, р-р ${i.size}) × ${i.quantity} — ${formatUzs(i.product.priceUzs * i.quantity)}`
      )
      .join("\n");

    setSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          message: `Заказ из корзины:\n${summary}\nДоставка: ${deliveryFee === 0 ? "Бесплатно" : formatUzs(deliveryFee)}\nИтого: ${formatUzs(total)}`,
          channel,
          telegramUserId,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Не удалось оформить заявку");
      }

      setOrderDone(true);
      onClearCart();
      setName("");
      setPhone("+998 ");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Ошибка отправки заказа. Повторите попытку"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[2px]"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Корзина"
        >
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-[440px] flex-col border-l border-[var(--hairline)] bg-[var(--bg-surface)] shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
          >
            <div className="flex h-16 items-center justify-between border-b border-[var(--hairline)] px-6">
              <h2 className="text-[16px] font-medium text-[var(--ink-primary)]">
                Корзина
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--ink-muted)] transition-colors duration-150 hover:bg-[var(--bg-raised)] hover:text-[var(--ink-primary)]"
                aria-label="Закрыть корзину"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {orderDone ? (
                <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--bg-page)] p-6">
                  <div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[var(--accent-indigo)] text-white">
                    <Check className="h-4 w-4" strokeWidth={1.5} />
                  </div>
                  <p className="mt-4 text-[16px] font-medium text-[var(--ink-primary)]">
                    Заказ принят
                  </p>
                  <p className="mt-1.5 text-[14px] leading-[1.55] text-[var(--ink-secondary)]">
                    Менеджер шоурума свяжется с вами по указанному номеру в ближайшие 15 минут для подтверждения времени доставки.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderDone(false);
                      onClose();
                    }}
                    className="mt-5 inline-flex h-10 items-center rounded-[8px] bg-[var(--ink-primary)] px-4 text-[13px] font-medium text-white"
                  >
                    Вернуться в каталог
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-[15px] text-[var(--ink-primary)]">
                    В корзине пока нет вещей
                  </p>
                  <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
                    Добавьте модель из каталога, чтобы оформить доставку или примерить в шоуруме
                  </p>
                </div>
              ) : (
                <>
                  {/* Free delivery progress */}
                  <div className="mb-5 rounded-[10px] border border-[var(--hairline)] bg-[var(--bg-page)] p-3.5">
                    <p className="text-[13px] text-[var(--ink-secondary)]">
                      {subtotal >= FREE_DELIVERY_THRESHOLD ? (
                        <span className="font-medium text-[var(--accent-indigo)]">
                          Бесплатная доставка курьером по Ташкенту
                        </span>
                      ) : (
                        <>
                          До бесплатной доставки осталось{" "}
                          <span className="font-medium tabular-nums text-[var(--ink-primary)]">
                            {formatUzs(FREE_DELIVERY_THRESHOLD - subtotal)}
                          </span>
                        </>
                      )}
                    </p>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-raised)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent-indigo)] transition-[transform] duration-300"
                        style={{
                          width: `${Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>

                  <ul className="space-y-4">
                    {items.map((item) => (
                      <li
                        key={`${item.product.id}-${item.size}`}
                        className="flex gap-4 border-b border-[var(--hairline)] pb-4"
                      >
                        <img
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          className="h-24 w-18 shrink-0 rounded-[8px] object-cover"
                        />
                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-[14px] font-medium leading-[1.35] text-[var(--ink-primary)]">
                                {item.product.name}
                              </p>
                              <p className="mt-1 font-mono text-[12px] text-[var(--ink-muted)]">
                                {item.product.sku} · Размер {item.size}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemove(item.product.id, item.size)}
                              className="p-1 text-[var(--ink-muted)] transition-colors duration-150 hover:text-[var(--semantic-negative)]"
                              aria-label={`Удалить ${item.product.name}`}
                            >
                              <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)]">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.product.id, item.size, -1)}
                                className="flex h-8 w-8 items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                                aria-label="Уменьшить количество"
                              >
                                <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                              </button>
                              <span className="min-w-[24px] text-center font-mono text-[13px] tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.product.id, item.size, 1)}
                                className="flex h-8 w-8 items-center justify-center text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                                aria-label="Увеличить количество"
                              >
                                <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                              </button>
                            </div>

                            <p className="text-[14px] font-medium tabular-nums text-[var(--ink-primary)]">
                              {formatUzs(item.product.priceUzs * item.quantity)}
                            </p>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Quick Order Form */}
                  <form onSubmit={handleCheckout} className="mt-6 space-y-3">
                    <p className="text-[14px] font-medium text-[var(--ink-primary)]">
                      Оформление заявки
                    </p>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ваше имя"
                      className="h-10 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 text-[14px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                    />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(formatUzPhoneInput(e.target.value))}
                      placeholder="+998 (90) 123-45-67"
                      className="h-10 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3 font-mono text-[14px] tabular-nums text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
                    />
                    {error && (
                      <p className="text-[13px] text-[var(--semantic-negative)]">
                        {error}
                      </p>
                    )}

                    <div className="space-y-1.5 border-t border-[var(--hairline)] pt-4 text-[14px]">
                      <div className="flex justify-between text-[var(--ink-secondary)]">
                        <span>Товары</span>
                        <span className="tabular-nums">{formatUzs(subtotal)}</span>
                      </div>
                      <div className="flex justify-between text-[var(--ink-secondary)]">
                        <span>Доставка по Ташкенту</span>
                        <span className="tabular-nums">
                          {deliveryFee === 0 ? "Бесплатно" : formatUzs(deliveryFee)}
                        </span>
                      </div>
                      <div className="flex justify-between pt-1 text-[16px] font-medium text-[var(--ink-primary)]">
                        <span>Итого</span>
                        <span className="tabular-nums" data-testid="cart-total">
                          {formatUzs(total)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-[8px] bg-[var(--ink-primary)] px-4 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-indigo)] disabled:opacity-50"
                    >
                      {submitting ? "Отправка заказа..." : "Оформить заказ"}
                    </button>
                  </form>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
