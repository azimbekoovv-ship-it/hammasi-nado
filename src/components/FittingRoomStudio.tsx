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
  ALL_PRELOAD_URLS,
  BASE_MANNEQUIN_FULL_URL,
  BASE_MANNEQUIN_NO_LEGGINGS_URL,
  FITTING_ROOM_BG_URL,
  FITTING_TABS,
  FOREGROUND_ARMS_LAYER_URL,
  getLayerBySku,
  getProductSlot,
  type FittingFilterTab,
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
            key={initialProduct?.sku ?? "dressup-game-default"}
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
  const initialLayer = initialProduct
    ? getLayerBySku(initialProduct.sku)
    : undefined;

  const [activeTab, setActiveTab] = useState<FittingFilterTab>("all");
  const [selectedTopSku, setSelectedTopSku] = useState<string | null>(
    initialLayer?.slot === "top" ? initialLayer.sku : null
  );
  const [selectedBottomSku, setSelectedBottomSku] = useState<string | null>(
    initialLayer?.slot === "bottom" ? initialLayer.sku : null
  );
  const [selectedSize, setSelectedSize] = useState<string>("M");
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);

  // Preload room backdrop + all modular top/bottom PNG layers for instant zero-blink dress-up
  useEffect(() => {
    for (const url of ALL_PRELOAD_URLS) {
      const img = new window.Image();
      img.src = url;
    }
  }, []);

  const productBySku = useMemo(() => {
    const map = new Map<string, Product>();
    for (const p of products) map.set(p.sku, p);
    return map;
  }, [products]);

  const topLayer = useMemo(
    () => (selectedTopSku ? getLayerBySku(selectedTopSku) : undefined),
    [selectedTopSku]
  );
  const bottomLayer = useMemo(
    () => (selectedBottomSku ? getLayerBySku(selectedBottomSku) : undefined),
    [selectedBottomSku]
  );

  // Use leggings-free base whenever wearing full-length wide pants/jeans
  const baseMannequinUrl = bottomLayer?.hidesBaseLeggings
    ? BASE_MANNEQUIN_NO_LEGGINGS_URL
    : BASE_MANNEQUIN_FULL_URL;

  // Show foreground arms/hands layer above pants/skirt when top is sleeveless (base camisole or HN-03 tank)
  const showForegroundArms =
    Boolean(bottomLayer) && (!topLayer || Boolean(topLayer.sleeveless));

  const wornProducts = useMemo(() => {
    const list: Product[] = [];
    if (selectedTopSku) {
      const p = productBySku.get(selectedTopSku);
      if (p) list.push(p);
    }
    if (selectedBottomSku) {
      const p = productBySku.get(selectedBottomSku);
      if (p) list.push(p);
    }
    return list;
  }, [selectedTopSku, selectedBottomSku, productBySku]);

  const lookTotalUzs = useMemo(
    () => wornProducts.reduce((sum, p) => sum + p.priceUzs, 0),
    [wornProducts]
  );

  const tryableProducts = useMemo(
    () => products.filter((p) => Boolean(getLayerBySku(p.sku))),
    [products]
  );

  const visibleProducts = useMemo(() => {
    if (activeTab === "all") return tryableProducts;
    return tryableProducts.filter((p) => getProductSlot(p) === activeTab);
  }, [tryableProducts, activeTab]);

  // Game-like independent slot dress-up:
  // - Selecting a Top keeps the current Bottom intact (or swaps only the Top)
  // - Selecting a Bottom keeps the current Top intact (or swaps only the Bottom)
  // - Clicking an already-worn garment removes ONLY that garment!
  const handleSelectProduct = (product: Product) => {
    const layer = getLayerBySku(product.sku);
    if (!layer) return;
    setAiNote(null);

    if (layer.slot === "top") {
      setSelectedTopSku((prev) => (prev === layer.sku ? null : layer.sku));
    } else {
      setSelectedBottomSku((prev) => (prev === layer.sku ? null : layer.sku));
    }
  };

  const handleResetAll = () => {
    setSelectedTopSku(null);
    setSelectedBottomSku(null);
    setAiNote(null);
  };

  const handleAiStylist = async () => {
    setAiLoading(true);
    try {
      const res = await fetch("/api/stylist-look", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentTopSku: selectedTopSku,
          currentBottomSku: selectedBottomSku,
        }),
      });
      const data = await res.json();
      if (res.ok && (data.topSku || data.bottomSku)) {
        setSelectedTopSku(data.topSku ?? null);
        setSelectedBottomSku(data.bottomSku ?? null);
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

  const stageStatusLabel =
    topLayer && bottomLayer
      ? "Верх + Низ"
      : topLayer
        ? "Примерка верха"
        : bottomLayer
          ? "Примерка низа"
          : "Базовый манекен";

  const activeCaption =
    aiNote ??
    (topLayer && bottomLayer
      ? "Вы можете в любой момент заменить отдельно верх или низ — образ обновится мгновенно."
      : topLayer
        ? `${topLayer.fitNote} Добавьте любой низ слева, чтобы собрать образ.`
        : bottomLayer
          ? `${bottomLayer.fitNote} Добавьте любой верх слева, чтобы собрать образ.`
          : "Собирайте образ как в игре: выберите верх, добавьте низ и меняйте любую вещь в один клик.");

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
            — собирайте верх и низ в один клик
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

      {/* 3-Column Boutique Dress-Up Studio */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-3.5 sm:p-4 lg:grid-cols-12 lg:overflow-hidden">
        {/* LEFT COLUMN: Wardrobe Items (4 cols) */}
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
              const isWornNow =
                product.sku === selectedTopSku ||
                product.sku === selectedBottomSku;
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

        {/* CENTER STAGE: Full-Height Boutique Fitting Room + Large Layered Dress-Up Mannequin (5 cols) */}
        <section
          data-testid="fitting-room-stage"
          className="relative flex min-h-[640px] flex-col items-center justify-end overflow-hidden rounded-[16px] border border-black/10 bg-[#eceae7] lg:col-span-5 lg:min-h-0"
        >
          {/* FITTING ROOM BACKGROUND */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          >
            <img
              src={FITTING_ROOM_BG_URL}
              alt=""
              className="h-full w-full scale-[1.03] object-cover object-center blur-[1.5px]"
            />
            {/* Calm bright studio daylight center so the mannequin & garments pop cleanly */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 52% 82% at 50% 48%, rgba(250,249,247,0.72) 0%, rgba(246,244,241,0.34) 58%, rgba(20,14,16,0.16) 100%)",
              }}
            />
            {/* Realistic soft contact shadow directly under her white socks */}
            <div className="absolute bottom-[54px] left-1/2 h-[20px] w-[190px] -translate-x-1/2 rounded-full bg-[#1a1315]/28 blur-[8px]" />
          </div>

          {/* Floating Top Pill + Reset */}
          <div className="pointer-events-none absolute inset-x-4 top-3.5 z-30 flex items-center justify-between gap-2">
            <span className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white/95 px-3 py-1 text-[11px] font-medium text-[#0a0a0a] shadow-sm backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6b1d2a]" />
              <span>{stageStatusLabel}</span>
            </span>

            {wornProducts.length > 0 && (
              <button
                type="button"
                onClick={handleResetAll}
                data-testid="fitting-reset-btn"
                className="pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-full border border-black/10 bg-white/95 px-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0a0a0a] shadow-sm backdrop-blur-sm transition-colors hover:border-[#6b1d2a] hover:text-[#6b1d2a]"
              >
                <RotateCcw className="h-3 w-3" strokeWidth={1.7} />
                <span>Сбросить</span>
              </button>
            )}
          </div>

          {/* EXTRA-LARGE FULL-HEIGHT PIXEL-LOCKED MULTI-LAYER DRESS-UP MANNEQUIN */}
          <div className="relative z-20 flex h-full w-full items-end justify-center pb-[52px] pt-2">
            <div className="relative inline-flex h-[98%] max-h-[760px] items-end justify-center">
              {/* Layer 0: In-flow Base Mannequin defines exact intrinsic pixel dimensions for all overlay layers */}
              <img
                src={baseMannequinUrl}
                alt="Манекен Hammasi Nado"
                draggable={false}
                data-testid="fitting-model-base"
                className="pointer-events-none block h-full w-auto object-contain drop-shadow-[0_16px_26px_rgba(20,12,15,0.24)]"
              />

              {/* Layer 1: Independent Bottom Garment Slot */}
              <AnimatePresence initial={false}>
                {bottomLayer && (
                  <motion.img
                    key={bottomLayer.sku}
                    src={bottomLayer.layerUrl}
                    alt={bottomLayer.sku}
                    draggable={false}
                    data-testid="fitting-layer-bottom"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.14, ease: "easeOut" }}
                    className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                  />
                )}
              </AnimatePresence>

              {/* Layer 2: Foreground Hands & Forearms above outer thighs when wearing sleeveless top */}
              {showForegroundArms && (
                <img
                  src={FOREGROUND_ARMS_LAYER_URL}
                  alt=""
                  draggable={false}
                  className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                />
              )}

              {/* Layer 3: Independent Top / Outerwear Garment Slot */}
              <AnimatePresence initial={false}>
                {topLayer && (
                  <motion.img
                    key={topLayer.sku}
                    src={topLayer.layerUrl}
                    alt={topLayer.sku}
                    draggable={false}
                    data-testid="fitting-layer-top"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.14, ease: "easeOut" }}
                    className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                  />
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Floating Compact Bottom Bar: AI Stylist (plus AI note when active) */}
          <div className="pointer-events-none absolute inset-x-4 bottom-3 z-30 flex flex-col items-center gap-1.5">
            {aiNote && (
              <p className="pointer-events-auto max-w-[430px] rounded-full border border-black/8 bg-white/92 px-3.5 py-1 text-center text-[11px] leading-[1.35] text-[#1a1617] shadow-sm backdrop-blur-sm">
                {aiNote}
              </p>
            )}
            <button
              type="button"
              disabled={aiLoading}
              onClick={() => void handleAiStylist()}
              data-testid="fitting-ai-stylist-btn"
              title={activeCaption}
              className="pointer-events-auto inline-flex h-8 items-center gap-1.5 rounded-full bg-[#0a0a0a]/95 px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-white shadow-md backdrop-blur-sm transition-colors hover:bg-[#6b1d2a] disabled:opacity-55"
            >
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>{aiLoading ? "Подбираю..." : "ИИ-стилист"}</span>
            </button>
          </div>
        </section>

        {/* RIGHT COLUMN: Active Top + Bottom Slots & Checkout (3 cols) */}
        <aside className="flex flex-col justify-between rounded-[16px] border border-black/8 bg-white p-5 lg:col-span-3">
          <div>
            <p className="font-display text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#0a0a0a]">
              На манекене
            </p>
            <p className="mt-1 text-[12px] text-[#6e6e6e]">
              {wornProducts.length === 0
                ? "Базовая основа"
                : wornProducts.length === 1
                  ? "Выбрана 1 вещь"
                  : "Собранный образ (верх + низ)"}
            </p>

            {/* Independent Top & Bottom Slot Cards */}
            <div className="mt-4 space-y-2.5">
              {wornProducts.length === 0 && (
                <div className="rounded-[10px] border border-dashed border-black/15 bg-[#fafafa] px-3.5 py-4 text-[12px] leading-[1.5] text-[#525252]">
                  Нажмите на любой верх и любой низ слева — они наденутся вместе и их можно менять независимо друг от друга.
                </div>
              )}

              {wornProducts.map((product) => {
                const layer = getLayerBySku(product.sku);
                const slotLabel = layer?.slot === "top" ? "Верх" : "Низ";
                return (
                  <div
                    key={product.id}
                    data-testid={`worn-slot-${product.sku}`}
                    className="flex items-center gap-2 rounded-[10px] border border-black/12 bg-[#fafafa] p-2"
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
                        <p className="font-mono text-[10px] uppercase text-[#6b1d2a]">
                          {slotLabel} · {product.sku}
                        </p>
                        <p className="truncate text-[12px] font-medium text-[#0a0a0a]">
                          {product.name}
                        </p>
                        <p className="font-mono text-[11px] tabular-nums text-[#525252]">
                          {formatUzs(product.priceUzs)}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectProduct(product)}
                      aria-label={`Снять: ${product.name}`}
                      data-testid={`remove-worn-${product.sku}`}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#6e6e6e] transition-colors hover:bg-black/5 hover:text-[#6b1d2a]"
                    >
                      <X className="h-3.5 w-3.5" strokeWidth={1.7} />
                    </button>
                  </div>
                );
              })}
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
                    {wornProducts.length > 1
                      ? `Купить образ (${wornProducts.length})`
                      : wornProducts.length === 1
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
