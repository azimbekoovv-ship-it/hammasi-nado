import type { Product } from "@/types/store";

export type DollCategory = "top" | "bottom" | "outerwear" | "set" | "shoes";

export interface DollCategoryTab {
  id: DollCategory;
  label: string;
}

export const DOLL_CATEGORY_TABS: readonly DollCategoryTab[] = [
  { id: "top", label: "Верх" },
  { id: "bottom", label: "Низ" },
  { id: "outerwear", label: "Верхняя" },
  { id: "set", label: "Комплекты" },
  { id: "shoes", label: "Обувь" },
] as const;

export type TopCut =
  | "longsleeve"
  | "offshoulder"
  | "asymmetric"
  | "vest_shirt"
  | "cardigan_buttons"
  | "cardigan_polo"
  | "raglan"
  | "hoodie"
  | "peplum"
  | "choker_blouse"
  | "cowl_knit"
  | "draped_top"
  | "cutout_top";

export type BottomCut =
  | "wide_trousers"
  | "cargo_wide"
  | "straight_jeans"
  | "palazzo"
  | "midi_skirt"
  | "maxi_skirt"
  | "culottes"
  | "relaxed_fleece";

export type OuterwearCut =
  | "cropped_fur_jacket"
  | "long_fur_parka"
  | "contrast_bomber"
  | "fluffy_zip_cardigan";

export type ShoeCut = "tall_boots" | "ankle_boots" | "loafers" | "sneakers";

export interface TopVisualSpec {
  cut: TopCut;
  color: string;
  secondaryColor?: string;
  pattern?: "stripes" | "plaid" | "ribbed" | "none";
  beltColor?: string;
  buttonColor?: string;
}

export interface BottomVisualSpec {
  cut: BottomCut;
  color: string;
  beltColor?: string;
}

export interface OuterwearVisualSpec {
  cut: OuterwearCut;
  color: string;
  collarColor?: string;
  isLeather?: boolean;
  hasFurCollar?: boolean;
}

export interface ShoeVisualSpec {
  cut: ShoeCut;
  color: string;
  soleColor?: string;
}

export interface DollGarmentItem {
  id: string;
  sku: string;
  name: string;
  shortName: string;
  category: DollCategory;
  priceUzs: number;
  imageUrl?: string;
  swatchColor: string;
  product: Product | null; // null for styling-only footwear / standalone studio bottoms
  topVisual?: TopVisualSpec;
  bottomVisual?: BottomVisualSpec;
  outerwearVisual?: OuterwearVisualSpec;
  shoeVisual?: ShoeVisualSpec;
}

interface SkuDressMapping {
  category: Exclude<DollCategory, "shoes">;
  shortName: string;
  swatchColor: string;
  topVisual?: TopVisualSpec;
  bottomVisual?: BottomVisualSpec;
  outerwearVisual?: OuterwearVisualSpec;
}

