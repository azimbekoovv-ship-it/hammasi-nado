"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, ShoppingBag, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface NavbarProps {
  brandName: string;
  brandShortName: string;
  cartCount: number;
  onOpenCart: () => void;
  isTelegramMiniApp?: boolean;
}

export function Navbar({
  brandName,
  brandShortName,
  cartCount,
  onOpenCart,
  isTelegramMiniApp = false,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "#catalog", label: "Каталог" },
    { href: "#atelier", label: "Материалы" },
    { href: "#contact", label: "Шоурум" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--hairline)] bg-[var(--bg-page)]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[16px] font-medium tracking-[0.02em] text-[var(--ink-primary)] transition-colors duration-150 hover:text-[var(--accent-indigo)]"
          >
            <span
              data-testid="brand-short-badge"
              className="inline-flex h-7 min-w-[28px] items-center justify-center rounded-[6px] bg-[var(--accent-indigo)] px-1.5 font-mono text-[12px] font-medium tracking-[0.04em] text-white"
            >
              {brandShortName}
            </span>
            <span
              data-testid="brand-full-name"
              className="font-brand text-[22px] font-normal italic leading-none tracking-[0.01em]"
            >
              {brandName}
            </span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Основная навигация">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-[14px] font-normal text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--ink-primary)]"
              >
                {link.label}
              </a>
            ))}
            {!isTelegramMiniApp && (
              <>
                <Link
                  href="/tma"
                  className="text-[14px] font-normal text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--ink-primary)]"
                >
                  Telegram App
                </Link>
                <Link
                  href="/admin"
                  className="text-[14px] font-normal text-[var(--ink-muted)] transition-colors duration-150 hover:text-[var(--ink-primary)]"
                >
                  Админ-панель
                </Link>
              </>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenCart}
            data-testid="open-cart-button"
            className="inline-flex h-9 items-center gap-2 rounded-[8px] bg-[var(--ink-primary)] px-4 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[var(--accent-indigo)] active:scale-[0.98]"
          >
            <ShoppingBag className="h-4 w-4 text-white/90" strokeWidth={1.5} />
            <span>Корзина</span>
            <span
              data-testid="cart-count"
              className="ml-0.5 inline-flex min-w-[20px] items-center justify-center rounded-[4px] bg-white/15 px-1.5 py-0.5 font-mono text-[12px] tabular-nums text-white"
            >
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[var(--hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] transition-colors duration-150 hover:bg-[var(--bg-raised)] md:hidden"
            aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
          >
            {mobileOpen ? (
              <X className="h-4 w-4" strokeWidth={1.5} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-[var(--hairline)] bg-[var(--bg-surface)] px-6 py-4 md:hidden"
          >
            <nav className="flex flex-col gap-3">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 text-[15px] text-[var(--ink-primary)]"
                >
                  {link.label}
                </a>
              ))}
              {!isTelegramMiniApp && (
                <>
                  <Link
                    href="/tma"
                    onClick={() => setMobileOpen(false)}
                    className="py-1.5 text-[15px] text-[var(--ink-secondary)]"
                  >
                    Telegram App
                  </Link>
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="py-1.5 text-[15px] text-[var(--ink-muted)]"
                  >
                    Админ-панель
                  </Link>
                </>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
