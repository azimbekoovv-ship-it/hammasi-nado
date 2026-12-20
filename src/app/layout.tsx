import type { Metadata, Viewport } from "next";
import {
  JetBrains_Mono,
  Manrope,
  Molle,
  Montserrat,
} from "next/font/google";
import Script from "next/script";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  variable: "--font-manrope",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600", "700", "800", "900"],
  variable: "--font-montserrat",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

const molle = Molle({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  variable: "--font-molle",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Hammasi Nado (HN) — Женская одежда в Ташкенте",
  description:
    "Hammasi Nado — магазин современной женской одежды в Ташкенте. Цены в узбекских сумах, доставка по Узбекистану и ИИ-консультант.",
  robots:
    process.env.SITE_PUBLIC === "true"
      ? { index: true, follow: true }
      : { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0a0a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ru"
      suppressHydrationWarning
      className={`${manrope.variable} ${montserrat.variable} ${jetbrainsMono.variable} ${molle.variable}`}
    >
      <body className="min-h-screen bg-[var(--bg-page)] text-[var(--ink-primary)] antialiased">
        <Script
          src="https://telegram.org/js/telegram-web-app.js"
          strategy="afterInteractive"
        />
        {children}
      </body>
    </html>
  );
}
