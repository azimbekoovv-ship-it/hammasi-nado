import type { Product } from "@/types/store";

export type GarmentSlot = "top" | "bottom";

export interface DressUpGarmentLayer {
  sku: string;
  slot: GarmentSlot;
  layerUrl: string;
  /** True for full-length wide pants/jeans that replace the base black leggings */
  hidesBaseLeggings?: boolean;
  /** True for sleeveless tops where foreground hands/arms layer sits above the bottom */
  sleeveless?: boolean;
  /** Short 1-line fit note */
  fitNote: string;
}

export const FITTING_ROOM_BG_URL = "/images/fitting/room-bg.jpg";
export const BASE_MANNEQUIN_FULL_URL = "/images/fitting/base-full.png";
export const BASE_MANNEQUIN_NO_LEGGINGS_URL = "/images/fitting/base-no-leggings.png";
export const FOREGROUND_ARMS_LAYER_URL = "/images/fitting/layer-arms-hands.png";

/**
 * Modular pixel-locked (756x1344) garment layers for game-like mix-and-match dress-up:
 * Any Top (HN-01..HN-04) combines freely with any Bottom (HN-05..HN-09) on the exact same mannequin!
 */
export const DRESSUP_LAYERS: readonly DressUpGarmentLayer[] = [
  {
    sku: "HN-01",
    slot: "top",
    layerUrl: "/images/fitting/layer-top-hn-01.png",
    fitNote: "Бежевая укороченная куртка чётко держит линию плеч и талии.",
  },
  {
    sku: "HN-02",
    slot: "top",
    layerUrl: "/images/fitting/layer-top-hn-02.png",
    fitNote: "Серый вязаный кардиган с мягким воланом и перламутровыми пуговицами.",
  },
  {
    sku: "HN-03",
    slot: "top",
    layerUrl: "/images/fitting/layer-top-hn-03.png",
    sleeveless: true,
    fitNote: "Шоколадная майка в рубчик — идеальная база под любые широкие брюки.",
  },
  {
    sku: "HN-04",
    slot: "top",
    layerUrl: "/images/fitting/layer-top-hn-04.png",
    fitNote: "Шоколадный кардиган с широкой резинкой идеально садится на высокую талию.",
  },
  {
    sku: "HN-05",
    slot: "bottom",
    layerUrl: "/images/fitting/layer-bot-hn-05.png",
    hidesBaseLeggings: true,
    fitNote: "Чёрные широкие джинсы с диагональным швом вытягивают силуэт.",
  },
  {
    sku: "HN-06",
    slot: "bottom",
    layerUrl: "/images/fitting/layer-bot-hn-06.png",
    hidesBaseLeggings: true,
    fitNote: "Графитовые джинсы с чёрным кожаным ремнём подчёркивают линию талии.",
  },
  {
    sku: "HN-07",
    slot: "bottom",
    layerUrl: "/images/fitting/layer-bot-hn-07.png",
    hidesBaseLeggings: true,
    fitNote: "Бежевые широкие брюки со складками создают чистую вертикаль.",
  },
  {
    sku: "HN-08",
    slot: "bottom",
    layerUrl: "/images/fitting/layer-bot-hn-08.png",
    hidesBaseLeggings: true,
    fitNote: "Светло-голубые широкие джинсы из винтажного денима на каждый день.",
  },
  {
    sku: "HN-09",
    slot: "bottom",
    layerUrl: "/images/fitting/layer-bot-hn-09.png",
    hidesBaseLeggings: false,
    fitNote: "Молочная мини-юбка А-силуэта аккуратно садится по высокой талии.",
  },
] as const;

export const ALL_PRELOAD_URLS: readonly string[] = [
  FITTING_ROOM_BG_URL,
  BASE_MANNEQUIN_FULL_URL,
  BASE_MANNEQUIN_NO_LEGGINGS_URL,
  FOREGROUND_ARMS_LAYER_URL,
  ...DRESSUP_LAYERS.map((l) => l.layerUrl),
];

export type FittingFilterTab = "all" | "outerwear" | "top" | "bottom";

export const FITTING_TABS: ReadonlyArray<{
  id: FittingFilterTab;
  label: string;
}> = [
  { id: "all", label: "Все" },
  { id: "top", label: "Верх" },
  { id: "bottom", label: "Низ" },
  { id: "outerwear", label: "Верхняя" },
] as const;

export function getProductSlot(
  product: Product
): Exclude<FittingFilterTab, "all"> {
  if (product.category === "Верхняя одежда") return "outerwear";
  if (product.category === "Брюки" || product.category === "Юбки") {
    return "bottom";
  }
  return "top";
}

export function getLayerBySku(sku: string): DressUpGarmentLayer | undefined {
  return DRESSUP_LAYERS.find((l) => l.sku === sku);
}

export function getViewsForSku(sku: string): DressUpGarmentLayer[] {
  const layer = getLayerBySku(sku);
  return layer ? [layer] : [];
}

/** Curated top + bottom outfit pairings for AI Stylist fallback & Gemini selection */
export const STYLIST_COMBO_PRESETS: ReadonlyArray<{
  id: string;
  topSku: string;
  bottomSku: string;
  title: string;
  note: string;
}> = [
  {
    id: "combo-01",
    topSku: "HN-01",
    bottomSku: "HN-05",
    title: "Бежевая куртка и чёрные широкие джинсы",
    note: "Контраст песочной укороченной куртки и чёрного денима с диагональным швом собирает чёткий городской силуэт.",
  },
  {
    id: "combo-02",
    topSku: "HN-02",
    bottomSku: "HN-07",
    title: "Серый кардиган с воланом и бежевые брюки",
    note: "Мягкий трикотаж с воланом уравновешивает строгие защипы бежевых брюк палаццо.",
  },
  {
    id: "combo-03",
    topSku: "HN-04",
    bottomSku: "HN-09",
    title: "Шоколадный кардиган и молочная мини-юбка",
    note: "Укороченный тёмно-шоколадный кардиган идеально садится на высокую талию молочной юбки А-силуэта.",
  },
  {
    id: "combo-04",
    topSku: "HN-03",
    bottomSku: "HN-06",
    title: "Шоколадная майка и графитовые джинсы с ремнём",
    note: "Лаконичная майка в рубчик и графитовые джинсы с кожаным ремнём — собранный минимализм на каждый день.",
  },
  {
    id: "combo-05",
    topSku: "HN-01",
    bottomSku: "HN-08",
    title: "Бежевая куртка и светло-голубые джинсы",
    note: "Свежее повседневное сочетание тёплого хлопкового твила и винтажного светло-голубого денима.",
  },
  {
    id: "combo-06",
    topSku: "HN-04",
    bottomSku: "HN-07",
    title: "Шоколадный кардиган и бежевые брюки",
    note: "Тёплая палитра эспрессо и кремового бежа идеально подходит для офиса и вечерней встречи.",
  },
] as const;
