import type { Product } from "@/types/store";

export type FittingViewKind = "base" | "solo";

export type TurntableAngle = 0 | 90 | 180 | 270;

export interface ModelLook {
  id: string;
  kind: FittingViewKind;
  title: string;
  mood: string;
  imageUrl: string;
  /** Transparent full-body PNG cutout standing borderless on the 360° podium */
  cutoutUrl: string;
  /** Real multi-angle 360° studio frames (0° front, 90° left, 180° back, 270° right) */
  angles: Partial<Record<TurntableAngle, string>>;
  /** Real store SKUs worn in this mannequin try-on */
  skus: string[];
  /** Short 1-line fit & styling note */
  stylingTip: string;
}

export const BASE_MODEL_LOOK: ModelLook = {
  id: "base",
  kind: "base",
  title: "Базовый манекен",
  mood: "Манекен 360°",
  imageUrl: "/images/fitting/base.jpg",
  cutoutUrl: "/images/fitting/cutout-base.png",
  angles: { 0: "/images/fitting/cutout-base.png" },
  skus: [],
  stylingTip:
    "Выберите любую вещь слева — она сразу примерится на манекен. Покрутите манекен мышкой на 360°.",
};

/**
 * Pixel-locked full-body mannequin try-on cutouts shot 1:1 on the exact approved base mannequin:
 * - Tops paired with base black leggings + crisp white short socks
 * - Bottoms paired with base black camisole + crisp white short socks
 */
export const SOLO_FITTING_LOOKS: readonly ModelLook[] = [
  {
    id: "fit-hn-01",
    kind: "solo",
    title: "Бежевая укороченная куртка",
    mood: "Примерка верха",
    imageUrl: "/images/fitting/hn-01.jpg",
    cutoutUrl: "/images/fitting/cutout-hn-01.png",
    angles: { 0: "/images/fitting/cutout-hn-01.png" },
    skus: ["HN-01"],
    stylingTip:
      "Укороченная посадка из плотного хлопкового твила чётко подчёркивает линию талии и плеч.",
  },
  {
    id: "fit-hn-02",
    kind: "solo",
    title: "Серый вязаный кардиган с воланом",
    mood: "Примерка верха",
    imageUrl: "/images/fitting/hn-02.jpg",
    cutoutUrl: "/images/fitting/cutout-hn-02.png",
    angles: { 0: "/images/fitting/cutout-hn-02.png" },
    skus: ["HN-02"],
    stylingTip:
      "Мягкий волан по вырезу и перламутровые пуговицы аккуратно садятся по плечам без лишнего объёма.",
  },
  {
    id: "fit-hn-03",
    kind: "solo",
    title: "Шоколадная базовая майка в рубчик",
    mood: "Примерка верха",
    imageUrl: "/images/fitting/hn-03.jpg",
    cutoutUrl: "/images/fitting/cutout-hn-03.png",
    angles: { 0: "/images/fitting/cutout-hn-03.png" },
    skus: ["HN-03"],
    stylingTip:
      "Плотный трикотаж в рубчик держит форму и легко сочетается с любыми широкими брюками или курткой.",
  },
  {
    id: "fit-hn-04",
    kind: "solo",
    title: "Шоколадный кардиган на пуговицах",
    mood: "Примерка верха",
    imageUrl: "/images/fitting/hn-04.jpg",
    cutoutUrl: "/images/fitting/cutout-hn-04.png",
    angles: { 0: "/images/fitting/cutout-hn-04.png" },
    skus: ["HN-04"],
    stylingTip:
      "Укороченный крой с широкой резинкой по низу и манжетам идеально садится на высокую талию.",
  },
  {
    id: "fit-hn-05",
    kind: "solo",
    title: "Чёрные широкие джинсы с диагональным швом",
    mood: "Примерка низа",
    imageUrl: "/images/fitting/hn-05.jpg",
    cutoutUrl: "/images/fitting/cutout-hn-05.png",
    angles: { 0: "/images/fitting/cutout-hn-05.png" },
    skus: ["HN-05"],
    stylingTip:
      "Высокая посадка и архитектурный диагональный шов из плотного чёрного денима визуально вытягивают силуэт.",
  },
] as const;

export const MODEL_LOOKS: readonly ModelLook[] = SOLO_FITTING_LOOKS;

export const ALL_FITTING_VIEWS: readonly ModelLook[] = [
  BASE_MODEL_LOOK,
  ...SOLO_FITTING_LOOKS,
] as const;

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

export function getProductSlot(product: Product): Exclude<FittingFilterTab, "all"> {
  if (product.category === "Верхняя одежда") return "outerwear";
  if (product.category === "Брюки" || product.category === "Юбки") {
    return "bottom";
  }
  return "top";
}

export function getViewById(id: string): ModelLook {
  return ALL_FITTING_VIEWS.find((v) => v.id === id) ?? BASE_MODEL_LOOK;
}

export function getSoloViewForSku(sku: string): ModelLook | undefined {
  return SOLO_FITTING_LOOKS.find((v) => v.skus.includes(sku));
}

export function getViewsForSku(sku: string): ModelLook[] {
  const solo = getSoloViewForSku(sku);
  return solo ? [solo] : [];
}

/**
 * Pure selective mannequin try-on:
 * - Clicking a garment dresses the 360° mannequin in that garment
 * - Clicking the already-worn garment removes it -> returns to BASE_MODEL_LOOK
 */
export function findBestLookForClick(
  clickedSku: string,
  currentLook: ModelLook
): ModelLook {
  if (currentLook.kind === "solo" && currentLook.skus[0] === clickedSku) {
    return BASE_MODEL_LOOK;
  }
  return getSoloViewForSku(clickedSku) ?? BASE_MODEL_LOOK;
}
