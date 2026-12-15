import Link from "next/link";
import type { SiteContent } from "@/types/store";

interface FooterProps {
  content: SiteContent;
}

export function Footer({ content }: FooterProps) {
  return (
    <footer className="border-t border-[var(--hairline)] bg-[var(--bg-surface)]">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <div>
          <p className="text-[15px] font-medium tracking-[0.06em] text-[var(--ink-primary)]">
            {content.brand_name}
          </p>
          <p className="mt-1 text-[13px] text-[var(--ink-muted)]">
            {content.address} · <span className="font-mono tabular-nums">{content.phone}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-[13px] text-[var(--ink-secondary)]">
          <a href="#catalog" className="hover:text-[var(--ink-primary)]">
            Каталог
          </a>
          <a href="#atelier" className="hover:text-[var(--ink-primary)]">
            Материалы
          </a>
          <a href="#contact" className="hover:text-[var(--ink-primary)]">
            Обратная связь
          </a>
          <Link href="/tma" className="hover:text-[var(--ink-primary)]">
            Telegram Mini App
          </Link>
          <Link href="/admin" className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)]">
            Админ-панель
          </Link>
        </div>
      </div>
    </footer>
  );
}
