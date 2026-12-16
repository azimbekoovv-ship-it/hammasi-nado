import Link from "next/link";
import type { SiteContent } from "@/types/store";

interface FooterProps {
  content: SiteContent;
}

export function Footer({ content }: FooterProps) {
  return (
    <footer className="border-t-2 border-[#6b1d2a] bg-[#0a0a0a] text-white">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between lg:px-10">
        <div>
          <p className="flex items-center gap-2.5 text-white">
            <span className="inline-flex h-6 items-center justify-center bg-[#6b1d2a] px-1.5 font-mono text-[11px] font-medium text-white">
              {content.brand_short_name}
            </span>
            <span className="font-display text-[15px] font-extrabold uppercase tracking-[0.16em]">
              {content.brand_name}
            </span>
          </p>
          <p className="mt-2 text-[12px] text-white/60">
            {content.address} ·{" "}
            <span className="font-mono tabular-nums">{content.phone}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-[11px] font-medium uppercase tracking-[0.14em] text-white/75">
          <a href="#catalog" className="transition-colors hover:text-white">
            Каталог
          </a>
          <a href="#atelier" className="transition-colors hover:text-white">
            Материалы
          </a>
          <a href="#contact" className="transition-colors hover:text-white">
            Обратная связь
          </a>
          <Link href="/tma" className="transition-colors hover:text-white">
            Telegram App
          </Link>
          <Link
            href="/admin"
            className="text-white/50 transition-colors hover:text-white"
          >
            Админ-панель
          </Link>
        </div>
      </div>
    </footer>
  );
}
