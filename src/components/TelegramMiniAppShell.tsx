"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Send, ShieldCheck } from "lucide-react";
import { StorefrontClient } from "@/components/StorefrontClient";
import type { Product, SiteContent } from "@/types/store";

interface TelegramWebAppInstance {
  initData?: string;
  initDataUnsafe?: {
    user?: {
      id: number;
      first_name: string;
      last_name?: string;
      username?: string;
    };
  };
  ready: () => void;
  expand: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  HapticFeedback?: {
    impactOccurred: (style: "light" | "medium" | "heavy") => void;
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebAppInstance;
    };
  }
}

interface TelegramMiniAppShellProps {
  content: SiteContent;
  products: Product[];
}

export function TelegramMiniAppShell({
  content,
  products,
}: TelegramMiniAppShellProps) {
  const [tgUser, setTgUser] = useState<{
    id: string;
    name: string;
    verified: boolean;
  } | null>(null);
  const [inTelegram, setInTelegram] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const syncTelegram = async () => {
      const wa = window.Telegram?.WebApp;
      if (!wa) return;

      wa.ready();
      wa.expand();
      wa.setHeaderColor?.("#f5f5f2");
      wa.setBackgroundColor?.("#f5f5f2");

      const hasInitData = Boolean(wa.initData && wa.initData.length > 0);
      await Promise.resolve();
      if (cancelled) return;

      setInTelegram(hasInitData);

      const unsafeUser = wa.initDataUnsafe?.user;
      if (unsafeUser) {
        setTgUser({
          id: String(unsafeUser.id),
          name: [unsafeUser.first_name, unsafeUser.last_name]
            .filter(Boolean)
            .join(" "),
          verified: false,
        });
      }

      if (hasInitData && wa.initData) {
        try {
          const res = await fetch("/api/telegram/validate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ initData: wa.initData }),
          });
          const data = await res.json();
          if (!cancelled && data.user) {
            setTgUser({
              id: String(data.user.id),
              name: [data.user.first_name, data.user.last_name]
                .filter(Boolean)
                .join(" "),
              verified: Boolean(data.valid),
            });
          }
        } catch {
          // ignore network validation error in preview
        }
      }
    };

    void syncTelegram();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div data-testid="tma-shell" className="min-h-screen bg-[var(--bg-page)]">
      {/* Compact Telegram Mini App Context Bar */}
      <div className="border-b border-[var(--hairline)] bg-[var(--bg-surface)] px-4 py-2.5">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 text-[12px]">
          <div className="flex items-center gap-2 text-[var(--ink-secondary)]">
            <Send
              className="h-3.5 w-3.5 text-[var(--accent-indigo)]"
              strokeWidth={1.5}
            />
            <span className="font-medium text-[var(--ink-primary)]">
              Telegram Mini App
            </span>
            <span className="text-[var(--ink-muted)]">·</span>
            <span className="font-mono text-[var(--ink-muted)]">
              {content.telegram_handle}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {tgUser ? (
              <span className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)]">
                {tgUser.verified && (
                  <ShieldCheck
                    className="h-3.5 w-3.5 text-[var(--semantic-positive)]"
                    strokeWidth={1.5}
                  />
                )}
                <span>{tgUser.name}</span>
              </span>
            ) : (
              !inTelegram && (
                <Link
                  href="/"
                  className="inline-flex items-center gap-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>Веб-версия</span>
                </Link>
              )
            )}
          </div>
        </div>
      </div>

      <StorefrontClient
        initialContent={content}
        initialProducts={products}
        isTelegramMiniApp
        telegramUserId={tgUser?.id ?? null}
      />
    </div>
  );
}