const SKU_MAPPINGS: Record<string, SkuDressMapping> = {
  "HN-01": {
    category: "top",
    shortName: "Полосатый лонгслив",
    swatchColor: "#5C473B",
    topVisual: {
      cut: "longsleeve",
      color: "#5C473B",
      secondaryColor: "#E7DFD5",
      pattern: "stripes",
      beltColor: "#4A3228",
    },
  },
  "HN-02": {
    category: "top",
    shortName: "Светлый лонгслив с ремнём",
    swatchColor: "#EDE9E1",
    topVisual: {
      cut: "longsleeve",
      color: "#EDE9E1",
      secondaryColor: "#D6CFC3",
      pattern: "ribbed",
      beltColor: "#543B2E",
    },
  },
  "HN-03": {
    category: "set",
    shortName: "Молочный костюм с худи",
    swatchColor: "#E4E2DC",
    topVisual: {
      cut: "hoodie",
      color: "#E4E2DC",
      secondaryColor: "#CBC8C0",
    },
    bottomVisual: {
      cut: "relaxed_fleece",
      color: "#E0DED7",
    },
  },
  "HN-04": {
    category: "top",
    shortName: "Серая жилетка с рубашкой",
    swatchColor: "#8E9196",
    topVisual: {
      cut: "vest_shirt",
      color: "#8E9196",
      secondaryColor: "#F6F6F4",
      beltColor: "#262626",
      buttonColor: "#3D3F42",
    },
  },
  "HN-05": {
    category: "outerwear",
    shortName: "Чёрная кожаная куртка с мехом",
    swatchColor: "#171719",
    outerwearVisual: {
      cut: "cropped_fur_jacket",
      color: "#171719",
      collarColor: "#CBB89D",
      isLeather: true,
      hasFurCollar: true,
    },
  },
  "HN-06": {
    category: "outerwear",
    shortName: "Шоколадная куртка с мехом",
    swatchColor: "#3D2720",
    outerwearVisual: {
      cut: "cropped_fur_jacket",
      color: "#3D2720",
      collarColor: "#A6896E",
      isLeather: true,
      hasFurCollar: true,
    },
  },
  "HN-07": {
    category: "outerwear",
    shortName: "Удлинённая кожаная парка",
    swatchColor: "#422B22",
    outerwearVisual: {
      cut: "long_fur_parka",
      color: "#422B22",
      collarColor: "#2F1E18",
      isLeather: true,
      hasFurCollar: true,
    },
  },
  "HN-08": {
    category: "set",
    shortName: "Графитовый верх и юбка макси",
    swatchColor: "#3E4045",
    topVisual: {
      cut: "longsleeve",
      color: "#4B4E54",
    },
    bottomVisual: {
      cut: "maxi_skirt",
      color: "#1A1A1C",
    },
  },
  "HN-09": {
    category: "outerwear",
    shortName: "Кожаный бомбер эспрессо",
    swatchColor: "#36251F",
    outerwearVisual: {
      cut: "contrast_bomber",
      color: "#36251F",
      collarColor: "#EAE3D8",
      isLeather: true,
      hasFurCollar: false,
    },
  },
  "HN-10": {
    category: "top",
    shortName: "Бежевый вязаный кардиган",
    swatchColor: "#C8B69E",
    topVisual: {
      cut: "cardigan_buttons",
      color: "#C8B69E",
      secondaryColor: "#B39F85",
      pattern: "ribbed",
      buttonColor: "#4A3628",
    },
  },
  "HN-11": {
    category: "outerwear",
    shortName: "Серый пушистый кардиган",
    swatchColor: "#9A9C9F",
    outerwearVisual: {
      cut: "fluffy_zip_cardigan",
      color: "#9A9C9F",
      collarColor: "#84868A",
      isLeather: false,
      hasFurCollar: false,
    },
  },
  "HN-12": {
    category: "set",
    shortName: "Чёрный комплект с баской",
    swatchColor: "#161618",
    topVisual: {
      cut: "peplum",
      color: "#18181A",
      beltColor: "#6B4229",
    },
    bottomVisual: {
      cut: "midi_skirt",
      color: "#141416",
    },
  },
  "HN-13": {
    category: "top",
    shortName: "Молочный кардиган-поло",
    swatchColor: "#EFECE4",
    topVisual: {
      cut: "cardigan_polo",
      color: "#EFECE4",
      secondaryColor: "#DDD8CC",
      buttonColor: "#2C2826",
    },
  },
  "HN-14": {
    category: "top",
    shortName: "Свитшот-реглан эспрессо",
    swatchColor: "#4C342B",
    topVisual: {
      cut: "raglan",
      color: "#EFECE5",
      secondaryColor: "#4C342B",
    },
  },
  "HN-15": {
    category: "bottom",
    shortName: "Чёрные брюки палаццо",
    swatchColor: "#19191B",
    bottomVisual: {
      cut: "palazzo",
      color: "#19191B",
    },
  },
  "HN-16": {
    category: "top",
    shortName: "Оливковый джемпер",
    swatchColor: "#646850",
    topVisual: {
      cut: "longsleeve",
      color: "#646850",
      pattern: "ribbed",
    },
  },
  "HN-17": {
    category: "top",
    shortName: "Кремовый топ с драпировкой",
    swatchColor: "#F2ECE0",
    topVisual: {
      cut: "draped_top",
      color: "#F2ECE0",
      secondaryColor: "#DFD7C8",
    },
  },
  "HN-18": {
    category: "top",
    shortName: "Оливковая блуза с открытыми плечами",
    swatchColor: "#5E6348",
    topVisual: {
      cut: "offshoulder",
      color: "#5E6348",
      secondaryColor: "#4C513A",
    },
  },
  "HN-19": {
    category: "set",
    shortName: "Песочный комплект с кюлотами",
    swatchColor: "#C5B9A3",
    topVisual: {
      cut: "cowl_knit",
      color: "#C5B9A3",
    },
    bottomVisual: {
      cut: "culottes",
      color: "#B4A68E",
      beltColor: "#6F5A46",
    },
  },
  "HN-20": {
    category: "top",
    shortName: "Белый лонгслив открытые плечи",
    swatchColor: "#F7F6F2",
    topVisual: {
      cut: "offshoulder",
      color: "#F7F6F2",
      secondaryColor: "#E5E2DA",
    },
  },
  "HN-21": {
    category: "set",
    shortName: "Чёрный сет с чокером",
    swatchColor: "#141416",
    topVisual: {
      cut: "choker_blouse",
      color: "#18181B",
    },
    bottomVisual: {
      cut: "palazzo",
      color: "#121214",
    },
  },
  "HN-22": {
    category: "set",
    shortName: "Чёрный комплект с вырезом",
    swatchColor: "#1D1D20",
    topVisual: {
      cut: "cutout_top",
      color: "#1F1F22",
    },
    bottomVisual: {
      cut: "wide_trousers",
      color: "#19191C",
    },
  },
  "HN-23": {
    category: "top",
    shortName: "Белая асимметричная рубашка",
    swatchColor: "#F8F8F6",
    topVisual: {
      cut: "asymmetric",
      color: "#F8F8F6",
      beltColor: "#1B1B1D",
    },
  },
  "HN-24": {
    category: "top",
    shortName: "Синяя блуза в клетку",
    swatchColor: "#233046",
    topVisual: {
      cut: "offshoulder",
      color: "#233046",
      secondaryColor: "#4C6082",
      pattern: "plaid",
    },
  },
};

