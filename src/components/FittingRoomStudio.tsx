"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { formatUzs } from "@/lib/format";
import {
  ALL_FITTING_VIEWS,
  BASE_MODEL_LOOK,
  findBestLookForClick,
  FITTING_TABS,
  getProductSlot,
  getViewById,
  getViewsForSku,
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
            key={initialProduct?.sku ?? "atelier-fitting-default"}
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
      const matching = getViewsForSku(initialProduct.sku);
      if (matching.length > 0) return matching[0];
    }
    return BASE_MODEL_LOOK;
  }, [initialProduct]);

  const [activeTab, setActiveTab] = useState<FittingFilterTab>("all");
  const [activeLookId, setActiveLookId] = useState<string>(initialLook.id);
  const [selectedSize, setSelectedSize] = useState<string>("M");
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);

  // Preload all transparent mannequin cutouts for instant zero-blink garment swaps
  useEffect(() => {
    for (const view of ALL_FITTING_VIEWS) {
      const preload = new window.Image();
      preload.src = view.cutoutUrl;
    }
  }, []);

  const productBySku = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of products) map.set(p.sku, p);
    return map;
  }, [products]);

  const activeLook = useMemo(() => getViewById(activeLookId), [activeLookId]);

  const wornProducts = useMemo(
    () =>
      activeLook.skus
        .map((sku) => productBySku.get(sku))
        .filter((p): p is Product => p !== undefined),
    [activeLook.skus, productBySku]
  );

  const lookTotalUzs = useMemo(
    () => wornProducts.reduce((sum, p) => sum + p.priceUzs, 0),
    [wornProducts]
  );

  // All 9 individual garments (HN-01..HN-09) have seamless full-body mannequin cutouts
  const tryableProducts = useMemo(
    () => products.filter((p) => getViewsForSku(p.sku).length > 0),
    [products]
  );

  const visibleProducts = useMemo(() => {
    if (activeTab === "all") return tryableProducts;
    return tryableProducts.filter((p) => getProductSlot(p) === activeTab);
  }, [tryableProducts, activeTab]);

  const handleSelectProduct = (product: Product) => {
    const nextLook = findBestLookForClick(product.sku, activeLook);
    setActiveLookId(nextLook.id);
    setAiNote(null);
  };

  const handleResetToBase = () => {
    setActiveLookId(BASE_MODEL_LOOK.id);
    setAiNote(null);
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
        setAiNote(data.note ?? null);
      }
    } finally {
      setAiLoading(false);
    }
  };

  const handleBuyLook = () => {
    if (wornProducts.length === 0) return;
    onAddLookToCart(
      wornProducts.map((product) => ({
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
      className="flex h-[94vh] w-full max-w-[1380px] flex-col overflow-hidden rounded-[20px] border border-black/12 bg-[#efefef] shadow-[0_24px_64px_rgba(0,0,0,0.26)]"
    >
      {/* Slim Minimal Top Bar */}
      <div className="flex shrink-0 items-center justify-between border-b border-black/8 bg-white px-5 py-3">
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
            — шоурум Hammasi Nado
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

      {/* 3-Column Boutique Fitting Studio Body */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-3.5 sm:p-4 lg:grid-cols-12 lg:overflow-hidden">
        {/* LEFT COLUMN: All 9 Individual Garments (4 cols) */}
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

          <div className="mt-3 grid min-h-0 flex-1 grid-cols-2 content-start gap-2.5 overflow-y-auto pr-1">
            {visibleProducts.map((product) => {
              const isWornNow = activeLook.skus.includes(product.sku);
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
                    {isWornNow && (
                      <span className="absolute bottom-1.5 left-1.5 rounded-full bg-[#6b1d2a] px-2 py-0.5 text-[10px] font-medium text-white">
                        На манекене
                      </span>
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

        {/* CENTER STAGE: Luxury Boutique Fitting Room Backdrop + Large Borderless Mannequin (5 cols) */}
        <section
          data-testid="fitting-room-stage"
          className="relative flex min-h-[620px] flex-col items-center justify-between overflow-hidden rounded-[16px] border border-black/10 bg-[#e4dfd7] px-4 py-3.5 lg:col-span-5 lg:min-h-0"
        >
          {/* ARCHITECTURAL LUXURY DRESSING ROOM BACKGROUND */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {/* Warm Plaster Showroom Wall + Soft Ceiling Gallery Spotlight */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 74% 58% at 50% 18%, #f8f6f2 0%, #eae5dd 48%, #d7d0c5 100%)",
              }}
            />

            {/* Subtle Left & Right Fluted Architectural Wall Moldings */}
            <div className="absolute inset-y-0 left-0 w-[13%] border-r border-black/[0.06] bg-gradient-to-r from-[#cbc3b7]/55 via-[#d8d1c7]/30 to-transparent" />
            <div className="absolute inset-y-0 right-0 w-[13%] border-l border-black/[0.06] bg-gradient-to-l from-[#cbc3b7]/55 via-[#d8d1c7]/30 to-transparent" />

            {/* Subtle Deep Oxblood Velvet Fitting Curtain Edge on Far Sides */}
            <div
              className="absolute inset-y-0 left-0 w-[34px] opacity-85"
              style={{
                background:
                  "linear-gradient(90deg, #4b141e 0%, #6b1d2a 52%, rgba(107,29,42,0.18) 88%, transparent 100%)",
              }}
            />
            <div
              className="absolute inset-y-0 right-0 w-[34px] opacity-85"
              style={{
                background:
                  "linear-gradient(270deg, #4b141e 0%, #6b1d2a 52%, rgba(107,29,42,0.18) 88%, transparent 100%)",
              }}
            />

            {/* Tall Minimalist Arched Boutique Mirror Frame Behind Mannequin */}
            <div
              className="absolute left-1/2 top-[24px] h-[79%] w-[64%] max-w-[340px] -translate-x-1/2 rounded-t-[170px] border border-[#2a2521]/18 shadow-[inset_0_0_40px_rgba(255,255,255,0.65)]"
              style={{
                background:
                  "linear-gradient(165deg, rgba(255,255,255,0.58) 0%, rgba(244,242,238,0.34) 48%, rgba(226,221,214,0.22) 100%)",
              }}
            />
            {/* Inner Fine Brass/Stone Hairline Inside Arch */}
            <div className="pointer-events-none absolute left-1/2 top-[31px] h-[77%] w-[61%] max-w-[324px] -translate-x-1/2 rounded-t-[162px] border border-white/60" />

            {/* Subtle Ceiling Track Lamp Glow at Top Center */}
            <div className="absolute left-1/2 top-0 h-[18px] w-[140px] -translate-x-1/2 rounded-b-full bg-white/70 blur-[10px]" />

            {/* Architectural Baseboard Trim + Warm Travertine Showroom Floor */}
            <div className="absolute inset-x-0 bottom-[18.5%] h-[9px] border-y border-black/[0.08] bg-[#dfd9cf]" />
            <div
              className="absolute inset-x-0 bottom-0 h-[18.5%]"
              style={{
                background:
                  "linear-gradient(180deg, #d3cbc0 0%, #dcd5cb 42%, #cfc6ba 100%)",
              }}
            />

            {/* Subtle Boutique Rug / Stone Platform Glow Under Mannequin */}
            <div className="absolute bottom-[5.5%] left-1/2 h-[34px] w-[260px] -translate-x-1/2 rounded-full bg-white/35 blur-[8px]" />
            {/* Realistic Grounded Contact Shadow Directly Under Her White Socks */}
            <div className="absolute bottom-[8.2%] left-1/2 h-[15px] w-[146px] -translate-x-1/2 rounded-full bg-[#241d18]/28 blur-[6px]" />
          </div>

          {/* Top Floating Minimal Pill */}
          <div className="relative z-20 flex w-full items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-black/8 bg-white/88 px-3 py-1 text-[11px] font-medium text-[#0a0a0a] backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6b1d2a]" />
              <span>{activeLook.mood}</span>
            </span>

            {activeLook.kind !== "base" && (
              <button
                type="button"
                onClick={handleResetToBase}
                data-testid="fitting-reset-btn"
                className="inline-flex h-7 items-center gap-1.5 rounded-full border border-black/10 bg-white/88 px-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0a0a0a] backdrop-blur-sm transition-colors hover:border-[#6b1d2a] hover:text-[#6b1d2a]"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.7} />
                <span>Сбросить</span>
              </button>
            )}
          </div>

          {/* LARGE FULL-HEIGHT BORDERLESS MANNEQUIN */}
          <div className="relative z-20 flex min-h-0 w-full flex-1 items-end justify-center pb-1">
            <div className="relative flex h-full w-full items-end justify-center">
              <AnimatePresence initial={false}>
                <motion.img
                  key={activeLook.id}
                  src={activeLook.cutoutUrl}
                  alt={activeLook.title}
                  draggable={false}
                  data-testid="fitting-model-photo"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.14, ease: "easeOut" }}
                  className="pointer-events-none absolute bottom-0 h-[99%] max-h-[670px] w-auto object-contain drop-shadow-[0_14px_22px_rgba(32,24,18,0.16)]"
                />
              </AnimatePresence>
            </div>
          </div>

          {/* Compact Bottom Bar: Short Note + AI Stylist */}
          <div className="relative z-20 flex w-full flex-col items-center gap-1.5 pt-1">
            <p className="max-w-[430px] rounded-full bg-white/75 px-3.5 py-1 text-center text-[11px] leading-[1.35] text-[#221d1a] backdrop-blur-sm">
              {aiNote ?? activeLook.stylingTip}
            </p>

            <button
              type="button"
              disabled={aiLoading}
              onClick={() => void handleAiStylist()}
              data-testid="fitting-ai-stylist-btn"
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#0a0a0a] px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-white shadow-sm transition-colors hover:bg-[#6b1d2a] disabled:opacity-55"
            >
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>{aiLoading ? "Подбираю..." : "ИИ-стилист"}</span>
            </button>
          </div>
        </section>

        {/* RIGHT COLUMN: Shop Selected Garment (3 cols) */}
        <aside className="flex flex-col justify-between rounded-[16px] border border-black/8 bg-white p-5 lg:col-span-3">
          <div>
            <p className="font-display text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#0a0a0a]">
              На манекене
            </p>
            <p className="mt-1 text-[12px] text-[#6e6e6e]">
              {activeLook.title}
            </p>

            <div className="mt-4 space-y-2.5">
              {activeLook.kind === "base" && (
                <div className="rounded-[10px] border border-dashed border-black/15 bg-[#fafafa] px-3.5 py-4 text-[12px] leading-[1.5] text-[#525252]">
                  Сейчас на манекене базовая одежда (чёрная майка, леггинсы и белые носки). Нажмите на любую вещь слева, чтобы примерить её.
                </div>
              )}

              {wornProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center gap-2.5 rounded-[10px] border border-black/12 bg-[#fafafa] p-2"
                >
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
                Итого ({wornProducts.length})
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
              disabled={wornProducts.length === 0}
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
                    {wornProducts.length > 0
                      ? "Купить вещь"
                      : "Выберите вещь слева"}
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
