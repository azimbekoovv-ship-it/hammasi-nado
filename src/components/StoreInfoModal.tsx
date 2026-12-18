"use client";

import { useEffect } from "react";
import { Building2, Clock, MapPin, Phone, RefreshCw, Truck, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { SiteContent } from "@/types/store";

export type StoreInfoTab = "about" | "delivery" | "returns";

interface StoreInfoModalProps {
  openTab: StoreInfoTab | null;
  content: SiteContent;
  onChangeTab: (tab: StoreInfoTab) => void;
  onClose: () => void;
}

const TABS: ReadonlyArray<{ id: StoreInfoTab; label: string }> = [
  { id: "about", label: "О компании" },
  { id: "delivery", label: "Условия доставки" },
  { id: "returns", label: "Условия возврата" },
];

export function StoreInfoModal({
  openTab,
  content,
  onChangeTab,
  onClose,
}: StoreInfoModalProps) {
  useEffect(() => {
    if (!openTab) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [openTab, onClose]);

  return (
    <AnimatePresence>
      {openTab && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Информация о магазине"
          data-testid="store-info-modal"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[4px]"
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[640px] overflow-hidden border border-black/12 bg-white shadow-[0_24px_64px_rgba(0,0,0,0.24)]"
          >
            {/* Header with Brand Logo & Tabs */}
            <div className="flex items-center justify-between border-b border-black/10 bg-[#f6f5f3] px-6 py-4">
              <div className="flex items-center gap-3">
                <img
                  src="/images/brand-logo.png"
                  alt={content.brand_name}
                  className="h-8 w-8 rounded-[6px] object-cover"
                />
                <span className="font-display text-[13px] font-extrabold uppercase tracking-[0.16em] text-[#0a0a0a]">
                  {content.brand_name}
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                data-testid="store-info-close"
                aria-label="Закрыть окно"
                className="inline-flex h-8 w-8 items-center justify-center text-[#404040] transition-colors hover:text-[#6b1d2a]"
              >
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>

            {/* Section Switcher Tabs */}
            <div className="flex gap-1 border-b border-black/8 bg-white px-6 pt-3">
              {TABS.map((tab) => {
                const active = openTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onChangeTab(tab.id)}
                    data-testid={`info-tab-${tab.id}`}
                    className={`border-b-2 px-3 pb-3 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                      active
                        ? "border-[#6b1d2a] text-[#6b1d2a]"
                        : "border-transparent text-[#6e6e6e] hover:text-[#0a0a0a]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Content */}
            <div className="p-6 sm:p-7">
              {openTab === "about" && (
                <div className="space-y-5">
                  <div className="flex items-center gap-2.5 text-[#6b1d2a]">
                    <Building2 className="h-4 w-4" strokeWidth={1.6} />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">
                      О бренде
                    </span>
                  </div>
                  <h3 className="font-display text-[20px] font-extrabold uppercase tracking-[0.04em] text-[#0a0a0a]">
                    {content.about_title}
                  </h3>
                  <p className="text-[14px] leading-[1.65] text-[#404040]">
                    {content.about_body}
                  </p>

                  <div className="grid gap-3 border-t border-black/8 pt-5 text-[13px] text-[#262626] sm:grid-cols-2">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#6b1d2a]" strokeWidth={1.6} />
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6e6e6e]">
                          Шоурум
                        </p>
                        <p className="mt-0.5">{content.address}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#6b1d2a]" strokeWidth={1.6} />
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6e6e6e]">
                          График работы
                        </p>
                        <p className="mt-0.5">{content.working_hours}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5 sm:col-span-2">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#6b1d2a]" strokeWidth={1.6} />
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#6e6e6e]">
                          Телефон и Telegram
                        </p>
                        <p className="mt-0.5 font-mono tabular-nums">
                          {content.phone} · {content.telegram_handle}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {openTab === "delivery" && (
                <div className="space-y-5">
                  <div className="flex items-center gap-2.5 text-[#6b1d2a]">
                    <Truck className="h-4 w-4" strokeWidth={1.6} />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">
                      Доставка и оплата
                    </span>
                  </div>
                  <h3 className="font-display text-[20px] font-extrabold uppercase tracking-[0.04em] text-[#0a0a0a]">
                    Доставка по Ташкенту и Узбекистану
                  </h3>

                  <div className="space-y-3 text-[13.5px] leading-[1.6] text-[#333333]">
                    <div className="border border-black/8 bg-[#fafafa] p-4">
                      <p className="font-semibold text-[#0a0a0a]">
                        Курьер по Ташкенту — в день заказа
                      </p>
                      <p className="mt-1 text-[#525252]">
                        Стоимость доставки —{" "}
                        <span className="font-mono font-medium tabular-nums text-[#0a0a0a]">
                          35 000 сум
                        </span>
                        . При сумме заказа от{" "}
                        <span className="font-mono font-medium tabular-nums text-[#6b1d2a]">
                          1 500 000 сум
                        </span>{" "}
                        — доставка бесплатна.
                      </p>
                    </div>

                    <div className="border border-black/8 bg-[#fafafa] p-4">
                      <p className="font-semibold text-[#0a0a0a]">
                        Регионы Узбекистана (служба BTS)
                      </p>
                      <p className="mt-1 text-[#525252]">
                        Самарканд, Бухара, Наманган, Фергана, Андижан и другие города — 1–2 рабочих дня, стоимость{" "}
                        <span className="font-mono font-medium tabular-nums text-[#0a0a0a]">
                          55 000 сум
                        </span>
                        .
                      </p>
                    </div>

                    <div className="border border-black/8 bg-[#fafafa] p-4">
                      <p className="font-semibold text-[#0a0a0a]">
                        Способы оплаты
                      </p>
                      <p className="mt-1 text-[#525252]">
                        Payme, Click, Uzum Bank, карты Uzcard и Humo, а также наличными курьеру или в шоуруме ({content.address}).
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {openTab === "returns" && (
                <div className="space-y-5">
                  <div className="flex items-center gap-2.5 text-[#6b1d2a]">
                    <RefreshCw className="h-4 w-4" strokeWidth={1.6} />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">
                      Гарантия спокойной покупки
                    </span>
                  </div>
                  <h3 className="font-display text-[20px] font-extrabold uppercase tracking-[0.04em] text-[#0a0a0a]">
                    Обмен и возврат в течение 14 дней
                  </h3>

                  <div className="space-y-3 text-[13.5px] leading-[1.6] text-[#333333]">
                    <p>
                      Вы можете обменять размер или оформить возврат в течение{" "}
                      <span className="font-semibold text-[#0a0a0a]">
                        14 календарных дней
                      </span>{" "}
                      с момента получения заказа.
                    </p>
                    <ul className="space-y-2 border-l-2 border-[#6b1d2a] pl-4 text-[#525252]">
                      <li>
                        Изделие не было в носке и сохранило товарный вид, все фирменные бирки и упаковку.
                      </li>
                      <li>
                        Обмен размера в Ташкенте можно оформить в шоуруме или через курьера.
                      </li>
                      <li>
                        Возврат денежных средств осуществляется на карту (Uzcard / Humo / Payme / Click) или наличными в течение 1–3 рабочих дней.
                      </li>
                    </ul>
                    <p className="pt-2 text-[13px] text-[#525252]">
                      Для оформления возврата свяжитесь с нами по телефону{" "}
                      <span className="font-mono font-medium text-[#0a0a0a]">
                        {content.phone}
                      </span>{" "}
                      или в Telegram{" "}
                      <span className="font-mono font-medium text-[#6b1d2a]">
                        {content.telegram_handle}
                      </span>
                      .
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
