"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Heart,
  Layers,
  Maximize2,
  Plus,
  RotateCcw,
  Ruler,
  Search,
  Shirt,
  ShoppingBag,
  Sparkles,
  Upload,
  User,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  calculateRecommendedSize,
  getStylingRecipe,
  pickAutoPairings,
  STYLE_MODES,
  type FitPreference,
  type StyleModeId,
} from "@/lib/fitting-room";
import { formatUzs } from "@/lib/format";
import { PRODUCT_CATEGORIES } from "@/lib/seed-data";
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

interface AiStyleOverride {
  productId: number;
  styleMode: StyleModeId;
  headline: string;
  howToWear: string[];
  silhouetteNote: string;
  source: "gemini" | "curated";
  liveTryOnConfigured: boolean;
}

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
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-2 backdrop-blur-[4px] sm:p-4 lg:p-5"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`Виртуальная примерочная ${brandName}`}
          data-testid="fitting-room-modal"
        >
          <FittingRoomInner
            key={initialProduct?.id ?? "default-fitting"}
            initialProduct={initialProduct}
            brandName={brandName}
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
  brandName: string;
  brandShortName: string;
  products: Product[];
  onClose: () => void;
  onAddLookToCart: (items: Array<{ product: Product; size: string }>) => void;
  onSelectProductDetail: (product: Product) => void;
}

