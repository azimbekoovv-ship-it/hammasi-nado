import type { Product } from "@/types/store";

export type DollCategory = "top" | "bottom" | "outerwear" | "shoes";

export interface DollCategoryTab {
  id: DollCategory;
  label: string;
}

export const DOLL_CATEGORY_TABS: readonly DollCategoryTab[] = [
  { id: "top", label: "Верх" },
  { id: "bottom", label: "Низ" },
  { id: "outerwear", label: "Верхняя" },
  { id: "shoes", label: "Обувь" },
] as const;

export type TopCut =
  | "longsleeve"
  | "tank_top"
  | "ruffle_cardigan"
  | "cardigan_buttons"
  | "offshoulder"
  | "asymmetric"
  | "vest_shirt"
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
  | "mini_skirt"
  | "midi_skirt"
  | "maxi_skirt"
  | "culottes"
  | "relaxed_fleece";

export type OuterwearCut =
  | "utility_jacket"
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
  product: Product | null;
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
    category: "outerwear",
    shortName: "Бежевая куртка с карманами",
    swatchColor: "#C8B89E",
    outerwearVisual: {
      cut: "utility_jacket",
      color: "#C8B89E",
      collarColor: "#B7A68C",
      isLeather: false,
      hasFurCollar: false,
    },
  },
  "HN-02": {
    category: "top",
    shortName: "Серый кардиган с воланом",
    swatchColor: "#989A9F",
    topVisual: {
      cut: "ruffle_cardigan",
      color: "#989A9F",
      secondaryColor: "#85878C",
      pattern: "ribbed",
      buttonColor: "#F2EFE9",
    },
  },
  "HN-03": {
    category: "top",
    shortName: "Шоколадная майка в рубчик",
    swatchColor: "#4E342A",
    topVisual: {
      cut: "tank_top",
      color: "#4E342A",
      pattern: "ribbed",
    },
  },
  "HN-04": {
    category: "top",
    shortName: "Шоколадный кардиган",
    swatchColor: "#3A261E",
    topVisual: {
      cut: "cardigan_buttons",
      color: "#3A261E",
      secondaryColor: "#2C1C16",
      buttonColor: "#241611",
    },
  },
  "HN-05": {
    category: "bottom",
    shortName: "Чёрные широкие джинсы",
    swatchColor: "#222326",
    bottomVisual: {
      cut: "wide_trousers",
      color: "#222326",
    },
  },
  "HN-06": {
    category: "bottom",
    shortName: "Графитовые джинсы с ремнём",
    swatchColor: "#3D4045",
    bottomVisual: {
      cut: "wide_trousers",
      color: "#3D4045",
      beltColor: "#141416",
    },
  },
  "HN-07": {
    category: "bottom",
    shortName: "Бежевые брюки со складками",
    swatchColor: "#DDD3C1",
    bottomVisual: {
      cut: "palazzo",
      color: "#DDD3C1",
    },
  },
  "HN-08": {
    category: "bottom",
    shortName: "Светло-голубые джинсы",
    swatchColor: "#7593B5",
    bottomVisual: {
      cut: "straight_jeans",
      color: "#7593B5",
    },
  },
  "HN-09": {
    category: "bottom",
    shortName: "Молочная мини-юбка",
    swatchColor: "#F1ECE2",
    bottomVisual: {
      cut: "mini_skirt",
      color: "#F1ECE2",
    },
  },
};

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
  if (product.category === "Брюки" || product.category === "Юбки") {
    return "bottom";
  }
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
        cat === "top" ? { cut: "longsleeve", color: "#262628" } : undefined,
      bottomVisual:
        cat === "bottom"
          ? { cut: "wide_trousers", color: "#1C1C1E" }
          : undefined,
      outerwearVisual:
        cat === "outerwear"
          ? { cut: "utility_jacket", color: "#C8B89E" }
          : undefined,
    };
  });

  return [...fromCatalog, ...STUDIO_SHOES];
}
