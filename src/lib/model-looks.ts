import type { Product } from "@/types/store";

export type FittingViewKind = "base" | "solo";

export interface ModelLook {
  id: string;
  kind: FittingViewKind;
  title: string;
  mood: string;
  imageUrl: string;
  /** Transparent full-body PNG cutout standing borderless inside the fitting room */
  cutoutUrl: string;
  /** Real store SKUs worn in this mannequin try-on */
  skus: string[];
  /** Short 1-line fit & styling note */
  stylingTip: string;
}

export const BASE_MODEL_LOOK: ModelLook = {
  id: "base",
  kind: "base",
  title: "Базовый манекен",
  mood: "Базовая основа",
  imageUrl: "/images/fitting/base.jpg",
  cutoutUrl: "/images/fitting/cutout-base.png",
  skus: [],
  stylingTip:
    "Выберите любую вещь слева — она сразу примерится на манекен.",
};

/**
 * Full-body mannequin try-on cutouts for ALL 9 individual garments (HN-01..HN-09):
 * - Tops (HN-01..HN-04) paired with base black leggings + white short socks
 * - Bottoms (HN-05..HN-09) paired with base black camisole + white short socks
 */
export const SOLO_FITTING_LOOKS: readonly ModelLook[] = [
  {
    id: "fit-hn-01",
    kind: "solo",
    title: "Бежевая укороченная куртка",
    mood: "Верхняя одежда",
    imageUrl: "/images/fitting/hn-01.jpg",
    cutoutUrl: "/images/fitting/cutout-hn-01.png",
    skus: ["HN-01"],
    stylingTip:
      "Укороченная посадка из плотного хлопкового твила чётко подчёркивает линию талии и плеч.",
  },
  {
    id: "fit-hn-02",
    kind: "solo",
    title: "Серый вязаный кардиган с воланом",
    mood: "Трикотаж",
    imageUrl: "/images/fitting/hn-02.jpg",
    cutoutUrl: "/images/fitting/cutout-hn-02.png",
    skus: ["HN-02"],
    stylingTip:
      "Мягкий волан по вырезу и перламутровые пуговицы аккуратно садятся по плечам без лишнего объёма.",
  },
  {
    id: "fit-hn-03",
    kind: "solo",
    title: "Шоколадная базовая майка в рубчик",
    mood: "Блузы и лонгсливы",
    imageUrl: "/images/fitting/hn-03.jpg",
    cutoutUrl: "/images/fitting/cutout-hn-03.png",
    skus: ["HN-03"],
    stylingTip:
      "Плотный трикотаж в рубчик держит форму и легко сочетается с любыми широкими брюками или курткой.",
  },
  {
    id: "fit-hn-04",
    kind: "solo",
    title: "Шоколадный кардиган на пуговицах",
    mood: "Трикотаж",
    imageUrl: "/images/fitting/hn-04.jpg",
    cutoutUrl: "/images/fitting/cutout-hn-04.png",
    skus: ["HN-04"],
    stylingTip:
      "Укороченный крой с широкой резинкой по низу и манжетам идеально садится на высокую талию.",
  },
  {
    id: "fit-hn-05",
    kind: "solo",
    title: "Чёрные широкие джинсы с диагональным швом",
    mood: "Брюки",
    imageUrl: "/images/fitting/hn-05.jpg",
    cutoutUrl: "/images/fitting/cutout-hn-05.png",
    skus: ["HN-05"],
    stylingTip:
      "Высокая посадка и архитектурный диагональный шов из плотного чёрного денима визуально вытягивают силуэт.",
  },
  {
    id: "fit-hn-06",
    kind: "solo",
    title: "Графитовые широкие джинсы с ремнём",
    mood: "Брюки",
    imageUrl: "/images/products/pin-06.jpg",
    cutoutUrl: "/images/fitting/cutout-hn-06.png",
    skus: ["HN-06"],
    stylingTip:
      "Винтажная графитовая варка и комплектный чёрный кожаный ремень с матовой пряжкой акцентируют талию.",
  },
  {
    id: "fit-hn-07",
    kind: "solo",
    title: "Бежевые широкие брюки со складками",
    mood: "Брюки",
    imageUrl: "/images/products/pin-07.jpg",
    cutoutUrl: "/images/fitting/cutout-hn-07.png",
    skus: ["HN-07"],
    stylingTip:
      "Двойные защипы у талии и струящаяся костюмная вискоза создают вытянутую архитектурную вертикаль.",
  },
  {
    id: "fit-hn-08",
    kind: "solo",
    title: "Светло-голубые широкие джинсы",
    mood: "Брюки",
    imageUrl: "/images/products/pin-08.jpg",
    cutoutUrl: "/images/fitting/cutout-hn-08.png",
    skus: ["HN-08"],
    stylingTip:
      "Расслабленный прямой крой из светло-голубого винтажного денима — лёгкая база на каждый день.",
  },
  {
    id: "fit-hn-09",
    kind: "solo",
    title: "Молочная мини-юбка А-силуэта",
    mood: "Юбки",
    imageUrl: "/images/products/pin-09.jpg",
    cutoutUrl: "/images/fitting/cutout-hn-09.png",
    skus: ["HN-09"],
    stylingTip:
      "Чистый структурированный А-силуэт с высокой посадкой и аккуратной пуговицей в тон.",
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
 * - Clicking a garment dresses the mannequin in that garment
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
