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
import { FashionDollCanvas } from "@/components/FashionDollCanvas";
import {
  buildDollWardrobe,
  DOLL_CATEGORY_TABS,
  STUDIO_SHOES,
  type DollCategory,
  type DollGarmentItem,
} from "@/lib/doll-wardrobe";
import { formatUzs } from "@/lib/format";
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
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-2 backdrop-blur-[4px] sm:p-4 lg:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`Примерочная ${brandName}`}
          data-testid="fitting-room-modal"
        >
          <FittingRoomInner
            key={initialProduct?.id ?? "doll-default"}
            initialProduct={initialProduct}
            brandName={brandName}
            brandShortName={brandShortName}
            products={products}
            onClose={onClose}
            onAddLookToCart={onAddLookToCart}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface FittingRoomInnerProps {
  initialProduct: Product | null;
  brandName: string;
  brandShortName: string;
  products: Product[];
  onClose: () => void;
  onAddLookToCart: (items: Array<{ product: Product; size: string }>) => void;
}

function FittingRoomInner({
  initialProduct,
  brandShortName,
  products,
  onClose,
  onAddLookToCart,
}: FittingRoomInnerProps) {
  const wardrobe = useMemo(() => buildDollWardrobe(products), [products]);

  // Determine initial dressed state cleanly
  const initialDressed = useMemo(() => {
    const defaultTop =
      wardrobe.find((i) => i.sku === "HN-20") ??
      wardrobe.find((i) => i.category === "top") ??
      null;
    const defaultBottom =
      wardrobe.find((i) => i.sku === "HN-15") ??
      wardrobe.find((i) => i.category === "bottom") ??
      null;
    const defaultShoes = STUDIO_SHOES[0] ?? null;

    if (!initialProduct) {
      return {
        tab: "top" as DollCategory,
        topId: defaultTop?.id ?? null,
        bottomId: defaultBottom?.id ?? null,
        outerwearId: null as string | null,
        setId: null as string | null,
        shoesId: defaultShoes?.id ?? null,
      };
    }

    const matched = wardrobe.find((i) => i.product?.id === initialProduct.id);
    if (!matched) {
      return {
        tab: "top" as DollCategory,
        topId: defaultTop?.id ?? null,
        bottomId: defaultBottom?.id ?? null,
        outerwearId: null as string | null,
        setId: null as string | null,
        shoesId: defaultShoes?.id ?? null,
      };
    }

    if (matched.category === "set") {
      return {
        tab: "set" as DollCategory,
        topId: null,
        bottomId: null,
        outerwearId: null,
        setId: matched.id,
        shoesId: defaultShoes?.id ?? null,
      };
    }

    if (matched.category === "outerwear") {
      return {
        tab: "outerwear" as DollCategory,
        topId: defaultTop?.id ?? null,
        bottomId: defaultBottom?.id ?? null,
        outerwearId: matched.id,
        setId: null,
        shoesId: defaultShoes?.id ?? null,
      };
    }

    if (matched.category === "bottom") {
      return {
        tab: "bottom" as DollCategory,
        topId: defaultTop?.id ?? null,
        bottomId: matched.id,
        outerwearId: null,
        setId: null,
        shoesId: defaultShoes?.id ?? null,
      };
    }

    return {
      tab: "top" as DollCategory,
      topId: matched.id,
      bottomId: defaultBottom?.id ?? null,
      outerwearId: null,
      setId: null,
      shoesId: defaultShoes?.id ?? null,
    };
  }, [initialProduct, wardrobe]);

  const [activeTab, setActiveTab] = useState<DollCategory>(initialDressed.tab);
  const [equippedTopId, setEquippedTopId] = useState<string | null>(
    initialDressed.topId
  );
  const [equippedBottomId, setEquippedBottomId] = useState<string | null>(
    initialDressed.bottomId
  );
  const [equippedOuterwearId, setEquippedOuterwearId] = useState<string | null>(
    initialDressed.outerwearId
  );
  const [equippedSetId, setEquippedSetId] = useState<string | null>(
    initialDressed.setId
  );
  const [equippedShoesId, setEquippedShoesId] = useState<string | null>(
    initialDressed.shoesId
  );

  const [selectedSize, setSelectedSize] = useState<string>("M");
  const [mannequinView, setMannequinView] = useState<"front" | "back">("front");
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);

  const byId = useMemo(() => {
    const map = new Map<string, DollGarmentItem>();
    for (const item of wardrobe) map.set(item.id, item);
    return map;
  }, [wardrobe]);

  const activeSet = equippedSetId ? byId.get(equippedSetId) ?? null : null;
  const activeTop = equippedTopId ? byId.get(equippedTopId) ?? null : null;
  const activeBottom = equippedBottomId
    ? byId.get(equippedBottomId) ?? null
    : null;
  const activeOuterwear = equippedOuterwearId
    ? byId.get(equippedOuterwearId) ?? null
    : null;
  const activeShoes = equippedShoesId
    ? byId.get(equippedShoesId) ?? null
    : null;

  // Visual layers rendered onto the doll (set supplies both top & bottom unless overridden)
  const dollTopSpec = activeTop?.topVisual ?? activeSet?.topVisual ?? null;
  const dollTopKey = activeTop?.id ?? activeSet?.id;
  const dollBottomSpec =
    activeBottom?.bottomVisual ?? activeSet?.bottomVisual ?? null;
  const dollBottomKey = activeBottom?.id ?? activeSet?.id;
  const dollOuterwearSpec = activeOuterwear?.outerwearVisual ?? null;
  const dollShoesSpec = activeShoes?.shoeVisual ?? null;

  // Unique real store products currently worn on the doll (for cart & total price)
  const dressedStoreProducts = useMemo(() => {
    const seen = new Set<number>();
    const list: Product[] = [];
    for (const item of [activeOuterwear, activeSet, activeTop, activeBottom]) {
      if (item?.product && !seen.has(item.product.id)) {
        seen.add(item.product.id);
        list.push(item.product);
      }
    }
    return list;
  }, [activeOuterwear, activeSet, activeTop, activeBottom]);

  const lookTotalUzs = useMemo(
    () => dressedStoreProducts.reduce((sum, p) => sum + p.priceUzs, 0),
    [dressedStoreProducts]
  );

  const visibleItems = useMemo(
    () => wardrobe.filter((item) => item.category === activeTab),
    [wardrobe, activeTab]
  );

  const isItemWorn = (item: DollGarmentItem) => {
    if (item.category === "top") return equippedTopId === item.id;
    if (item.category === "bottom") return equippedBottomId === item.id;
    if (item.category === "outerwear") return equippedOuterwearId === item.id;
    if (item.category === "set") return equippedSetId === item.id;
    return equippedShoesId === item.id;
  };

  const handleToggleItem = (item: DollGarmentItem) => {
    setAiNote(null);
    if (item.category === "set") {
      if (equippedSetId === item.id) {
        setEquippedSetId(null);
      } else {
        setEquippedSetId(item.id);
        setEquippedTopId(null);
        setEquippedBottomId(null);
      }
      return;
    }

    if (item.category === "top") {
      setEquippedSetId(null);
      setEquippedTopId((prev) => (prev === item.id ? null : item.id));
      return;
    }

    if (item.category === "bottom") {
      setEquippedSetId(null);
      setEquippedBottomId((prev) => (prev === item.id ? null : item.id));
      return;
    }

    if (item.category === "outerwear") {
      setEquippedOuterwearId((prev) => (prev === item.id ? null : item.id));
      return;
    }

    setEquippedShoesId((prev) => (prev === item.id ? null : item.id));
  };

  const handleResetDoll = () => {
    setEquippedTopId(null);
    setEquippedBottomId(null);
    setEquippedOuterwearId(null);
    setEquippedSetId(null);
    setEquippedShoesId(null);
    setAiNote(null);
  };

  const handleAiDressDoll = async () => {
    setAiLoading(true);
    try {
      const res = await fetch("/api/stylist-look", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setEquippedSetId(null);
        setEquippedTopId(data.topId ?? null);
        setEquippedBottomId(data.bottomId ?? null);
        setEquippedOuterwearId(data.outerwearId ?? null);
        setEquippedShoesId(data.shoesId ?? null);
        if (data.note) setAiNote(data.note);
      }
    } finally {
      setAiLoading(false);
    }
  };

  const handleBuyLook = () => {
    if (dressedStoreProducts.length === 0) return;
    onAddLookToCart(
      dressedStoreProducts.map((product) => ({
        product,
        size: product.sizes.includes(selectedSize)
          ? selectedSize
          : product.sizes[0] ?? "M",
      }))
    );
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1400);
  };

  const slotRows: Array<{
    label: string;
    category: DollCategory;
    item: DollGarmentItem | null;
    onClear: () => void;
  }> = [
    {
      label: "Верхняя",
      category: "outerwear",
      item: activeOuterwear,
      onClear: () => setEquippedOuterwearId(null),
    },
    ...(activeSet
      ? [
          {
            label: "Комплект",
            category: "set" as DollCategory,
            item: activeSet,
            onClear: () => setEquippedSetId(null),
          },
        ]
      : [
          {
            label: "Верх",
            category: "top" as DollCategory,
            item: activeTop,
            onClear: () => setEquippedTopId(null),
          },
          {
            label: "Низ",
            category: "bottom" as DollCategory,
            item: activeBottom,
            onClear: () => setEquippedBottomId(null),
          },
        ]),
    {
      label: "Обувь",
      category: "shoes",
      item: activeShoes,
      onClear: () => setEquippedShoesId(null),
    },
  ];

  const hasAnyItem = Boolean(
    activeTop || activeBottom || activeOuterwear || activeSet || activeShoes
  );

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.985, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.985, y: 8 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      onClick={(e) => e.stopPropagation()}
      className="flex h-[92vh] w-full max-w-[1320px] flex-col overflow-hidden rounded-[20px] border border-black/12 bg-[#efefef] shadow-[0_24px_64px_rgba(0,0,0,0.24)]"
    >
      {/* Ultra-Minimal Top Bar */}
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

      {/* Clean 3-Column Minimalist Body */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-12 lg:overflow-hidden">
        {/* LEFT COLUMN: Categorized Wardrobe Picker (4 cols) */}
        <aside className="flex max-h-[460px] flex-col rounded-[16px] border border-black/8 bg-white p-4 lg:col-span-4 lg:max-h-none lg:min-h-0">
          {/* 5 Clean Category Tabs */}
          <div className="flex gap-1 overflow-x-auto border-b border-black/8 pb-3">
            {DOLL_CATEGORY_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  data-testid={`doll-tab-${tab.id}`}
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

          {/* Minimal 2-Column Garment Cards */}
          <div className="mt-3 grid min-h-0 flex-1 grid-cols-2 gap-2.5 overflow-y-auto pr-1">
            {visibleItems.map((item) => {
              const worn = isItemWorn(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleToggleItem(item)}
                  data-testid={`doll-item-${item.sku}`}
                  className={`group flex flex-col rounded-[12px] border p-2 text-left transition-all duration-150 ${
                    worn
                      ? "border-[#6b1d2a] bg-[#faf7f8]"
                      : "border-black/8 bg-[#fafafa] hover:border-black/25"
                  }`}
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[8px] bg-[#ececec]">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.shortName}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-[#f3f3f3] p-4">
                        <ShoeCardIllustration
                          cut={item.shoeVisual?.cut ?? "loafers"}
                          color={item.swatchColor}
                        />
                      </div>
                    )}

                    {worn && (
                      <span className="absolute bottom-1.5 left-1.5 rounded-full bg-[#6b1d2a] px-2 py-0.5 text-[10px] font-medium text-white">
                        Надето
                      </span>
                    )}
                  </div>

                  <div className="mt-2 flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/15"
                      style={{ backgroundColor: item.swatchColor }}
                    />
                    <p className="truncate text-[12px] font-medium text-[#0a0a0a]">
                      {item.shortName}
                    </p>
                  </div>

                  <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#6e6e6e]">
                    {item.priceUzs > 0 ? formatUzs(item.priceUzs) : "Стилизация"}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        {/* CENTER STAGE: Minimalist Photorealistic White Boutique Mannequin (5 cols) */}
        <section className="relative flex min-h-[540px] flex-col items-center justify-between overflow-hidden rounded-[16px] border border-black/8 bg-[radial-gradient(circle_at_50%_42%,#efeff1_0%,#e2e3e6_100%)] px-4 py-4 lg:col-span-5 lg:min-h-0">
          {/* Minimal Front / Back Mannequin Toggle */}
          <div className="inline-flex rounded-full border border-black/10 bg-white p-0.5 text-[11px] font-medium">
            <button
              type="button"
              onClick={() => setMannequinView("front")}
              data-testid="mannequin-view-front"
              className={`rounded-full px-3.5 py-1 transition-colors ${
                mannequinView === "front"
                  ? "bg-[#0a0a0a] text-white"
                  : "text-[#525252] hover:text-[#0a0a0a]"
              }`}
            >
              Спереди
            </button>
            <button
              type="button"
              onClick={() => setMannequinView("back")}
              data-testid="mannequin-view-back"
              className={`rounded-full px-3.5 py-1 transition-colors ${
                mannequinView === "back"
                  ? "bg-[#0a0a0a] text-white"
                  : "text-[#525252] hover:text-[#0a0a0a]"
              }`}
            >
              Сзади
            </button>
          </div>

          {/* Interactive Layered Boutique Mannequin */}
          <div className="flex min-h-0 w-full flex-1 items-center justify-center">
            <FashionDollCanvas
              view={mannequinView}
              top={dollTopSpec}
              topKey={dollTopKey}
              bottom={dollBottomSpec}
              bottomKey={dollBottomKey}
              outerwear={dollOuterwearSpec}
              outerwearKey={activeOuterwear?.id}
              shoes={dollShoesSpec}
              shoesKey={activeShoes?.id}
            />
          </div>

          {/* Optional 1-Line Calm AI Stylist Note */}
          {aiNote && (
            <p className="mb-2 max-w-[380px] text-center text-[11px] leading-[1.45] text-[#404040]">
              {aiNote}
            </p>
          )}

          {/* Only 2 Minimal Controls at the Bottom */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={aiLoading}
              onClick={() => void handleAiDressDoll()}
              data-testid="fitting-ai-stylist-btn"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#0a0a0a] px-4 text-[11px] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#6b1d2a] disabled:opacity-55"
            >
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>{aiLoading ? "Подбираю..." : "ИИ-образ"}</span>
            </button>

            {hasAnyItem && (
              <button
                type="button"
                onClick={handleResetDoll}
                data-testid="doll-reset-btn"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-black/12 bg-white/90 px-3.5 text-[11px] font-medium text-[#404040] transition-colors hover:border-black/30 hover:text-[#0a0a0a]"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Снять всё</span>
              </button>
            )}
          </div>
        </section>

        {/* RIGHT COLUMN: Clean Dressed Slots + Size + Buy Look (3 cols) */}
        <aside className="flex flex-col justify-between rounded-[16px] border border-black/8 bg-white p-5 lg:col-span-3">
          <div>
            <p className="font-display text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#0a0a0a]">
              На модели
            </p>

            {/* 4 Clean Outfit Slots */}
            <div className="mt-4 space-y-2.5">
              {slotRows.map((slot) => (
                <div
                  key={slot.label}
                  className={`flex items-center justify-between gap-2.5 rounded-[10px] border p-2.5 transition-colors ${
                    slot.item
                      ? "border-black/10 bg-[#fafafa]"
                      : "border-dashed border-black/12 bg-white"
                  }`}
                >
                  {slot.item ? (
                    <>
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="h-8 w-8 shrink-0 rounded-[6px] border border-black/12"
                          style={{ backgroundColor: slot.item.swatchColor }}
                        />
                        <div className="min-w-0">
                          <p className="text-[10px] uppercase tracking-[0.1em] text-[#6e6e6e]">
                            {slot.label}
                          </p>
                          <p className="truncate text-[12px] font-medium text-[#0a0a0a]">
                            {slot.item.shortName}
                          </p>
                          {slot.item.priceUzs > 0 && (
                            <p className="font-mono text-[11px] tabular-nums text-[#525252]">
                              {formatUzs(slot.item.priceUzs)}
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={slot.onClear}
                        aria-label={`Снять: ${slot.item.shortName}`}
                        className="p-1 text-[#737373] transition-colors hover:text-[#6b1d2a]"
                      >
                        <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveTab(slot.category)}
                      className="flex w-full items-center justify-between py-1 text-left text-[12px] text-[#737373] transition-colors hover:text-[#6b1d2a]"
                    >
                      <span>{slot.label}</span>
                      <span className="text-[11px]">Выбрать →</span>
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Simple Size Picker */}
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
          </div>

          {/* Bottom Total & Single Primary CTA */}
          <div className="mt-6 border-t border-black/8 pt-4">
            <div className="mb-3 flex items-baseline justify-between">
              <span className="text-[12px] text-[#6e6e6e]">Итого</span>
              <span
                data-testid="fitting-look-total"
                className="font-mono text-[16px] font-semibold tabular-nums text-[#0a0a0a]"
              >
                {formatUzs(lookTotalUzs)}
              </span>
            </div>

            <button
              type="button"
              disabled={dressedStoreProducts.length === 0}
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
                  <span>Купить образ</span>
                </>
              )}
            </button>
          </div>
        </aside>
      </div>
    </motion.div>
  );
}

function ShoeCardIllustration({
  cut,
  color,
}: {
  cut: "tall_boots" | "ankle_boots" | "loafers" | "sneakers";
  color: string;
}) {
  if (cut === "tall_boots") {
    return (
      <svg viewBox="0 0 120 140" className="h-28 w-24" aria-hidden="true">
        <path
          d="M36 16 L66 18 L64 96 L96 108 C102 111 102 118 94 120 L34 120 L34 102 Z"
          fill={color}
          stroke="#000000"
          strokeOpacity="0.15"
          strokeWidth="1.2"
        />
        <rect x="34" y="118" width="16" height="8" rx="1.5" fill="#0A0A0A" />
      </svg>
    );
  }
  if (cut === "ankle_boots") {
    return (
      <svg viewBox="0 0 120 140" className="h-28 w-24" aria-hidden="true">
        <path
          d="M36 52 L66 54 L66 96 L98 108 C103 111 102 118 94 120 L34 120 L34 100 Z"
          fill={color}
          stroke="#000000"
          strokeOpacity="0.15"
          strokeWidth="1.2"
        />
        <rect x="34" y="118" width="16" height="8" rx="1.5" fill="#1A0C0F" />
      </svg>
    );
  }
  if (cut === "sneakers") {
    return (
      <svg viewBox="0 0 120 140" className="h-28 w-24" aria-hidden="true">
        <path
          d="M22 86 L46 76 L62 84 L98 92 C104 94 105 104 98 106 L22 106 Z"
          fill={color}
          stroke="#BDB9B0"
          strokeWidth="1.4"
        />
        <rect x="20" y="104" width="84" height="9" rx="4" fill="#DDD9D0" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 140" className="h-28 w-24" aria-hidden="true">
      <path
        d="M24 88 Q42 96 58 84 L96 96 C103 99 103 108 94 110 L24 110 Z"
        fill={color}
        stroke="#000000"
        strokeOpacity="0.15"
        strokeWidth="1.2"
      />
      <rect x="24" y="108" width="18" height="5" rx="1" fill="#181210" />
    </svg>
  );
}
