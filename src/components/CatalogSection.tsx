"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { formatUzs } from "@/lib/format";
import { PRODUCT_CATEGORIES } from "@/lib/seed-data";
import type { Product } from "@/types/store";

interface CatalogSectionProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, size: string) => void;
}

export function CatalogSection({
  products,
  onSelectProduct,
  onQuickAdd,
}: CatalogSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("Все");
  const [query, setQuery] = useState("");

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

  return (
    <section
      id="catalog"
      className="mx-auto max-w-[1440px] px-6 py-20 lg:px-8 lg:py-24"
    >
      <div className="flex flex-col gap-6 border-b border-[var(--hairline)] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="font-display text-[34px] font-normal leading-[1.12] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[42px]">
            Каталог коллекции
          </h2>
          <p className="mt-2 text-[14px] text-[var(--ink-secondary)]">
            Все цены указаны в узбекских сумах с учётом примерки в Ташкенте
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
            strokeWidth={1.5}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по названию или артикулу"
            aria-label="Поиск по каталогу"
            className="h-10 w-full rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-surface)] pl-9 pr-3 text-[14px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-150 focus:border-[var(--accent-indigo)]"
          />
        </div>
      </div>

      {/* Category filters */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <SlidersHorizontal
          className="mr-1 h-4 w-4 text-[var(--ink-muted)]"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        {categories.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`h-9 rounded-[8px] px-3.5 text-[13px] font-medium transition-colors duration-150 ${
                active
                  ? "bg-[var(--accent-indigo)] text-white"
                  : "border border-[var(--hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--ink-primary)]"
              }`}
            >
              {category}
            </button>
          );
        })}
        <span className="ml-auto font-mono text-[12px] tabular-nums text-[var(--ink-muted)]">
          Позиций: {filtered.length}
        </span>
      </div>

      {/* Asymmetric Editorial Product Grid */}
      {filtered.length === 0 ? (
        <div className="mt-12 rounded-[12px] border border-[var(--hairline)] bg-[var(--bg-surface)] p-12 text-center">
          <p className="text-[15px] text-[var(--ink-primary)]">
            По вашему запросу изделий не найдено
          </p>
          <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
            Попробуйте сбросить фильтр категории или изменить поисковый запрос
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("Все");
              setQuery("");
            }}
            className="mt-4 inline-flex h-9 items-center rounded-[8px] bg-[var(--ink-primary)] px-4 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-indigo)]"
          >
            Показать все модели
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((product, idx) => {
              const isEditorialSpan =
                product.featured &&
                selectedCategory === "Все" &&
                !query &&
                idx === 0;

              return (
                <motion.article
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{
                    duration: 0.28,
                    delay: Math.min(idx * 0.04, 0.24),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  data-testid={`product-card-${product.sku}`}
                  className={`group flex flex-col overflow-hidden rounded-[12px] border border-[var(--hairline)] bg-[var(--bg-surface)] transition-colors duration-150 hover:border-[var(--hairline-strong)] ${
                    isEditorialSpan ? "sm:col-span-2 lg:grid lg:grid-cols-2" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className={`relative block overflow-hidden bg-[var(--bg-raised)] text-left ${
                      isEditorialSpan
                        ? "aspect-[4/3] lg:aspect-auto lg:h-full"
                        : "aspect-[3/4]"
                    }`}
                  >
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="h-full w-full object-cover transition-opacity duration-200 group-hover:opacity-95"
                      loading={idx < 3 ? "eager" : "lazy"}
                    />
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      {/* Signature detail: SKU stitch code + availability dot */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 font-mono text-[12px] tabular-nums text-[var(--ink-muted)]">
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              product.inStock
                                ? "bg-[var(--accent-indigo)]"
                                : "bg-[var(--ink-muted)]"
                            }`}
                          />
                          {product.sku}
                        </span>
                        <span className="text-[12px] text-[var(--ink-muted)]">
                          {product.category}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="mt-2 block text-left text-[17px] font-medium leading-[1.35] text-[var(--ink-primary)] transition-colors duration-150 hover:text-[var(--accent-indigo)]"
                      >
                        {product.name}
                      </button>

                      <p className="mt-2 text-[13px] leading-[1.5] text-[var(--ink-secondary)]">
                        {product.fabric}
                      </p>

                      {isEditorialSpan && (
                        <p className="mt-3 text-[14px] leading-[1.6] text-[var(--ink-secondary)]">
                          {product.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-4 border-t border-[var(--hairline)] pt-4">
                      <div>
                        <p
                          data-testid={`product-price-${product.sku}`}
                          className="text-[16px] font-medium tabular-nums text-[var(--ink-primary)]"
                        >
                          {formatUzs(product.priceUzs)}
                        </p>
                        <p className="mt-0.5 text-[12px] text-[var(--ink-muted)]">
                          Размеры: {product.sizes.join(", ")}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={!product.inStock}
                        onClick={() =>
                          onQuickAdd(product, product.sizes[1] ?? product.sizes[0] ?? "M")
                        }
                        data-testid={`quick-add-${product.sku}`}
                        className="inline-flex h-9 items-center justify-center rounded-[8px] border border-[var(--hairline-strong)] bg-[var(--bg-page)] px-3.5 text-[13px] font-medium text-[var(--ink-primary)] transition-colors duration-150 hover:border-[var(--accent-indigo)] hover:bg-[var(--accent-indigo)] hover:text-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        {product.inStock ? "В корзину" : "Нет в наличии"}
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
