"use client";

import { useCallback, useRef, useState } from "react";
import { AiAssistantWidget } from "@/components/AiAssistantWidget";
import { BrandIntroSplash } from "@/components/BrandIntroSplash";
import { CartDrawer } from "@/components/CartDrawer";
import { CatalogSection } from "@/components/CatalogSection";
import { CategoryShowcaseStrip } from "@/components/CategoryShowcaseStrip";
import { FeedbackSection } from "@/components/FeedbackSection";
import { FittingRoomStudio } from "@/components/FittingRoomStudio";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/HeroSection";
import { LookbookSection } from "@/components/LookbookSection";
import { Navbar } from "@/components/Navbar";
import { ProductModal } from "@/components/ProductModal";
import {
  StoreInfoModal,
  type StoreInfoTab,
} from "@/components/StoreInfoModal";
import type { CartItem, Product, SiteContent } from "@/types/store";

interface StorefrontClientProps {
  initialContent: SiteContent;
  initialProducts: Product[];
  isTelegramMiniApp?: boolean;
  telegramUserId?: string | null;
}

export function StorefrontClient({
  initialContent,
  initialProducts,
  isTelegramMiniApp = false,
  telegramUserId = null,
}: StorefrontClientProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("Все");
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [fittingRoomOpen, setFittingRoomOpen] = useState(false);
  const [fittingRoomProduct, setFittingRoomProduct] = useState<Product | null>(
    null
  );
  const [infoModalTab, setInfoModalTab] = useState<StoreInfoTab | null>(null);
  const [assistantPrompt, setAssistantPrompt] = useState<{
    text: string;
    nonce: number;
  } | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const handleAddToCart = useCallback((product: Product, size: string) => {
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.product.id === product.id && item.size === size
      );
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id && item.size === size
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, size, quantity: 1 }];
    });
  }, []);

  const handleUpdateQty = useCallback(
    (productId: number, size: string, delta: number) => {
      setCart((prev) =>
        prev
          .map((item) =>
            item.product.id === productId && item.size === size
              ? { ...item, quantity: item.quantity + delta }
              : item
          )
          .filter((item) => item.quantity > 0)
      );
    },
    []
  );

  const handleRemove = useCallback((productId: number, size: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.product.id === productId && item.size === size)
      )
    );
  }, []);

  const handleClearCart = useCallback(() => {
    setCart([]);
  }, []);

  const handleOpenFittingRoom = useCallback((product: Product | null = null) => {
    setFittingRoomProduct(product);
    setFittingRoomOpen(true);
  }, []);

  const handleAddLookToCart = useCallback(
    (items: Array<{ product: Product; size: string }>) => {
      items.forEach(({ product, size }) => {
        handleAddToCart(product, size);
      });
      setFittingRoomOpen(false);
      setCartOpen(true);
    },
    [handleAddToCart]
  );

  const openAssistantWith = useCallback((text: string) => {
    setAssistantPrompt((prev) => ({
      text,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[var(--bg-page)]">
      <BrandIntroSplash brandName={initialContent.brand_name} />

      <Navbar
        brandName={initialContent.brand_name}
        brandShortName={initialContent.brand_short_name}
        seasonLabel={initialContent.season_label}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenFittingRoom={() => handleOpenFittingRoom(null)}
        onOpenInfo={(tab) => setInfoModalTab(tab)}
        onSelectCategory={setSelectedCategory}
        onFocusSearch={() => {
          setTimeout(() => searchInputRef.current?.focus(), 350);
        }}
        isTelegramMiniApp={isTelegramMiniApp}
      />

      <main>
        <HeroSection
          content={initialContent}
          onAskSize={() =>
            openAssistantWith(
              `Помогите подобрать размер одежды ${initialContent.brand_name} по моим параметрам`
            )
          }
        />

        <CategoryShowcaseStrip onSelectCategory={setSelectedCategory} />

        <LookbookSection
          content={initialContent}
          onAskSize={() =>
            openAssistantWith(
              `Расскажите про размерную сетку ${initialContent.brand_name}`
            )
          }
        />

        <CatalogSection
          products={initialProducts}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchInputRef={searchInputRef}
          onSelectProduct={setActiveProduct}
          onTryInFittingRoom={(product) => handleOpenFittingRoom(product)}
          onQuickAdd={(product, size) => {
            handleAddToCart(product, size);
            setCartOpen(true);
          }}
        />

        <FeedbackSection
          content={initialContent}
          channel={isTelegramMiniApp ? "telegram_mini_app" : "web"}
          telegramUserId={telegramUserId}
        />
      </main>

      <Footer content={initialContent} />

      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
        onAskAssistant={openAssistantWith}
        onTryInFittingRoom={(product) => handleOpenFittingRoom(product)}
      />

      <FittingRoomStudio
        open={fittingRoomOpen}
        initialProduct={fittingRoomProduct}
        brandName={initialContent.brand_name}
        brandShortName={initialContent.brand_short_name}
        products={initialProducts}
        onClose={() => setFittingRoomOpen(false)}
        onAddLookToCart={handleAddLookToCart}
        onSelectProductDetail={(product) => setActiveProduct(product)}
      />

      <StoreInfoModal
        openTab={infoModalTab}
        content={initialContent}
        onChangeTab={setInfoModalTab}
        onClose={() => setInfoModalTab(null)}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemove}
        onClearCart={handleClearCart}
        channel={isTelegramMiniApp ? "telegram_mini_app" : "web"}
        telegramUserId={telegramUserId}
      />

      <AiAssistantWidget
        brandName={initialContent.brand_name}
        brandShortName={initialContent.brand_short_name}
        welcomeMessage={initialContent.ai_welcome}
        externalPrompt={assistantPrompt}
      />
    </div>
  );
}
