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
  title: "Hammasi Nado (HN) — Архитектурная городская одежда в Ташкенте",
  description:
    "Hammasi Nado — монохромная коллекция современной одежды в Ташкенте. Цены в узбекских сумах, доставка по Узбекистану и ИИ-консультант.",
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
      <head>
        <Script
          src="https://telegram.org/js/telegram-web-app.js"
          strategy="beforeInteractive"
        />
      </head>
      <body className="min-h-screen bg-[var(--bg-page)] text-[var(--ink-primary)] antialiased">
        {children}
      </body>
    </html>
  );
}
