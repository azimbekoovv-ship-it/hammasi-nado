"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { formatUzs } from "@/lib/format";
import {
  findBestLookForClick,
  FITTING_TABS,
  getLooksContainingSku,
  getProductSlot,
  MODEL_LOOKS,
  type FittingFilterTab,
  type ModelLook,
} from "@/lib/model-looks";
import type { Product } from "@/types/store";

interface FittingRoomStudioProps {
  open: boolean;
  initialProduct: Product | null;
  brandName: string;
  brandShortName: string;
  products: Product[];
  onClose: () => void;
  onAddLookToCart: (items: Array<{ product: Product; size: string }>) => void;
  onSelectProductDetail: (product: Product) => void;
}

const SIZES = ["XS", "S", "M", "L"] as const;

export function FittingRoomStudio({
  open,
  initialProduct,
  brandName,
  brandShortName,
  products,
  onClose,
  onAddLookToCart,
  onSelectProductDetail,
}: FittingRoomStudioProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && products.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-2 backdrop-blur-[4px] sm:p-4 lg:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`Примерочная ${brandName}`}
          data-testid="fitting-room-modal"
        >
          <FittingRoomInner
            key={initialProduct?.sku ?? "real-looks-default"}
            initialProduct={initialProduct}
            brandShortName={brandShortName}
            products={products}
            onClose={onClose}
            onAddLookToCart={onAddLookToCart}
            onSelectProductDetail={onSelectProductDetail}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface FittingRoomInnerProps {
  initialProduct: Product | null;
  brandShortName: string;
  products: Product[];
  onClose: () => void;
  onAddLookToCart: (items: Array<{ product: Product; size: string }>) => void;
  onSelectProductDetail: (product: Product) => void;
}