/**
 * Extra matching studio bottoms so customers can mix & match any top with
 * trousers, jeans, cargo pants, or a skirt on the doll.
 */
const STUDIO_EXTRA_BOTTOMS: DollGarmentItem[] = [
  {
    id: "studio-bottom-beige-cargo",
    sku: "HN-B1",
    name: "Бежевые широкие карго",
    shortName: "Бежевые карго",
    category: "bottom",
    priceUzs: 460000,
    swatchColor: "#C5B49A",
    imageUrl: "/images/products/hn-01.jpg",
    product: null,
    bottomVisual: {
      cut: "cargo_wide",
      color: "#C5B49A",
      beltColor: "#4A3228",
    },
  },
  {
    id: "studio-bottom-choco-wide",
    sku: "HN-B2",
    name: "Шоколадные прямые брюки",
    shortName: "Шоколадные брюки",
    category: "bottom",
    priceUzs: 490000,
    swatchColor: "#3E2C24",
    imageUrl: "/images/products/hn-02.jpg",
    product: null,
    bottomVisual: {
      cut: "wide_trousers",
      color: "#3E2C24",
    },
  },
  {
    id: "studio-bottom-denim",
    sku: "HN-B3",
    name: "Прямые голубые джинсы",
    shortName: "Прямые джинсы",
    category: "bottom",
    priceUzs: 520000,
    swatchColor: "#5C7594",
    imageUrl: "/images/products/hn-04.jpg",
    product: null,
    bottomVisual: {
      cut: "straight_jeans",
      color: "#5C7594",
      beltColor: "#222224",
    },
  },
  {
    id: "studio-bottom-grey-wide",
    sku: "HN-B4",
    name: "Графитовые широкие брюки",
    shortName: "Графитовые брюки",
    category: "bottom",
    priceUzs: 480000,
    swatchColor: "#3D4044",
    imageUrl: "/images/products/hn-05.jpg",
    product: null,
    bottomVisual: {
      cut: "wide_trousers",
      color: "#3D4044",
    },
  },
  {
    id: "studio-bottom-midi-skirt",
    sku: "HN-B5",
    name: "Чёрная прямая юбка миди",
    shortName: "Юбка миди",
    category: "bottom",
    priceUzs: 410000,
    swatchColor: "#19191C",
    imageUrl: "/images/products/hn-12.jpg",
    product: null,
    bottomVisual: {
      cut: "midi_skirt",
      color: "#19191C",
    },
  },
];

