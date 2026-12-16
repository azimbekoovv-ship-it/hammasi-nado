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
          <p className="flex items-center gap-2 text-[15px] font-medium text-[var(--ink-primary)]">
            <span className="inline-flex h-6 items-center justify-center rounded-[4px] bg-[var(--accent-indigo)] px-1.5 font-mono text-[11px] font-medium text-white">
              {content.brand_short_name}
            </span>
            <span className="font-brand text-[20px] font-normal italic leading-none">
              {content.brand_name}
            </span>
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