function FittingRoomInner({
  initialProduct,
  brandShortName,
  products,
  onClose,
  onAddLookToCart,
  onSelectProductDetail,
}: FittingRoomInnerProps) {
  const initialLook: ModelLook = useMemo(() => {
    if (initialProduct) {
      const matching = getLooksContainingSku(initialProduct.sku);
      if (matching.length > 0) return matching[0];
    }
    return MODEL_LOOKS[0];
  }, [initialProduct]);

  const [activeTab, setActiveTab] = useState<FittingFilterTab>("all");
  const [activeLookId, setActiveLookId] = useState<string>(initialLook.id);
  const [focusedSku, setFocusedSku] = useState<string | null>(
    initialProduct?.sku ?? null
  );
  const [excludedSkus, setExcludedSkus] = useState<string[]>([]);
  const [selectedSize, setSelectedSize] = useState<string>("M");
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);

  const productBySku = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of products) map.set(p.sku, p);
    return map;
  }, [products]);

  const activeLook = useMemo(
    () => MODEL_LOOKS.find((l) => l.id === activeLookId) ?? MODEL_LOOKS[0],
    [activeLookId]
  );

  const activeLookIndex = useMemo(
    () => Math.max(0, MODEL_LOOKS.findIndex((l) => l.id === activeLook.id)),
    [activeLook.id]
  );

  // Alternate looks for the currently focused SKU ("одна вещь в разных образах")
  const focusedItemLooks = useMemo(
    () => (focusedSku ? getLooksContainingSku(focusedSku) : []),
    [focusedSku]
  );

  // Real store products worn in the current real photo
  const wornProducts = useMemo(
    () =>
      activeLook.skus
        .map((sku) => productBySku.get(sku))
        .filter((p): p is Product => p !== undefined),
    [activeLook.skus, productBySku]
  );

  const selectedToBuy = useMemo(
    () => wornProducts.filter((p) => !excludedSkus.includes(p.sku)),
    [wornProducts, excludedSkus]
  );

  const lookTotalUzs = useMemo(
    () => selectedToBuy.reduce((sum, p) => sum + p.priceUzs, 0),
    [selectedToBuy]
  );

  const visibleProducts = useMemo(() => {
    if (activeTab === "all") return products;
    return products.filter((p) => getProductSlot(p) === activeTab);
  }, [products, activeTab]);

  const handleSelectProduct = (product: Product) => {
    const nextLook = findBestLookForClick(product.sku, activeLook);
    setFocusedSku(product.sku);
    setActiveLookId(nextLook.id);
    setExcludedSkus([]);
    setAiNote(null);
  };

  const handleStepLook = (delta: number) => {
    const nextIdx =
      (activeLookIndex + delta + MODEL_LOOKS.length) % MODEL_LOOKS.length;
    setActiveLookId(MODEL_LOOKS[nextIdx].id);
    setFocusedSku(null);
    setExcludedSkus([]);
    setAiNote(null);
  };

  const handleToggleIncludeSku = (sku: string) => {
    setExcludedSkus((prev) =>
      prev.includes(sku) ? prev.filter((s) => s !== sku) : [...prev, sku]
    );
  };

  const handleAiStylist = async () => {
    setAiLoading(true);
    try {
      const res = await fetch("/api/stylist-look", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentLookId: activeLook.id }),
      });
      const data = await res.json();
      if (res.ok && data.lookId) {
        setActiveLookId(data.lookId);
        setFocusedSku(null);
        setExcludedSkus([]);
        setAiNote(data.note ?? null);
      }
    } finally {
      setAiLoading(false);
    }
  };

  const handleBuyLook = () => {
    if (selectedToBuy.length === 0) return;
    onAddLookToCart(
      selectedToBuy.map((product) => ({
        product,
        size: product.sizes.includes(selectedSize)
          ? selectedSize
          : product.sizes[0] ?? "M",
      }))
    );
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1400);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.985, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.985, y: 8 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      onClick={(e) => e.stopPropagation()}
      className="flex h-[93vh] w-full max-w-[1360px] flex-col overflow-hidden rounded-[20px] border border-black/12 bg-[#efefef] shadow-[0_24px_64px_rgba(0,0,0,0.26)]"
    >
      {/* Slim Minimal Top Bar */}
      <div className="flex shrink-0 items-center justify-between border-b border-black/8 bg-white px-5 py-3.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Назад"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/10 text-[#0a0a0a] transition-colors hover:border-[#6b1d2a] hover:text-[#6b1d2a]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <span className="inline-flex h-5 items-center bg-[#6b1d2a] px-1.5 font-mono text-[10px] font-medium tracking-[0.08em] text-white">
            {brandShortName}
          </span>
          <h2 className="font-display text-[13px] font-extrabold uppercase tracking-[0.16em] text-[#0a0a0a]">
            Примерочная
          </h2>
          <span className="hidden text-[12px] text-[#6e6e6e] sm:inline">
            — реальные образы на модели
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          data-testid="fitting-room-close"
          aria-label="Закрыть примерочную"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#404040] transition-colors hover:bg-[#f2f2f2] hover:text-[#0a0a0a]"
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>

      {/* 3-Column Studio Body */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-12 lg:overflow-hidden">
        {/* LEFT COLUMN: Real Store Garments (4 cols) */}
        <aside className="flex max-h-[440px] flex-col rounded-[16px] border border-black/8 bg-white p-4 lg:col-span-4 lg:max-h-none lg:min-h-0">
          <div className="flex gap-1 overflow-x-auto border-b border-black/8 pb-3">
            {FITTING_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  data-testid={`fitting-tab-${tab.id}`}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-colors duration-150 ${
                    active
                      ? "bg-[#6b1d2a] text-white"
                      : "text-[#525252] hover:bg-[#f3f3f3] hover:text-[#0a0a0a]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="mt-3 grid min-h-0 flex-1 grid-cols-2 gap-2.5 overflow-y-auto pr-1">
            {visibleProducts.map((product) => {
              const isWornNow = activeLook.skus.includes(product.sku);
              const lookCount = getLooksContainingSku(product.sku).length;
              return (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => handleSelectProduct(product)}
                  data-testid={`fitting-item-${product.sku}`}
                  className={`group flex flex-col rounded-[12px] border p-2 text-left transition-all duration-150 ${
                    isWornNow
                      ? "border-[#6b1d2a] bg-[#faf7f8]"
                      : "border-black/8 bg-[#fafafa] hover:border-black/25"
                  }`}
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[8px] bg-[#ececec]">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    {isWornNow ? (
                      <span className="absolute bottom-1.5 left-1.5 rounded-full bg-[#6b1d2a] px-2 py-0.5 text-[10px] font-medium text-white">
                        На модели
                      </span>
                    ) : (
                      lookCount > 1 && (
                        <span className="absolute bottom-1.5 left-1.5 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-medium text-[#0a0a0a]">
                          {lookCount} образа
                        </span>
                      )
                    )}
                  </div>

                  <p className="mt-2 line-clamp-2 text-[12px] font-medium leading-[1.3] text-[#0a0a0a]">
                    {product.name}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#6e6e6e]">
                    {formatUzs(product.priceUzs)}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        {/* CENTER STAGE: Real Studio Photo of Your Model (5 cols) */}
        <section className="relative flex min-h-[560px] flex-col items-center justify-between overflow-hidden rounded-[16px] border border-black/8 bg-[#dcdedd] px-4 py-4 lg:col-span-5 lg:min-h-0">
          {/* Top Bar: Mood + Same-Item Multi-Look Switcher */}
          <div className="relative z-20 flex w-full items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-[#0a0a0a] backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6b1d2a]" />
              <span>{activeLook.mood}</span>
            </span>

            {focusedItemLooks.length > 1 ? (
              <div className="inline-flex rounded-full border border-black/10 bg-white/95 p-0.5 text-[11px] font-semibold">
                {focusedItemLooks.map((look, idx) => {
                  const active = look.id === activeLook.id;
                  return (
                    <button
                      key={look.id}
                      type="button"
                      onClick={() => {
                        setActiveLookId(look.id);
                        setExcludedSkus([]);
                        setAiNote(null);
                      }}
                      data-testid={`fitting-variant-${idx + 1}`}
                      className={`rounded-full px-3 py-0.5 transition-colors ${
                        active
                          ? "bg-[#6b1d2a] text-white"
                          : "text-[#525252] hover:text-[#0a0a0a]"
                      }`}
                    >
                      Образ {idx + 1}
                    </button>
                  );
                })}
              </div>
            ) : (
              <span className="font-mono text-[11px] tabular-nums text-[#404040]">
                {String(activeLookIndex + 1).padStart(2, "0")} /{" "}
                {String(MODEL_LOOKS.length).padStart(2, "0")}
              </span>
            )}
          </div>

          {/* Real Photorealistic Model Portrait with Prev/Next Arrows */}
          <div className="relative my-2 flex min-h-0 w-full flex-1 items-center justify-center">
            <button
              type="button"
              onClick={() => handleStepLook(-1)}
              aria-label="Предыдущий образ"
              data-testid="fitting-prev-look"
              className="absolute left-0 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white/85 text-[#0a0a0a] backdrop-blur-sm transition-colors hover:border-[#6b1d2a] hover:text-[#6b1d2a]"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.6} />
            </button>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeLook.id}
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.985 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="flex h-full max-h-[520px] items-center justify-center"
              >
                <img
                  src={activeLook.imageUrl}
                  alt={activeLook.title}
                  data-testid="fitting-model-photo"
                  className="h-full max-h-[520px] w-auto rounded-[14px] object-contain shadow-[0_18px_40px_rgba(0,0,0,0.12)]"
                />
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              onClick={() => handleStepLook(1)}
              aria-label="Следующий образ"
              data-testid="fitting-next-look"
              className="absolute right-0 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white/85 text-[#0a0a0a] backdrop-blur-sm transition-colors hover:border-[#6b1d2a] hover:text-[#6b1d2a]"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </div>

          {/* Bottom Caption + Minimal Controls */}
          <div className="relative z-20 flex w-full flex-col items-center gap-2.5">
            <p className="max-w-[440px] text-center text-[12px] leading-[1.45] text-[#262626]">
              {aiNote ?? activeLook.stylingTip}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                disabled={aiLoading}
                onClick={() => void handleAiStylist()}
                data-testid="fitting-ai-stylist-btn"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#0a0a0a] px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#6b1d2a] disabled:opacity-55"
              >
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>{aiLoading ? "Подбираю..." : "ИИ-стилист"}</span>
              </button>

              {/* Minimal Look Strip Dots */}
              <div className="flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-2 backdrop-blur-sm">
                {MODEL_LOOKS.map((look, idx) => {
                  const active = look.id === activeLook.id;
                  return (
                    <button
                      key={look.id}
                      type="button"
                      onClick={() => {
                        setActiveLookId(look.id);
                        setFocusedSku(null);
                        setExcludedSkus([]);
                        setAiNote(null);
                      }}
                      aria-label={`Образ ${idx + 1}: ${look.title}`}
                      className={`h-2 rounded-full transition-all duration-200 ${
                        active
                          ? "w-5 bg-[#6b1d2a]"
                          : "w-2 bg-black/25 hover:bg-black/50"
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: Shop The Real Look (3 cols) */}
        <aside className="flex flex-col justify-between rounded-[16px] border border-black/8 bg-white p-5 lg:col-span-3">
          <div>
            <p className="font-display text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#0a0a0a]">
              На модели
            </p>
            <p className="mt-1 text-[12px] text-[#6e6e6e]">
              {activeLook.title}
            </p>

            {/* Real Store Items in This Look */}
            <div className="mt-4 space-y-2.5">
              {wornProducts.map((product) => {
                const included = !excludedSkus.includes(product.sku);
                return (
                  <div
                    key={product.id}
                    className={`flex items-center gap-2.5 rounded-[10px] border p-2 transition-colors ${
                      included
                        ? "border-black/12 bg-[#fafafa]"
                        : "border-black/8 bg-white opacity-55"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleIncludeSku(product.sku)}
                      aria-label={
                        included
                          ? `Убрать из покупки: ${product.name}`
                          : `Добавить в покупку: ${product.name}`
                      }
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border transition-colors ${
                        included
                          ? "border-[#6b1d2a] bg-[#6b1d2a] text-white"
                          : "border-black/25 bg-white"
                      }`}
                    >
                      {included && <Check className="h-3 w-3" strokeWidth={2.5} />}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectProductDetail(product);
                      }}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="h-12 w-10 shrink-0 rounded-[6px] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[10px] text-[#6b1d2a]">
                          {product.sku}
                        </p>
                        <p className="truncate text-[12px] font-medium text-[#0a0a0a]">
                          {product.name}
                        </p>
                        <p className="font-mono text-[11px] tabular-nums text-[#525252]">
                          {formatUzs(product.priceUzs)}
                        </p>
                      </div>
                    </button>
                  </div>
                );
              })}

              {activeLook.bonusPieces?.map((label) => (
                <div
                  key={label}
                  className="rounded-[10px] border border-dashed border-black/15 px-3 py-2.5 text-[11px] text-[#6e6e6e]"
                >
                  {label}
                </div>
              ))}
            </div>

            {/* Size Picker */}
            {wornProducts.length > 0 && (
              <div className="mt-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0a0a0a]">
                  Размер
                </p>
                <div className="mt-2 grid grid-cols-4 gap-1.5">
                  {SIZES.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`h-9 rounded-[8px] font-mono text-[12px] font-medium transition-colors ${
                          active
                            ? "bg-[#6b1d2a] text-white"
                            : "border border-black/12 bg-white text-[#0a0a0a] hover:bg-[#f4f4f4]"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Total & Primary CTA */}
          <div className="mt-6 border-t border-black/8 pt-4">
            <div className="mb-3 flex items-baseline justify-between">
              <span className="text-[12px] text-[#6e6e6e]">
                Итого ({selectedToBuy.length})
              </span>
              <span
                data-testid="fitting-look-total"
                className="font-mono text-[16px] font-semibold tabular-nums text-[#0a0a0a]"
              >
                {formatUzs(lookTotalUzs)}
              </span>
            </div>

            <button
              type="button"
              disabled={selectedToBuy.length === 0}
              onClick={handleBuyLook}
              data-testid="fitting-shop-look-btn"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-[#6b1d2a] px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#4a121c] active:scale-[0.98] disabled:opacity-40"
            >
              {addedFeedback ? (
                <>
                  <Check className="h-4 w-4" strokeWidth={1.6} />
                  <span>Добавлено в корзину</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
                  <span>
                    {selectedToBuy.length > 0
                      ? "Купить образ"
                      : "Скоро в продаже"}
                  </span>
                </>
              )}
            </button>
          </div>
        </aside>
      </div>
    </motion.div>
  );
}
