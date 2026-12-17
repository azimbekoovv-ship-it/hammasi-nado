import type { Product } from "@/types/store";

export interface ModelLook {
  id: string;
  title: string;
  mood: string;
  imageUrl: string;
  /** Real store SKUs worn in this photo (in visual layer order) */
  skus: string[];
  /** Short 1-line styling note for how the pieces work together */
  stylingTip: string;
  /** Optional labels for bonus preview pieces not yet added to catalog */
  bonusPieces?: string[];
}

export const MODEL_LOOKS: readonly ModelLook[] = [
  {
    id: "look-01",
    title: "Серый кардиган и бежевые палаццо",
    mood: "Элегантный день",
    imageUrl: "/images/looks/look-01.jpg",
    skus: ["HN-02", "HN-07"],
    stylingTip:
      "Мягкий волан серого кардигана смягчает строгие защипы бежевых брюк со складками.",
  },
  {
    id: "look-02",
    title: "Бежевая куртка, майка и чёрный деним",
    mood: "Городской контраст",
    imageUrl: "/images/looks/look-02.jpg",
    skus: ["HN-01", "HN-03", "HN-05"],
    stylingTip:
      "Куртка нараспашку поверх шоколадной майки создаёт чёткую вертикаль с широкими чёрными джинсами.",
  },
  {
    id: "look-03",
    title: "Шоколадный кардиган и молочная мини",
    mood: "Собранный кэжуал",
    imageUrl: "/images/looks/look-03.jpg",
    skus: ["HN-04", "HN-09"],
    stylingTip:
      "Укороченный крой кардигана идеально садится на высокую талию молочной юбки А-силуэта.",
  },
  {
    id: "look-04",
    title: "Шоколадная майка и графитовый деним",
    mood: "Чистый минимализм",
    imageUrl: "/images/looks/look-04.jpg",
    skus: ["HN-03", "HN-06"],
    stylingTip:
      "Базовая майка в рубчик и графитовые джинсы с ремнём — идеальная основа на тёплый день или под жакет.",
  },
  {
    id: "look-05",
    title: "Застёгнутая куртка и голубые джинсы",
    mood: "Расслабленный город",
    imageUrl: "/images/looks/look-05.jpg",
    skus: ["HN-01", "HN-08"],
    stylingTip:
      "Та же бежевая куртка в застёгнутом виде работает как самостоятельный структурированный верх.",
  },
  {
    id: "look-06",
    title: "Шоколадный кардиган и бежевые брюки",
    mood: "Офис и встреча",
    imageUrl: "/images/looks/look-06.jpg",
    skus: ["HN-04", "HN-07"],
    stylingTip:
      "Второй способ носить шоколадный кардиган — с классическими бежевыми брюками со складками.",
  },
  {
    id: "look-07",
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

export function getLooksContainingSku(sku: string): ModelLook[] {
  return MODEL_LOOKS.filter((look) => look.skus.includes(sku));
}

/**
 * Finds the best real model look photo when a customer clicks a garment.
 * Prefers a look that combines the clicked SKU with any already-active SKU!
 */
export function findBestLookForClick(
  clickedSku: string,
  currentLook: ModelLook
): ModelLook {
  const candidates = getLooksContainingSku(clickedSku);
  if (candidates.length === 0) return currentLook;

  // Prefer a look containing BOTH the clicked SKU and at least one other SKU from current look
  const comboMatch = candidates.find(
    (look) =>
      look.id !== currentLook.id &&
      look.skus.some((s) => s !== clickedSku && currentLook.skus.includes(s))
  );
  if (comboMatch) return comboMatch;

  // If already viewing one look for this SKU and there is another look for the same SKU, cycle to it!
  if (currentLook.skus.includes(clickedSku) && candidates.length > 1) {
    const idx = candidates.findIndex((l) => l.id === currentLook.id);
    return candidates[(idx + 1) % candidates.length];
  }

  return candidates[0];
}
