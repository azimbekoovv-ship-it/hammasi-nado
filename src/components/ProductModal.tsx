"use client";

import { useState } from "react";
import { Check, MessageSquare, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { formatUzs } from "@/lib/format";
import type { Product } from "@/types/store";

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, size: string) => void;
  onAskAssistant: (prefill: string) => void;
  onTryInFittingRoom?: (product: Product) => void;
}

export function ProductModal({
  product,
  onClose,
  onAddToCart,
  onAskAssistant,
  onTryInFittingRoom,
}: ProductModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [justAdded, setJustAdded] = useState(false);

  const activeSize =
    product && selectedSize && product.sizes.includes(selectedSize)
      ? selectedSize
      : product?.sizes[1] ?? product?.sizes[0] ?? "M";

  const handleAdd = () => {
    if (!product) return;
    onAddToCart(product, activeSize);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="grid max-h-[90vh] w-full max-w-[860px] grid-cols-1 overflow-y-auto border border-black/20 bg-white shadow-[0_12px_36px_rgba(0,0,0,0.14)] md:grid-cols-2"
          >
            <div className="relative aspect-[3/4] bg-[#e8e8e8] md:aspect-auto">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="h-full w-full object-cover object-top"
              />
            </div>

            <div className="flex flex-col justify-between p-6">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <span className="inline-flex items-center gap-2 font-mono text-[12px] tabular-nums text-[var(--ink-muted)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-indigo)]" />
                    {product.sku}
                  </span>
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--ink-muted)] transition-colors duration-150 hover:bg-[var(--bg-raised)] hover:text-[var(--ink-primary)]"
                    aria-label="Закрыть карточку товара"
                  >
                    <X className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>

                <h3
                  id="product-modal-title"
                  className="mt-3 font-display text-[28px] font-normal leading-[1.15] text-[var(--ink-primary)]"
                >
                  {product.name}
                </h3>

                <p className="mt-3 text-[20px] font-medium tabular-nums text-[var(--ink-primary)]">
                  {formatUzs(product.priceUzs)}
                </p>

                <p className="mt-4 text-[14px] leading-[1.6] text-[var(--ink-secondary)]">
                  {product.description}
                </p>

                <div className="mt-5 rounded-[10px] border border-[var(--hairline)] bg-[var(--bg-page)] p-3.5">
                  <p className="text-[12px] text-[var(--ink-muted)]">Состав и уход</p>
                  <p className="mt-1 text-[13px] text-[var(--ink-primary)]">
                    {product.fabric}
                  </p>
                </div>

                <div className="mt-5">
                  <p className="text-[13px] font-medium text-[var(--ink-primary)]">
                    Выберите размер
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {product.sizes.map((size) => {
                      const active = activeSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`h-10 min-w-[48px] rounded-[8px] px-3 text-[13px] font-medium transition-colors duration-150 ${
                            active
                              ? "bg-[var(--accent-indigo)] text-white"
                              : "border border-[var(--hairline-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--bg-raised)]"
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2.5 border-t border-[var(--hairline)] pt-5">
                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={handleAdd}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 bg-[#6b1d2a] px-5 text-[12px] font-semibold uppercase tracking-[0.14em] text-white transition-colors duration-150 hover:bg-[#4a121c] active:scale-[0.98] disabled:opacity-45"
                >
                  {justAdded ? (
                    <>
                      <Check className="h-4 w-4" strokeWidth={1.5} />
                      <span>Добавлено в корзину</span>
                    </>
                  ) : (
                    <span>Добавить в корзину — {formatUzs(product.priceUzs)}</span>
                  )}
                </button>

                {onTryInFittingRoom && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onTryInFittingRoom(product);
                    }}
                    className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[8px] border border-[#6b1d2a]/35 bg-[#faf7f8] px-4 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#6b1d2a] transition-colors duration-150 hover:bg-[#6b1d2a] hover:text-white"
                  >
                    <Sparkles className="h-4 w-4" strokeWidth={1.5} />
                    <span>Смотреть в образах (Примерочная)</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onAskAssistant(
                      `Подскажите, какой размер подойдёт для «${product.name}» (${product.sku}) и как ухаживать за тканью?`
                    );
                  }}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] px-4 text-[13px] font-medium text-[var(--ink-secondary)] transition-colors duration-150 hover:bg-[var(--bg-raised)] hover:text-[var(--ink-primary)]"
                >
                  <MessageSquare className="h-4 w-4" strokeWidth={1.5} />
                  <span>Спросить консультанта о посадке</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
