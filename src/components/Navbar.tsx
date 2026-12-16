"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Search, Send, ShoppingBag, Sparkles, User, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface NavbarProps {
  brandName: string;
  brandShortName: string;
  seasonLabel: string;
  cartCount: number;
  onOpenCart: () => void;
  onOpenFittingRoom?: () => void;
  onSelectCategory?: (category: string) => void;
  onFocusSearch?: () => void;
  isTelegramMiniApp?: boolean;
}

export function Navbar({
  brandName,
  brandShortName,
  seasonLabel,
  cartCount,
  onOpenCart,
  onOpenFittingRoom,
  onSelectCategory,
  onFocusSearch,
  isTelegramMiniApp = false,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleCategoryNav = (cat: string) => {
    setMobileOpen(false);
    onSelectCategory?.(cat);
    const el = document.getElementById("catalog");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="sticky top-0 z-40">
      {/* Top Deep Oxblood Announcement Bar */}
      <div className="flex h-8 items-center justify-center bg-[#6b1d2a] px-4 text-center">
        <a
          href="#catalog"
          className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/95 transition-opacity duration-150 hover:opacity-80"
        >
          {seasonLabel} — Смотреть коллекцию
        </a>
      </div>

      {/* Main Centered Architectural Nav */}
      <div className="border-b border-black/10 bg-[#e4e4e4]/92 backdrop-blur-md">
        <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-3 items-center px-5 lg:px-8">
          {/* Left Navigation */}
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center text-[#0a0a0a] lg:hidden"
              aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" strokeWidth={1.5} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.5} />
              )}
            </button>

            <nav
              className="hidden items-center gap-6 lg:flex"
              aria-label="Основная навигация"
            >
              <button
                type="button"
                onClick={() => handleCategoryNav("Все")}
                className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#0a0a0a]/80 transition-colors duration-150 hover:text-[#0a0a0a]"
              >
                Каталог
              </button>
              <button
                type="button"
                onClick={() => handleCategoryNav("Верхняя одежда")}
                className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#0a0a0a]/80 transition-colors duration-150 hover:text-[#0a0a0a]"
              >
                Верхняя одежда
              </button>
              {onOpenFittingRoom && (
                <button
                  type="button"
                  onClick={onOpenFittingRoom}
                  data-testid="nav-fitting-room-btn"
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6b1d2a] transition-opacity duration-150 hover:opacity-75"
                >
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>Примерочная</span>
                </button>
              )}
              <a
                href="#atelier"
                className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#0a0a0a]/80 transition-colors duration-150 hover:text-[#0a0a0a]"
              >
                Материалы
              </a>
              <a
                href="#contact"
                className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#0a0a0a]/80 transition-colors duration-150 hover:text-[#0a0a0a]"
              >
                Шоурум
              </a>
            </nav>
          </div>

          {/* Center Bold Wordmark */}
          <div className="flex justify-center">
            <Link
              href="/"
              className="flex items-center gap-2 text-center text-[#0a0a0a] transition-opacity duration-150 hover:opacity-75"
            >
              <span
                data-testid="brand-short-badge"
                className="sr-only sm:not-sr-only sm:inline-flex sm:h-5 sm:items-center sm:bg-[#6b1d2a] sm:px-1.5 sm:font-mono sm:text-[10px] sm:font-medium sm:tracking-[0.08em] sm:text-white"
              >
                {brandShortName}
              </span>
              <span
                data-testid="brand-full-name"
                className="font-display text-[15px] font-extrabold uppercase tracking-[0.16em] sm:text-[18px]"
              >
                {brandName}
              </span>
            </Link>
          </div>

          {/* Right Minimal Icon Controls */}
          <div className="flex items-center justify-end gap-1 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                onFocusSearch?.();
                const el = document.getElementById("catalog");
                el?.scrollIntoView({ behavior: "smooth" });
              }}
              className="inline-flex h-9 w-9 items-center justify-center text-[#0a0a0a]/80 transition-colors duration-150 hover:text-[#0a0a0a]"
              aria-label="Поиск по каталогу"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>

            {!isTelegramMiniApp && (
              <>
                <Link
                  href="/admin"
                  className="inline-flex h-9 w-9 items-center justify-center text-[#0a0a0a]/80 transition-colors duration-150 hover:text-[#0a0a0a]"
                  aria-label="Админ-панель"
                  title="Админ-панель"
                >
                  <User className="h-[18px] w-[18px]" strokeWidth={1.5} />
                </Link>

                <Link
                  href="/tma"
                  className="hidden h-9 w-9 items-center justify-center text-[#0a0a0a]/80 transition-colors duration-150 hover:text-[#0a0a0a] sm:inline-flex"
                  aria-label="Telegram Mini App"
                  title="Telegram Mini App"
                >
                  <Send className="h-[17px] w-[17px]" strokeWidth={1.5} />
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={onOpenCart}
              data-testid="open-cart-button"
              aria-label="Открыть корзину"
              className="relative inline-flex h-9 items-center gap-1.5 px-2 text-[#0a0a0a] transition-opacity duration-150 hover:opacity-75"
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
              <span
                data-testid="cart-count"
                className={`font-mono text-[12px] font-medium tabular-nums ${
                  cartCount > 0 ? "text-[#6b1d2a]" : "text-[#0a0a0a]"
                }`}
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="border-b border-black/10 bg-[#0a0a0a] px-6 py-5 text-white lg:hidden"
          >
            <nav className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => handleCategoryNav("Все")}
                className="py-1.5 text-left text-[12px] font-medium uppercase tracking-[0.16em] text-white"
              >
                Каталог
              </button>
              <button
                type="button"
                onClick={() => handleCategoryNav("Верхняя одежда")}
                className="py-1.5 text-left text-[12px] font-medium uppercase tracking-[0.16em] text-white/80"
              >
                Верхняя одежда
              </button>
              {onOpenFittingRoom && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenFittingRoom();
                  }}
                  className="inline-flex items-center gap-2 py-1.5 text-left text-[12px] font-semibold uppercase tracking-[0.16em] text-[#e3a3ad]"
                >
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>Примерочная и образы</span>
                </button>
              )}
              <a
                href="#atelier"
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-[12px] font-medium uppercase tracking-[0.16em] text-white/80"
              >
                Материалы
              </a>
              <a
                href="#contact"
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-[12px] font-medium uppercase tracking-[0.16em] text-white/80"
              >
                Шоурум и связь
              </a>
              {!isTelegramMiniApp && (
                <div className="mt-2 flex gap-5 border-t border-white/15 pt-3">
                  <Link
                    href="/tma"
                    onClick={() => setMobileOpen(false)}
                    className="text-[11px] uppercase tracking-[0.14em] text-white/70"
                  >
                    Telegram App
                  </Link>
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="text-[11px] uppercase tracking-[0.14em] text-white/70"
                  >
                    Админ-панель
                  </Link>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
