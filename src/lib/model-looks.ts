import type { Product } from "@/types/store";

export type FittingViewKind = "base" | "solo" | "outfit";

export type TurntableAngle = 0 | 90 | 180 | 270;

export interface ModelLook {
  id: string;
  kind: FittingViewKind;
  title: string;
  mood: string;
  imageUrl: string;
  /** Transparent full-body PNG cutout standing borderless on the 360° podium */
  cutoutUrl?: string;
  /** Real multi-angle 360° studio frames (0° front, 90° left, 180° back, 270° right) */
  angles?: Partial<Record<TurntableAngle, string>>;
  /** Real store SKUs worn in this photo (in visual layer order) */
  skus: string[];
  /** Short 1-line styling note for how the pieces work together */
  stylingTip: string;
  /** Optional labels for bonus preview pieces not yet added to catalog */
  bonusPieces?: string[];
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
    "Покрутите манекен мышкой на 360° и нажмите на любую вещь слева, чтобы сразу примерить её.",
};

/**
 * Single-garment try-on photos shot 1:1 on the exact approved base model
 * (tops paired with black base leggings + white short socks;
 * bottoms paired with black base camisole + white short socks).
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
      "Укороченная посадка подчёркивает линию талии. Переключите «Образ 1 / 2» сверху, чтобы увидеть куртку с брюками и джинсами.",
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
      "Мягкий волан и перламутровые пуговицы аккуратно садятся по плечам. Нажмите на бежевые брюки, чтобы собрать готовый образ.",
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
      "Плотный трикотаж в рубчик идеально держит форму и легко комбинируется с любым низом и верхней одеждой.",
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
      "Чёткий укороченный силуэт с широкой резинкой по низу — одинаково хорошо смотрится с мини-юбкой и широкими брюками.",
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
      "Высокая посадка и диагональный шов вытягивают силуэт. Добавьте бежевую куртку слева для готового городского образа.",
  },
] as const;

export const MODEL_LOOKS: readonly ModelLook[] = [
  {
    id: "look-01",
    kind: "outfit",
    title: "Серый кардиган и бежевые палаццо",
    mood: "Элегантный день",
    imageUrl: "/images/looks/look-01.jpg",
    skus: ["HN-02", "HN-07"],
    stylingTip:
      "Мягкий волан серого кардигана смягчает строгие защипы бежевых брюк со складками.",
  },
  {
    id: "look-02",
    kind: "outfit",
    title: "Бежевая куртка, майка и чёрный деним",
    mood: "Городской контраст",
    imageUrl: "/images/looks/look-02.jpg",
    skus: ["HN-01", "HN-03", "HN-05"],
    stylingTip:
      "Куртка нараспашку поверх шоколадной майки создаёт чёткую вертикаль с широкими чёрными джинсами.",
  },
  {
    id: "look-03",
    kind: "outfit",
    title: "Шоколадный кардиган и молочная мини",
    mood: "Собранный кэжуал",
    imageUrl: "/images/looks/look-03.jpg",
    skus: ["HN-04", "HN-09"],
    stylingTip:
      "Укороченный крой кардигана идеально садится на высокую талию молочной юбки А-силуэта.",
  },
  {
    id: "look-04",
    kind: "outfit",
    title: "Шоколадная майка и графитовый деним",
    mood: "Чистый минимализм",
    imageUrl: "/images/looks/look-04.jpg",
    skus: ["HN-03", "HN-06"],
    stylingTip:
      "Базовая майка в рубчик и графитовые джинсы с ремнём — идеальная основа на тёплый день или под жакет.",
  },
  {
    id: "look-05",
    kind: "outfit",
    title: "Застёгнутая куртка и голубые джинсы",
    mood: "Расслабленный город",
    imageUrl: "/images/looks/look-05.jpg",
    skus: ["HN-01", "HN-08"],
    stylingTip:
      "Та же бежевая куртка в застёгнутом виде работает как самостоятельный структурированный верх.",
  },
  {
    id: "look-06",
    kind: "outfit",
    title: "Шоколадный кардиган и бежевые брюки",
    mood: "Офис и встреча",
    imageUrl: "/images/looks/look-06.jpg",
    skus: ["HN-04", "HN-07"],
    stylingTip:
      "Второй способ носить шоколадный кардиган — с классическими бежевыми брюками со складками.",
  },
  {
    id: "look-07",
    kind: "outfit",
    title: "Полосатый свитшот и чёрные джинсы",
    mood: "Выходной ритм",
    imageUrl: "/images/looks/look-07.jpg",
    skus: ["HN-05"],
    bonusPieces: ["Бордово-молочный свитшот поло (скоро)"],
    stylingTip:
      "Чёрные широкие джинсы с диагональным швом легко сочетаются со свободным полосатым свитшотом.",
  },
  {
    id: "look-08",
    kind: "outfit",
    title: "Чёрный хенли и оливковая мини-юбка",
    mood: "Капсула предзаказа",
    imageUrl: "/images/looks/look-08.jpg",
    skus: [],
    bonusPieces: [
      "Чёрный вафельный лонгслив хенли (скоро)",
      "Оливковая мини-юбка с ремнём (скоро)",
    ],
    stylingTip:
      "Контраст фактурного чёрного трикотажа и плотного оливкового денима с ремнём.",
  },
] as const;

export const ALL_FITTING_VIEWS: readonly ModelLook[] = [
  BASE_MODEL_LOOK,
  ...SOLO_FITTING_LOOKS,
  ...MODEL_LOOKS,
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

export function getLooksContainingSku(sku: string): ModelLook[] {
  return MODEL_LOOKS.filter((look) => look.skus.includes(sku));
}

/**
 * Returns all available views for a product:
 * first its pixel-locked solo try-on on the base model (if available),
 * followed by all full outfit looks containing that SKU.
 */