function FittingRoomInner({
  initialProduct,
  brandName,
  brandShortName,
  products,
  onClose,
  onAddLookToCart,
  onSelectProductDetail,
}: FittingRoomInnerProps) {
  const defaultMain =
    initialProduct ??
    products.find((p) => p.sku === "HN-05") ??
    products[0];

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("Все");
  const [mainProductId, setMainProductId] = useState<number>(defaultMain.id);
  const [previewProductId, setPreviewProductId] = useState<number>(
    defaultMain.id
  );
  const [styleMode, setStyleMode] = useState<StyleModeId>("casual");
  const [customPairingIds, setCustomPairingIds] = useState<number[] | null>(
    null
  );
  const [wishlist, setWishlist] = useState<number[]>([]);

  // Stage view: studio (360° podium), board (side-by-side look), tryon (hybrid AI / photo)
  const [stageMode, setStageMode] = useState<"studio" | "board" | "tryon">(
    "studio"
  );
  const [zoom, setZoom] = useState<number>(1);
  const [rotationDeg, setRotationDeg] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [userPhotoUrl, setUserPhotoUrl] = useState<string | null>(null);
  const [showFitPanel, setShowFitPanel] = useState<boolean>(false);
  const [showHowToWear, setShowHowToWear] = useState<boolean>(true);

  // Customer height & fit preference for STYLE & FIT
  const [heightCm, setHeightCm] = useState<number>(168);
  const [fitPreference, setFitPreference] = useState<FitPreference>("regular");
  const [manualSize, setManualSize] = useState<string | null>(null);

  // Live Gemini Stylist state
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiOverride, setAiOverride] = useState<AiStyleOverride | null>(null);
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragStartX = useRef<number | null>(null);

  const mainProduct = useMemo(
    () => products.find((p) => p.id === mainProductId) ?? products[0],
    [products, mainProductId]
  );

  const autoPairings = useMemo(
    () => pickAutoPairings(mainProduct, products, styleMode),
    [mainProduct, products, styleMode]
  );

  const pairingProducts = useMemo(() => {
    if (customPairingIds === null) return autoPairings;
    return customPairingIds
      .map((id) => products.find((p) => p.id === id))
      .filter(
        (p): p is Product => p !== undefined && p.id !== mainProduct.id
      );
  }, [customPairingIds, autoPairings, products, mainProduct.id]);

  const lookItems = useMemo(
    () => [mainProduct, ...pairingProducts],
    [mainProduct, pairingProducts]
  );

  const previewProduct = useMemo(
    () => lookItems.find((p) => p.id === previewProductId) ?? mainProduct,
    [lookItems, previewProductId, mainProduct]
  );

  const lookTotalUzs = useMemo(
    () => lookItems.reduce((sum, item) => sum + item.priceUzs, 0),
    [lookItems]
  );

  const recommendedSize = useMemo(
    () =>
      calculateRecommendedSize(heightCm, fitPreference, mainProduct.sizes),
    [heightCm, fitPreference, mainProduct.sizes]
  );

  const activeSize =
    manualSize && mainProduct.sizes.includes(manualSize)
      ? manualSize
      : recommendedSize;

  const currentStyleMeta = useMemo(
    () => STYLE_MODES.find((m) => m.id === styleMode) ?? STYLE_MODES[0],
    [styleMode]
  );

  const activeRecipe = useMemo(() => {
    if (
      aiOverride &&
      aiOverride.productId === mainProduct.id &&
      aiOverride.styleMode === styleMode
    ) {
      return {
        headline: aiOverride.headline,
        howToWear: aiOverride.howToWear,
        silhouetteNote: aiOverride.silhouetteNote,
        isAi: aiOverride.source === "gemini",
      };
    }
    const base = getStylingRecipe(mainProduct, styleMode, fitPreference);
    return { ...base, isAi: false };
  }, [aiOverride, mainProduct, styleMode, fitPreference]);

  const categories = useMemo(() => {
    const existing = new Set<string>(PRODUCT_CATEGORIES);
    for (const p of products) {
      if (p.category) existing.add(p.category);
    }
    return Array.from(existing);
  }, [products]);

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const catOk = activeCategory === "Все" || p.category === activeCategory;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [products, activeCategory, search]);

  const recommendations = useMemo(() => {
    const usedIds = new Set(lookItems.map((i) => i.id));
    const preferredCats =
      mainProduct.category === "Верхняя одежда"
        ? ["Костюмы и комплекты", "Трикотаж", "Брюки", "Блузы и лонгсливы"]
        : ["Верхняя одежда", "Брюки", "Трикотаж", "Блузы и лонгсливы"];

    const prioritized = products.filter(
      (p) => !usedIds.has(p.id) && p.inStock && preferredCats.includes(p.category)
    );
    const rest = products.filter(
      (p) => !usedIds.has(p.id) && p.inStock && !preferredCats.includes(p.category)
    );
    return [...prioritized, ...rest].slice(0, 3);
  }, [products, lookItems, mainProduct.category]);

  const handleSelectMainProduct = (product: Product) => {
    setMainProductId(product.id);
    setPreviewProductId(product.id);
    setCustomPairingIds(null);
    setManualSize(null);
    setZoom(1);
    setRotationDeg(0);
    if (stageMode === "tryon" && !userPhotoUrl) {
      setStageMode("studio");
    }
  };

  const handleTogglePairing = (product: Product) => {
    if (product.id === mainProduct.id) return;
    const currentIds = pairingProducts.map((p) => p.id);
    if (currentIds.includes(product.id)) {
      setCustomPairingIds(currentIds.filter((id) => id !== product.id));
      if (previewProductId === product.id) setPreviewProductId(mainProduct.id);
    } else {
      // Keep up to 2 pairing items for a clean, focused look
      const next = [...currentIds.slice(-1), product.id];
      setCustomPairingIds(next);
    }
  };

  const handleSwitchStyleMode = (nextMode: StyleModeId) => {
    setStyleMode(nextMode);
    setCustomPairingIds(null);
    setPreviewProductId(mainProduct.id);
  };

  const handleAiStylist = async (pickRandomMain = false) => {
    setAiLoading(true);
    try {
      const res = await fetch("/api/stylist-look", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: pickRandomMain ? undefined : mainProduct.id,
          styleMode,
          heightCm,
          fitPreference,
        }),
      });
      const data = await res.json();
      if (res.ok && data.mainProductId) {
        setMainProductId(data.mainProductId);
        setPreviewProductId(data.mainProductId);
        if (Array.isArray(data.pairingProductIds)) {
          setCustomPairingIds(data.pairingProductIds);
        }
        if (data.recommendedSize) {
          setManualSize(data.recommendedSize);
        }
        setAiOverride({
          productId: data.mainProductId,
          styleMode,
          headline: data.headline ?? currentStyleMeta.label,
          howToWear: Array.isArray(data.howToWear) ? data.howToWear : [],
          silhouetteNote: data.silhouetteNote ?? "",
          source: data.source === "gemini" ? "gemini" : "curated",
          liveTryOnConfigured: Boolean(data.liveTryOnConfigured),
        });
        setShowHowToWear(true);
      }
    } finally {
      setAiLoading(false);
    }
  };

  const handleUploadPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setUserPhotoUrl(reader.result);
        setStageMode("tryon");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleShopLook = () => {
    if (lookItems.length === 0) return;
    onAddLookToCart(
      lookItems.map((item) => ({
        product: item,
        size: item.sizes.includes(activeSize)
          ? activeSize
          : calculateRecommendedSize(heightCm, fitPreference, item.sizes),
      }))
    );
    setAddedFeedback(true);
    setTimeout(() => {
      setAddedFeedback(false);
    }, 1500);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartX.current = e.clientX;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (dragStartX.current === null) return;
    const delta = e.clientX - dragStartX.current;
    dragStartX.current = e.clientX;
    setRotationDeg((prev) => Math.max(-18, Math.min(18, prev + delta * 0.18)));
  };

  const handlePointerUp = () => {
    dragStartX.current = null;
    setIsDragging(false);
  };

  const sizeMatchesRecommended = activeSize === recommendedSize;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.985, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.985, y: 10 }}
      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
      onClick={(e) => e.stopPropagation()}
      className="flex h-[94vh] w-full max-w-[1440px] flex-col overflow-hidden rounded-[20px] border border-black/15 bg-[#eaeaea] shadow-[0_24px_64px_rgba(0,0,0,0.28)]"
    >
      {/* Slim Architectural Top Studio Bar */}
      <div className="flex shrink-0 items-center justify-between border-b border-black/10 bg-white px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Вернуться в магазин"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-[#f5f5f5] text-[#0a0a0a] transition-colors duration-150 hover:border-[#6b1d2a] hover:text-[#6b1d2a]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          </button>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-5 items-center bg-[#6b1d2a] px-1.5 font-mono text-[10px] font-medium tracking-[0.08em] text-white">
              {brandShortName}
            </span>
            <h2 className="font-display text-[13px] font-extrabold uppercase tracking-[0.14em] text-[#0a0a0a] sm:text-[15px]">
              Примерочная и образы
            </h2>
          </div>
          <span className="hidden text-[12px] text-[#6e6e6e] md:inline">
            — одна вещь в 4 разных образах
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          data-testid="fitting-room-close"
          aria-label="Закрыть примерочную"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#404040] transition-colors duration-150 hover:bg-[#f2f2f2] hover:text-[#0a0a0a]"
        >
          <X className="h-4 w-4" strokeWidth={1.5} />
        </button>
      </div>

      {/* 3-Column Studio Body */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-3 sm:p-4 lg:grid-cols-12 lg:overflow-hidden">
        {/* LEFT COLUMN: Catalog & Search (4 cols) */}
        <aside className="flex max-h-[540px] flex-col rounded-[16px] border border-black/10 bg-white p-4 shadow-[0_6px_20px_rgba(0,0,0,0.04)] lg:col-span-4 lg:max-h-none lg:min-h-0">
          <div className="flex items-center justify-between">
            <span className="font-display text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#0a0a0a]">
              {brandName}
            </span>
            <span className="font-mono text-[11px] tabular-nums text-[#6b1d2a]">
              {filteredCatalog.length} моделей
            </span>
          </div>

          <div className="relative mt-3">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6e6e6e]"
              strokeWidth={1.5}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск модели, ткани или HN-05..."
              aria-label="Поиск вещей в примерочной"
              className="h-9 w-full rounded-[8px] border border-black/10 bg-[#f5f5f5] pl-9 pr-3 text-[13px] text-[#0a0a0a] placeholder:text-[#6e6e6e] focus:border-[#6b1d2a] focus:bg-white"
            />
          </div>

          <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-2">
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`shrink-0 rounded-[6px] px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 ${
                    active
                      ? "bg-[#6b1d2a] text-white"
                      : "bg-[#f4f4f4] text-[#404040] hover:bg-[#e8e8e8] hover:text-[#0a0a0a]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="mt-2 grid min-h-0 flex-1 grid-cols-2 gap-2.5 overflow-y-auto pr-1">
            {filteredCatalog.map((item) => {
              const isMain = item.id === mainProduct.id;
              const isPaired = pairingProducts.some((p) => p.id === item.id);
              const liked = wishlist.includes(item.id);
              return (
                <div
                  key={item.id}
                  className={`group flex flex-col rounded-[10px] border p-2 transition-colors duration-150 ${
                    isMain
                      ? "border-[#6b1d2a] bg-[#faf7f8]"
                      : isPaired
                        ? "border-[#0a0a0a] bg-[#f6f6f6]"
                        : "border-black/8 bg-[#f9f9f9] hover:border-black/25"
                  }`}
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-[6px] bg-[#eaeaea]">
                    <button
                      type="button"
                      onClick={() => handleSelectMainProduct(item)}
                      data-testid={`fitting-pick-${item.sku}`}
                      className="block h-full w-full text-left"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setWishlist((prev) =>
                          prev.includes(item.id)
                            ? prev.filter((id) => id !== item.id)
                            : [...prev, item.id]
                        )
                      }
                      aria-label={`В избранное: ${item.name}`}
                      className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/85 text-[#0a0a0a]/75 hover:text-[#6b1d2a]"
                    >
                      <Heart
                        className="h-3.5 w-3.5"
                        strokeWidth={1.5}
                        fill={liked ? "#6b1d2a" : "none"}
                      />
                    </button>

                    {isMain ? (
                      <span className="absolute bottom-1.5 left-1.5 rounded-[4px] bg-[#6b1d2a] px-1.5 py-0.5 font-mono text-[10px] font-medium text-white">
                        Основа
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleTogglePairing(item)}
                        className={`absolute bottom-1.5 left-1.5 inline-flex items-center gap-0.5 rounded-[4px] px-1.5 py-0.5 font-mono text-[10px] font-medium transition-colors ${
                          isPaired
                            ? "bg-[#0a0a0a] text-white"
                            : "bg-white/90 text-[#0a0a0a] opacity-90 hover:bg-[#0a0a0a] hover:text-white"
                        }`}
                      >
                        {isPaired ? (
                          <>
                            <Check className="h-2.5 w-2.5" strokeWidth={2} />
                            <span>В образе</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-2.5 w-2.5" strokeWidth={2} />
                            <span>К образу</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectMainProduct(item)}
                    className="mt-2 text-left"
                  >
                    <p className="font-mono text-[10px] text-[#6b1d2a]">
                      {item.sku}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[12px] font-medium leading-[1.3] text-[#0a0a0a]">
                      {item.name}
                    </p>
                    <p className="mt-1 font-mono text-[11px] font-medium tabular-nums text-[#404040]">
                      {formatUzs(item.priceUzs)}
                    </p>
                  </button>
                </div>
              );
            })}
          </div>
        </aside>

        {/* CENTER COLUMN: Interactive Podium, 4-Way Style Switcher & Hybrid Try-On (5 cols) */}
        <section className="relative flex min-h-[600px] flex-col justify-between overflow-hidden rounded-[16px] border border-black/10 bg-[#e4e4e4] p-3.5 sm:p-4 lg:col-span-5 lg:min-h-0">
          {/* Top Bar: Active Garment Pill + Mode Switch (Образ / Сравнить / AI) */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white/90 px-3 py-1.5 text-[11px] font-medium text-[#0a0a0a] backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#6b1d2a]" />
              <span className="font-mono">{previewProduct.sku}</span>
              <span className="text-[#6e6e6e]">·</span>
              <span className="max-w-[140px] truncate">{currentStyleMeta.label}</span>
            </div>

            <div className="inline-flex rounded-full border border-black/10 bg-white/95 p-0.5 text-[11px] font-semibold backdrop-blur-sm">
              <button
                type="button"
                onClick={() => setStageMode("studio")}
                className={`rounded-full px-3 py-1 transition-colors duration-150 ${
                  stageMode === "studio"
                    ? "bg-[#0a0a0a] text-white"
                    : "text-[#404040] hover:text-[#0a0a0a]"
                }`}
              >
                Подиум
              </button>
              <button
                type="button"
                onClick={() => setStageMode("board")}
                data-testid="fitting-mode-board"
                className={`rounded-full px-3 py-1 transition-colors duration-150 ${
                  stageMode === "board"
                    ? "bg-[#0a0a0a] text-white"
                    : "text-[#404040] hover:text-[#0a0a0a]"
                }`}
              >
                Весь образ
              </button>
              <button
                type="button"
                onClick={() => setStageMode("tryon")}
                data-testid="fitting-mode-tryon"
                className={`rounded-full px-3 py-1 transition-colors duration-150 ${
                  stageMode === "tryon"
                    ? "bg-[#6b1d2a] text-white"
                    : "text-[#404040] hover:text-[#0a0a0a]"
                }`}
              >
                AI / Фото
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUploadPhoto}
              className="hidden"
            />
          </div>

          {/* 4-Way Style Switcher: HOW TO WEAR THE SAME GARMENT DIFFERENTLY */}
          <div className="relative z-20 mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
            {STYLE_MODES.map((mode) => {
              const active = styleMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => handleSwitchStyleMode(mode.id)}
                  data-testid={`fitting-style-${mode.id}`}
                  className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition-all duration-150 ${
                    active
                      ? "border-[#6b1d2a] bg-[#6b1d2a] text-white shadow-[0_2px_10px_rgba(107,29,42,0.22)]"
                      : "border-black/10 bg-white/90 text-[#262626] hover:border-[#6b1d2a]/50 hover:text-[#6b1d2a]"
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>

          {/* Floating Left Vertical Tool Rail (Reference Design) */}
          <div className="absolute left-3.5 top-28 z-20 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setShowFitPanel((prev) => !prev)}
              title="Параметры фигуры (рост и посадка)"
              aria-label="Параметры фигуры"
              data-testid="fitting-params-btn"
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors duration-150 ${
                showFitPanel
                  ? "border-[#6b1d2a] bg-[#6b1d2a] text-white"
                  : "border-black/10 bg-white/92 text-[#0a0a0a] hover:border-[#6b1d2a] hover:text-[#6b1d2a]"
              }`}
            >
              <User className="h-4 w-4" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={() => setActiveCategory("Верхняя одежда")}
              title="Показать верхнюю одежду"
              aria-label="Фильтр: Верхняя одежда"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white/92 text-[#0a0a0a] transition-colors duration-150 hover:border-[#6b1d2a] hover:text-[#6b1d2a]"
            >
              <Shirt className="h-4 w-4" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={() =>
                setStageMode((m) => (m === "board" ? "studio" : "board"))
              }
              title="Переключить вид: Подиум / Весь образ"
              aria-label="Слои образа"
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors duration-150 ${
                stageMode === "board"
                  ? "border-[#0a0a0a] bg-[#0a0a0a] text-white"
                  : "border-black/10 bg-white/92 text-[#0a0a0a] hover:border-[#6b1d2a] hover:text-[#6b1d2a]"
              }`}
            >
              <Layers className="h-4 w-4" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={() => setZoom((z) => (z > 1.1 ? 1 : 1.38))}
              title={zoom > 1.1 ? "Обычный масштаб" : "Приблизить фактуру"}
              aria-label="Масштаб"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white/92 text-[#0a0a0a] transition-colors duration-150 hover:border-[#6b1d2a] hover:text-[#6b1d2a]"
            >
              {zoom > 1.1 ? (
                <ZoomOut className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <ZoomIn className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Загрузить своё фото"
              aria-label="Загрузить своё фото"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-white/92 text-[#0a0a0a] transition-colors duration-150 hover:border-[#6b1d2a] hover:text-[#6b1d2a]"
            >
              <Upload className="h-4 w-4" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              disabled={aiLoading}
              onClick={() => void handleAiStylist(false)}
              data-testid="fitting-ai-stylist-btn"
              title="ИИ-стилист Gemini: как носить эту вещь"
              aria-label="ИИ-стилист Gemini"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#6b1d2a] bg-[#6b1d2a] text-white transition-colors duration-150 hover:bg-[#4a121c] disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>

          {/* Floating Right Vertical Mini-Stack of Equipped Look Items */}
          <div className="absolute right-3.5 top-28 z-20 flex flex-col gap-1.5 rounded-[12px] border border-black/10 bg-white/92 p-1.5 backdrop-blur-sm">
            {lookItems.map((item, idx) => (
              <div key={item.id} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setPreviewProductId(item.id);
                    setStageMode("studio");
                  }}
                  title={`${idx === 0 ? "Основа: " : "В образе: "}${item.name}`}
                  className={`block h-12 w-10 overflow-hidden rounded-[6px] border transition-all ${
                    previewProduct.id === item.id
                      ? "border-[#6b1d2a] ring-1 ring-[#6b1d2a]"
                      : "border-black/10 opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-full w-full object-cover object-top"
                  />
                </button>
                {idx > 0 && (
                  <button
                    type="button"
                    onClick={() => handleTogglePairing(item)}
                    aria-label={`Убрать ${item.name} из образа`}
                    className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#0a0a0a] text-white hover:bg-[#6b1d2a]"
                  >
                    <X className="h-2.5 w-2.5" strokeWidth={2} />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                onClose();
                onSelectProductDetail(previewProduct);
              }}
              title="Открыть полную карточку"
              aria-label="Детали модели"
              className="flex h-8 w-10 items-center justify-center rounded-[6px] bg-[#f4f4f4] text-[#0a0a0a] hover:bg-[#e5e5e5]"
            >
              <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>

          {/* Popover: Customer Body & Fit Parameters */}
          <AnimatePresence>
            {showFitPanel && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-14 top-28 z-30 w-64 rounded-[12px] border border-black/15 bg-white p-4 shadow-[0_14px_32px_rgba(0,0,0,0.14)]"
              >
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0a0a0a]">
                    Ваши параметры
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowFitPanel(false)}
                    className="text-[#6e6e6e] hover:text-[#0a0a0a]"
                    aria-label="Скрыть параметры"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                </div>

                <div className="mt-3">
                  <div className="flex justify-between text-[12px]">
                    <span className="text-[#6e6e6e]">Ваш рост</span>
                    <span className="font-mono font-semibold tabular-nums text-[#0a0a0a]">
                      {heightCm} см
                    </span>
                  </div>
                  <input
                    type="range"
                    min={150}
                    max={188}
                    value={heightCm}
                    onChange={(e) => {
                      setHeightCm(Number(e.target.value));
                      setManualSize(null);
                    }}
                    aria-label="Рост в сантиметрах"
                    className="mt-1.5 w-full accent-[#6b1d2a]"
                  />
                </div>

                <div className="mt-3">
                  <p className="text-[12px] text-[#6e6e6e]">Предпочитаемая посадка</p>
                  <div className="mt-1.5 grid grid-cols-3 gap-1">
                    {(
                      [
                        ["fitted", "По фигуре"],
                        ["regular", "Классика"],
                        ["oversized", "Оверсайз"],
                      ] as const
                    ).map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => {
                          setFitPreference(val);
                          setManualSize(null);
                        }}
                        className={`rounded-[6px] py-1.5 text-[10px] font-semibold transition-colors ${
                          fitPreference === val
                            ? "bg-[#6b1d2a] text-white"
                            : "bg-[#f3f3f3] text-[#404040] hover:bg-[#e7e7e7]"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-3 rounded-[8px] bg-[#faf7f8] px-3 py-2 text-[11px] text-[#0a0a0a]">
                  Рекомендуемый размер:{" "}
                  <strong className="font-mono text-[#6b1d2a]">
                    {recommendedSize}
                  </strong>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Visual Viewport (Podium / Split Look Board / Hybrid AI Try-On) */}
          <div
            onPointerDown={stageMode === "studio" ? handlePointerDown : undefined}
            onPointerMove={stageMode === "studio" ? handlePointerMove : undefined}
            onPointerUp={stageMode === "studio" ? handlePointerUp : undefined}
            onPointerLeave={stageMode === "studio" ? handlePointerUp : undefined}
            className={`relative my-2 flex min-h-0 flex-1 items-center justify-center ${
              stageMode === "studio" ? "cursor-grab active:cursor-grabbing" : ""
            }`}
            style={{ perspective: "1000px" }}
          >
            <AnimatePresence mode="wait">
              {stageMode === "tryon" ? (
                <motion.div
                  key="stage-tryon"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="mx-12 flex w-full max-w-[460px] flex-col gap-3 rounded-[14px] border border-black/10 bg-white/95 p-4 shadow-[0_14px_34px_rgba(0,0,0,0.08)]"
                >
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="relative aspect-[3/4] overflow-hidden rounded-[10px] border border-dashed border-black/20 bg-[#f5f5f5]">
                      {userPhotoUrl ? (
                        <>
                          <img
                            src={userPhotoUrl}
                            alt="Ваше фото"
                            className="h-full w-full object-cover object-top"
                          />
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="absolute bottom-2 left-2 rounded-[4px] bg-black/75 px-2 py-0.5 text-[10px] font-medium text-white hover:bg-[#6b1d2a]"
                          >
                            Заменить фото
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="flex h-full w-full flex-col items-center justify-center gap-2 p-3 text-center text-[#404040] hover:text-[#6b1d2a]"
                        >
                          <Upload className="h-6 w-6" strokeWidth={1.4} />
                          <span className="text-[11px] font-semibold">
                            Загрузить своё фото
                          </span>
                          <span className="text-[10px] text-[#6e6e6e]">
                            Для визуального сравнения с вещью
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="relative aspect-[3/4] overflow-hidden rounded-[10px] border border-[#6b1d2a]/30 bg-[#eaeaea]">
                      <img
                        src={previewProduct.imageUrl}
                        alt={previewProduct.name}
                        className="h-full w-full object-cover object-top"
                      />
                      <span className="absolute bottom-2 left-2 rounded-[4px] bg-[#6b1d2a] px-2 py-0.5 font-mono text-[10px] font-medium text-white">
                        {previewProduct.sku} · {activeSize}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-[10px] border border-[#6b1d2a]/15 bg-[#faf7f8] p-3 text-[11px] leading-[1.45] text-[#262626]">
                    <p className="font-semibold text-[#6b1d2a]">
                      Гибридный режим AI-примерки
                    </p>
                    <p className="mt-1 text-[#404040]">
                      Сейчас активно мгновенное сравнение с вашим фото и подбор сочетаний от ИИ-стилиста Gemini 3.1 Flash Lite. Живая перерисовка одежды на фото клиента подключается автоматически при добавлении платного ключа <span className="font-mono">TRYON_API_KEY</span>.
                    </p>
                  </div>
                </motion.div>
              ) : stageMode === "board" ? (
                <motion.div
                  key={`stage-board-${mainProduct.id}-${styleMode}-${pairingProducts.map((p) => p.id).join("-")}`}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className={`mx-14 grid w-full items-center gap-2.5 ${
                    lookItems.length >= 3
                      ? "max-w-[520px] grid-cols-3"
                      : "max-w-[420px] grid-cols-2"
                  }`}
                >
                  {lookItems.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setPreviewProductId(item.id);
                        setStageMode("studio");
                      }}
                      className={`group relative aspect-[3/4] max-h-[340px] w-full overflow-hidden rounded-[12px] border bg-white text-left shadow-[0_12px_28px_rgba(0,0,0,0.08)] ${
                        idx === 0 ? "border-[#6b1d2a]/50 ring-1 ring-[#6b1d2a]/20" : "border-black/10"
                      }`}
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-2 text-white">
                        <span className="block font-mono text-[9px] uppercase tracking-[0.1em] text-white/80">
                          {idx === 0 ? "Основа" : `Слой ${idx}`} · {item.sku}
                        </span>
                        <p className="truncate text-[11px] font-semibold">
                          {item.name}
                        </p>
                      </div>
                    </button>
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  key={`stage-studio-${previewProduct.id}`}
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.98 }}
                  transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-10 flex flex-col items-center"
                >
                  <div
                    className="relative h-[340px] w-[248px] overflow-hidden rounded-[14px] border border-black/10 bg-[#dcdcdc] shadow-[0_18px_38px_rgba(0,0,0,0.14)] sm:h-[395px] sm:w-[290px]"
                    style={{
                      transform: `rotateY(${rotationDeg}deg) scale(${zoom})`,
                      transition: isDragging
                        ? "none"
                        : "transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  >
                    <img
                      src={previewProduct.imageUrl}
                      alt={previewProduct.name}
                      data-testid="fitting-stage-image"
                      draggable={false}
                      className="h-full w-full object-cover object-top select-none"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Sculptural Circular 360° Studio Pedestal */}
            {stageMode === "studio" && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1 h-9 w-[265px] rounded-[100%] border border-black/10 bg-gradient-to-b from-white to-[#d6d6d6] shadow-[0_10px_24px_rgba(0,0,0,0.09)] sm:w-[310px]"
              />
            )}
          </div>

          {/* Bottom: 360° Turntable Slider + "Как носить эту вещь" Card */}
          <div className="relative z-20 flex flex-col items-center gap-2">
            {stageMode === "studio" && (
              <div className="flex items-center gap-3 rounded-full border border-black/10 bg-white/90 px-3.5 py-1 backdrop-blur-sm">
                <RotateCcw
                  className="h-3.5 w-3.5 text-[#6b1d2a]"
                  strokeWidth={1.5}
                />
                <input
                  type="range"
                  min={-18}
                  max={18}
                  value={Math.round(rotationDeg)}
                  onChange={(e) => setRotationDeg(Number(e.target.value))}
                  aria-label="Поворот обзора 360 градусов"
                  className="h-1 w-24 accent-[#6b1d2a]"
                />
                <span className="font-mono text-[11px] tabular-nums text-[#404040]">
                  360°
                </span>
                {(rotationDeg !== 0 || zoom !== 1) && (
                  <button
                    type="button"
                    onClick={() => {
                      setRotationDeg(0);
                      setZoom(1);
                    }}
                    className="text-[11px] font-medium text-[#6b1d2a] hover:underline"
                  >
                    Сброс
                  </button>
                )}
              </div>
            )}

            {/* Styling Guide Card: How to Wear This Exact Item in This Style */}
            <div className="w-full rounded-[12px] border border-black/10 bg-white/95 px-3.5 py-2.5 backdrop-blur-sm">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowHowToWear((v) => !v)}
                  className="flex items-center gap-2 text-left"
                >
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6b1d2a]">
                    Как носить · {currentStyleMeta.shortLabel}
                  </span>
                  <span className="text-[12px] font-semibold text-[#0a0a0a]">
                    {activeRecipe.headline}
                  </span>
                  {activeRecipe.isAi && (
                    <span className="rounded bg-[#6b1d2a]/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#6b1d2a]">
                      Gemini
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={() => void handleAiStylist(false)}
                  className="shrink-0 inline-flex items-center gap-1 rounded-[6px] bg-[#faf7f8] px-2 py-1 text-[10px] font-semibold text-[#6b1d2a] transition-colors hover:bg-[#6b1d2a] hover:text-white disabled:opacity-50"
                >
                  <Sparkles className="h-3 w-3" strokeWidth={1.6} />
                  <span>{aiLoading ? "Думаю..." : "ИИ-совет"}</span>
                </button>
              </div>

              {showHowToWear && (
                <ul className="mt-2 space-y-1 border-t border-black/8 pt-2 text-[11px] leading-[1.45] text-[#404040]">
                  {activeRecipe.howToWear.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-[5px] h-1 w-1 shrink-0 rounded-full bg-[#6b1d2a]" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: YOUR LOOK + STYLE & FIT + RECOMMENDED FOR YOU (3 cols) */}
        <aside className="flex min-h-0 flex-col gap-3 lg:col-span-3 lg:overflow-y-auto">
          {/* Card 1: YOUR LOOK + STYLE & FIT + SHOP THE LOOK */}
          <div className="flex flex-1 flex-col justify-between rounded-[16px] border border-black/10 bg-white p-4 shadow-[0_6px_20px_rgba(0,0,0,0.04)]">
            <div>
              <div className="flex items-center justify-between">
                <p className="font-display text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#0a0a0a]">
                  Ваш образ
                </p>
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={() => void handleAiStylist(true)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6b1d2a] hover:opacity-75 disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>{aiLoading ? "Подбираю..." : "Новый образ ИИ"}</span>
                </button>
              </div>

              {/* Equipped Look Items */}
              <div className="mt-3 space-y-2">
                {lookItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`flex items-center gap-2.5 rounded-[10px] border p-2 transition-colors ${
                      previewProduct.id === item.id
                        ? "border-[#6b1d2a]/40 bg-[#faf7f8]"
                        : "border-black/8 bg-[#f9f9f9]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewProductId(item.id);
                        setStageMode("studio");
                      }}
                      className="h-12 w-10 shrink-0 overflow-hidden rounded-[6px] bg-[#eaeaea]"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-full w-full object-cover object-top"
                      />
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-[10px] text-[#6b1d2a]">
                        {idx === 0 ? "Основа" : "Сочетание"} · {item.sku}
                      </p>
                      <p className="truncate text-[12px] font-medium text-[#0a0a0a]">
                        {item.name}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] font-medium tabular-nums text-[#404040]">
                        {formatUzs(item.priceUzs)}
                      </p>
                    </div>
                    {idx > 0 ? (
                      <button
                        type="button"
                        onClick={() => handleTogglePairing(item)}
                        aria-label={`Убрать ${item.name}`}
                        className="p-1 text-[#6e6e6e] hover:text-[#6b1d2a]"
                      >
                        <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectProductDetail(item);
                        }}
                        aria-label={`Подробнее: ${item.name}`}
                        className="p-1 text-[#6e6e6e] hover:text-[#0a0a0a]"
                      >
                        <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Size Picker + Fit Trigger */}
              <div className="mt-3.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold uppercase tracking-[0.12em] text-[#0a0a0a]">
                    Размер
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowFitPanel((prev) => !prev)}
                    className="inline-flex items-center gap-1 font-medium text-[#6b1d2a] hover:underline"
                  >
                    <Ruler className="h-3 w-3" strokeWidth={1.5} />
                    <span>Рост {heightCm} см</span>
                  </button>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {mainProduct.sizes.map((size) => {
                    const active = activeSize === size;
                    const isRec = recommendedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setManualSize(size)}
                        className={`relative h-8 min-w-[36px] rounded-[6px] px-2 font-mono text-[11px] font-medium transition-colors duration-150 ${
                          active
                            ? "bg-[#6b1d2a] text-white"
                            : "border border-black/15 bg-white text-[#0a0a0a] hover:bg-[#f4f4f4]"
                        }`}
                      >
                        {size}
                        {isRec && !active && (
                          <span
                            title="Рекомендуемый размер"
                            className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-[#6b1d2a]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* STYLE & FIT (Matching Reference 3-Line Diagnostic) */}
              <div className="mt-4 border-t border-black/10 pt-3.5">
                <p className="font-display text-[11px] font-bold uppercase tracking-[0.14em] text-[#0a0a0a]">
                  Посадка и стиль
                </p>
                <ul className="mt-2 space-y-2 text-[11px] leading-[1.4] text-[#404040]">
                  <li className="flex items-start gap-2">
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        sizeMatchesRecommended
                          ? "border-[#6b1d2a] bg-[#6b1d2a] text-white"
                          : "border-black/25 text-[#404040]"
                      }`}
                    >
                      <Check className="h-2.5 w-2.5" strokeWidth={2.4} />
                    </span>
                    <span>
                      <strong className="font-semibold text-[#0a0a0a]">
                        Подходит по размеру:
                      </strong>{" "}
                      для {heightCm} см оптимум{" "}
                      <span className="font-mono font-semibold text-[#6b1d2a]">
                        {recommendedSize}
                      </span>
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[#6b1d2a] bg-[#6b1d2a] text-white">
                      <Check className="h-2.5 w-2.5" strokeWidth={2.4} />
                    </span>
                    <span>
                      <strong className="font-semibold text-[#0a0a0a]">
                        Соответствует стилю:
                      </strong>{" "}
                      {currentStyleMeta.label} ({lookItems.length}{" "}
                      {lookItems.length === 1
                        ? "вещь"
                        : lookItems.length < 5
                          ? "вещи"
                          : "вещей"}
                      )
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[#6b1d2a] bg-[#6b1d2a] text-white">
                      <Check className="h-2.5 w-2.5" strokeWidth={2.4} />
                    </span>
                    <span>
                      <strong className="font-semibold text-[#0a0a0a]">
                        Силуэт:
                      </strong>{" "}
                      {activeRecipe.silhouetteNote}
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Shop the Look CTA */}
            <div className="mt-4 border-t border-black/10 pt-3.5">
              <div className="mb-2.5 flex items-baseline justify-between">
                <span className="text-[11px] text-[#6e6e6e]">
                  Итого за образ ({lookItems.length})
                </span>
                <span
                  data-testid="fitting-look-total"
                  className="font-mono text-[15px] font-semibold tabular-nums text-[#0a0a0a]"
                >
                  {formatUzs(lookTotalUzs)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleShopLook}
                data-testid="fitting-shop-look-btn"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[8px] bg-[#6b1d2a] px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-colors duration-150 hover:bg-[#4a121c] active:scale-[0.98]"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" strokeWidth={1.6} />
                    <span>Весь образ в корзине</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
                    <span>Купить весь образ</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Card 2: Recommended Pairings */}
          <div className="shrink-0 rounded-[16px] border border-black/10 bg-white p-3.5 shadow-[0_6px_20px_rgba(0,0,0,0.04)]">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0a0a0a]">
              <Sparkles
                className="h-3.5 w-3.5 text-[#6b1d2a]"
                strokeWidth={1.5}
              />
              <span>Сочетается с этим</span>
            </p>

            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {recommendations.map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => handleTogglePairing(rec)}
                  title={`Добавить в образ: ${rec.name}`}
                  className="group text-left"
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-[6px] bg-[#eaeaea]">
                    <img
                      src={rec.imageUrl}
                      alt={rec.name}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                    <span className="absolute bottom-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-white/90 text-[#0a0a0a] shadow-sm transition-colors group-hover:bg-[#6b1d2a] group-hover:text-white">
                      <Plus className="h-3 w-3" strokeWidth={2} />
                    </span>
                  </div>
                  <p className="mt-1 truncate font-mono text-[10px] font-medium text-[#0a0a0a]">
                    {rec.sku}
                  </p>
                  <p className="font-mono text-[10px] tabular-nums text-[#6e6e6e]">
                    {formatUzs(rec.priceUzs)}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </motion.div>
  );
}
