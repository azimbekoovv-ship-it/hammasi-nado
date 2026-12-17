"use client";

import { useMemo, useRef, useState } from "react";
import { Heart, Search, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { formatUzs } from "@/lib/format";
import { getViewsForSku } from "@/lib/model-looks";
import { PRODUCT_CATEGORIES } from "@/lib/seed-data";
import type { Product } from "@/types/store";

interface CatalogSectionProps {
  products: Product[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
  onSelectProduct: (product: Product) => void;
  onTryInFittingRoom?: (product: Product) => void;
  onQuickAdd: (product: Product, size: string) => void;
}

export function CatalogSection({
  products,
  selectedCategory,
  onSelectCategory,
  searchInputRef,
  onSelectProduct,
  onTryInFittingRoom,
  onQuickAdd,
}: CatalogSectionProps) {
  const [query, setQuery] = useState("");
  const [wishlist, setWishlist] = useState<number[]>([]);
  const localRef = useRef<HTMLInputElement>(null);
  const inputRef = searchInputRef ?? localRef;

  const categories = useMemo(() => {
    const existing = new Set<string>(PRODUCT_CATEGORIES);
    for (const p of products) {
      if (p.category) existing.add(p.category);
    }
    return Array.from(existing);
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((item) => {
      const catMatch =
        selectedCategory === "Все" || item.category === selectedCategory;
      const textMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.fabric.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [products, selectedCategory, query]);

  const toggleWishlist = (id: number) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <section id="catalog" className="bg-white py-16 lg:py-20">
      <div className="mx-auto max-w-[1440px] px-5 lg:px-10">
        {/* Header Row ("THE DAILY ROTATION" + "VIEW ALL") */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-[22px] font-extrabold uppercase tracking-[0.06em] text-[#0a0a0a] sm:text-[26px]">
              Ежедневная ротация
            </h2>
            <p className="mt-1.5 text-[13px] text-[#6e6e6e]">
              Актуальная капсула с ценами в узбекских сумах
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6e6e6e]"
                strokeWidth={1.5}
              />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Поиск или артикул"
                aria-label="Поиск по каталогу"
                className="h-9 w-full border border-black/15 bg-[#f5f5f5] pl-9 pr-3 text-[13px] text-[#0a0a0a] placeholder:text-[#6e6e6e] transition-colors duration-150 focus:border-[#0a0a0a] focus:bg-white"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                onSelectCategory("Все");
                setQuery("");
              }}
              className="shrink-0 border-b border-[#6b1d2a] pb-0.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6b1d2a] transition-opacity duration-150 hover:opacity-75"
            >
              Смотреть все
            </button>
          </div>
        </div>

        {/* Minimal Category Tabs with Animated Active Indicator */}
        <div className="mt-6 flex flex-wrap items-center gap-2 border-b border-black/10 pb-4">
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onSelectCategory(category)}
                className={`relative h-8 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors duration-150 ${
                  active
                    ? "bg-[#6b1d2a] text-white"
                    : "bg-[#f5f5f5] text-[#404040] hover:bg-[#e8e8e8] hover:text-[#0a0a0a]"
                }`}
              >
                {category}
              </button>
            );
          })}
          <span className="ml-auto font-mono text-[11px] tabular-nums text-[#6e6e6e]">
            {filtered.length} поз.
          </span>
        </div>

        {/* 4-Column Flat-Lay Monochrome Grid */}
        {filtered.length === 0 ? (
          <div className="mt-10 border border-black/10 bg-[#f5f5f5] p-12 text-center">
            <p className="text-[14px] font-medium text-[#0a0a0a]">
              По вашему запросу изделий не найдено
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory("Все");
                setQuery("");
              }}
              className="mt-4 inline-flex h-10 items-center bg-[#0a0a0a] px-6 text-[11px] font-semibold uppercase tracking-[0.14em] text-white"
            >
              Показать все модели
            </button>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
            <AnimatePresence initial={false}>
              {filtered.map((product, idx) => {
                const liked = wishlist.includes(product.id);
                return (
                  <motion.article
                    key={product.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: 0.24,
                      delay: Math.min(idx * 0.03, 0.15),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    data-testid={`product-card-${product.sku}`}
                    className="group flex flex-col"
                  >
                    {/* Portrait Studio Tile showing full true-color real garment */}
                    <div className="relative aspect-[3/4] overflow-hidden bg-[#e8e8e8]">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="block h-full w-full text-left"
                      >
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          loading={idx < 4 ? "eager" : "lazy"}
                          className="h-full w-full object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                        />
                      </button>

                      {/* Minimal top-right wishlist heart */}
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        aria-label={`Добавить ${product.name} в избранное`}
                        className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center bg-white/80 text-[#0a0a0a]/80 backdrop-blur-[2px] transition-colors duration-150 hover:bg-white hover:text-[#6b1d2a]"
                      >
                        <Heart
                          className={`h-4 w-4 transition-colors duration-150 ${
                            liked ? "text-[#6b1d2a]" : ""
                          }`}
                          strokeWidth={1.5}
                          fill={liked ? "#6b1d2a" : "none"}
                        />
                      </button>

                      {/* Crisp Quick-Add + Look Studio Bar on Hover */}
                      {(() => {
                        const canTryOn = Boolean(
                          onTryInFittingRoom &&
                            getViewsForSku(product.sku).length > 0
                        );
                        return (
                          <div className="absolute inset-x-0 bottom-0 grid translate-y-full grid-cols-2 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 focus-within:translate-y-0">
                            {canTryOn && onTryInFittingRoom && (
                              <button
                                type="button"
                                onClick={() => onTryInFittingRoom(product)}
                                data-testid={`try-look-${product.sku}`}
                                className="flex h-10 w-full items-center justify-center gap-1.5 bg-[#0a0a0a]/95 px-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-white transition-colors duration-150 hover:bg-[#1f1f1f]"
                              >
                                <Sparkles className="h-3 w-3" strokeWidth={1.6} />
                                <span>В образах</span>
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={!product.inStock}
                              onClick={() =>
                                onQuickAdd(
                                  product,
                                  product.sizes[1] ?? product.sizes[0] ?? "M"
                                )
                              }
                              data-testid={`quick-add-${product.sku}`}
                              className={`flex h-10 w-full items-center justify-center bg-[#6b1d2a]/95 px-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-white transition-colors duration-150 hover:bg-[#4a121c] disabled:opacity-45 ${
                                canTryOn ? "" : "col-span-2"
                              }`}
                            >
                              {product.inStock ? "В корзину" : "Нет в наличии"}
                            </button>
                          </div>
                        );
                      })()}
                    </div>

                    {/* Minimal Typographic Product Info */}
                    <div className="mt-3.5 flex items-start justify-between gap-2">
                      <div>
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="block text-left font-display text-[12px] font-bold uppercase leading-[1.35] tracking-[0.04em] text-[#0a0a0a] transition-colors duration-150 hover:text-[#6b1d2a]"
                        >
                          {product.name}
                        </button>
                        <p
                          data-testid={`product-price-${product.sku}`}
                          className="mt-1 font-mono text-[13px] font-medium tabular-nums text-[#404040]"
                        >
                          {formatUzs(product.priceUzs)}
                        </p>
                      </div>

                      <span className="shrink-0 font-mono text-[11px] font-medium tabular-nums text-[#6b1d2a]">
                        {product.sku}
                      </span>
                    </div>

                    {/* Mobile / Touch Quick Actions */}
                    <div className="mt-2.5 flex items-center gap-4 lg:hidden">
                      <button
                        type="button"
                        disabled={!product.inStock}
                        onClick={() =>
                          onQuickAdd(
                            product,
                            product.sizes[1] ?? product.sizes[0] ?? "M"
                          )
                        }
                        className="w-fit border-b border-black/30 pb-0.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#0a0a0a]/80"
                      >
                        {product.inStock ? "В корзину" : "Нет в наличии"}
                      </button>
                      {onTryInFittingRoom && (
                        <button
                          type="button"
                          onClick={() => onTryInFittingRoom(product)}
                          className="inline-flex items-center gap-1 border-b border-[#6b1d2a] pb-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#6b1d2a]"
                        >
                          <Sparkles className="h-3 w-3" strokeWidth={1.6} />
                          <span>В образах</span>
                        </button>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
}