export function getViewsForSku(sku: string): ModelLook[] {
  const solo = getSoloViewForSku(sku);
  const outfits = getLooksContainingSku(sku);
  return solo ? [solo, ...outfits] : outfits;
}

/**
 * Resolves the best real photo when a customer clicks a garment:
 * 1) Clicking the currently worn solo item again takes it off -> returns to BASE_MODEL_LOOK.
 * 2) If a styled pair look combines the clicked SKU with an already-worn SKU -> switches to that combo look.
 * 3) Otherwise prefers the pixel-locked solo try-on on the base model (or first outfit look if solo is pending).
 */
export function findBestLookForClick(
  clickedSku: string,
  currentLook: ModelLook
): ModelLook {
  const solo = getSoloViewForSku(clickedSku);
  const outfits = getLooksContainingSku(clickedSku);

  // Clicking the exact same solo item again removes it -> return to base model
  if (currentLook.kind === "solo" && currentLook.skus[0] === clickedSku) {
    return BASE_MODEL_LOOK;
  }

  // If another SKU is currently worn, check if a real paired outfit combines BOTH
  if (currentLook.skus.length > 0 && !currentLook.skus.includes(clickedSku)) {
    const comboMatch = outfits.find((look) =>
      look.skus.some((s) => s !== clickedSku && currentLook.skus.includes(s))
    );
    if (comboMatch) return comboMatch;
  }

  // If starting from base model or switching items cleanly, prefer the pixel-locked solo try-on
  if (solo && currentLook.id !== solo.id) {
    return solo;
  }

  // Fallback to cycling outfit looks if no solo photo exists yet
  if (outfits.length > 0) {
    if (currentLook.skus.includes(clickedSku) && outfits.length > 1) {
      const idx = outfits.findIndex((l) => l.id === currentLook.id);
      return outfits[(idx + 1) % outfits.length];
    }
    return outfits[0];
  }

  return currentLook;
}