/**
 * Curated minimal footwear items so customers can complete the look on the doll.
 */
export const STUDIO_SHOES: DollGarmentItem[] = [
  {
    id: "shoe-tall-boots",
    sku: "HN-S1",
    name: "Чёрные кожаные сапоги",
    shortName: "Кожаные сапоги",
    category: "shoes",
    priceUzs: 0,
    swatchColor: "#141416",
    product: null,
    shoeVisual: {
      cut: "tall_boots",
      color: "#161618",
      soleColor: "#0A0A0B",
    },
  },
  {
    id: "shoe-ankle-boots",
    sku: "HN-S2",
    name: "Ботильоны бордо",
    shortName: "Ботильоны бордо",
    category: "shoes",
    priceUzs: 0,
    swatchColor: "#5B1924",
    product: null,
    shoeVisual: {
      cut: "ankle_boots",
      color: "#5B1924",
      soleColor: "#1A0D10",
    },
  },
  {
    id: "shoe-loafers",
    sku: "HN-S3",
    name: "Шоколадные лоферы",
    shortName: "Лоферы",
    category: "shoes",
    priceUzs: 0,
    swatchColor: "#3E2921",
    product: null,
    shoeVisual: {
      cut: "loafers",
      color: "#3E2921",
      soleColor: "#1D1410",
    },
  },
  {
    id: "shoe-sneakers",
    sku: "HN-S4",
    name: "Молочные кеды",
    shortName: "Молочные кеды",
    category: "shoes",
    priceUzs: 0,
    swatchColor: "#ECEAE3",
    product: null,
    shoeVisual: {
      cut: "sneakers",
      color: "#F0EEE8",
      soleColor: "#D6D2C9",
    },
  },
];

function fallbackCategoryFromProduct(
  product: Product
): Exclude<DollCategory, "shoes"> {
  if (product.category === "Верхняя одежда") return "outerwear";
  if (product.category === "Брюки") return "bottom";
  if (product.category === "Костюмы и комплекты") return "set";
  return "top";
}

export function buildDollWardrobe(products: Product[]): DollGarmentItem[] {
  const fromCatalog: DollGarmentItem[] = products.map((product) => {
    const mapped = SKU_MAPPINGS[product.sku];
    if (mapped) {
      return {
        id: `prod-${product.id}`,
        sku: product.sku,
        name: product.name,
        shortName: mapped.shortName,
        category: mapped.category,
        priceUzs: product.priceUzs,
        imageUrl: product.imageUrl,
        swatchColor: mapped.swatchColor,
        product,
        topVisual: mapped.topVisual,
        bottomVisual: mapped.bottomVisual,
        outerwearVisual: mapped.outerwearVisual,
      };
    }

    const cat = fallbackCategoryFromProduct(product);
    return {
      id: `prod-${product.id}`,
      sku: product.sku,
      name: product.name,
      shortName: product.name,
      category: cat,
      priceUzs: product.priceUzs,
      imageUrl: product.imageUrl,
      swatchColor: "#262628",
      product,
      topVisual:
        cat === "top" || cat === "set"
          ? { cut: "longsleeve", color: "#262628" }
          : undefined,
      bottomVisual:
        cat === "bottom" || cat === "set"
          ? { cut: "wide_trousers", color: "#1C1C1E" }
          : undefined,
      outerwearVisual:
        cat === "outerwear"
          ? { cut: "cropped_fur_jacket", color: "#1B1B1D", isLeather: true }
          : undefined,
    };
  });

  // Also link studio extra bottoms to HN-15 or keep them cleanly styled
  const linkedBottoms = STUDIO_EXTRA_BOTTOMS.map((item) => {
    const fallbackTrousers = products.find((p) => p.sku === "HN-15") ?? null;
    return {
      ...item,
      // Keep product null so cart only charges real catalog items unless chosen from real catalog
      product: item.sku === "HN-15" ? fallbackTrousers : null,
    };
  });

  return [...fromCatalog, ...linkedBottoms, ...STUDIO_SHOES];
}
