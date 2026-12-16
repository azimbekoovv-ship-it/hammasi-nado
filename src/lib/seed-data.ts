import type { Product, QaEntry, SiteContent } from "@/types/store";

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brand_name: "Hammasi Nado",
  brand_short_name: "HN",
  season_label: "Капсула Ташкент 2026",
  hero_title: "Архитектура ткани для спокойного гардероба",
  hero_subtitle:
    "Современная одежда из узбекского хлопка, натурального льна и плотного шёлка. Пошив малыми сериями в нашем ташкентском ателье.",
  hero_cta_primary: "Смотреть каталог",
  hero_cta_secondary: "Подобрать размер",
  about_title: "Материалы, в которых легко дышать",
  about_body:
    "Каждое изделие Hammasi Nado собирается вручную в Ташкенте из локального длинноволокнистого хлопка, маргиланского шёлка и льна натурального кубового крашения. Мы убираем лишние детали, чтобы оставалась посадка и фактура.",
  phone: "+998 (71) 200-48-19",
  address: "Ташкент, ул. Тараса Шевченко, 24",
  working_hours: "Ежедневно с 10:00 до 20:00",
  telegram_handle: "@hammasinado_bot",
  ai_welcome:
    "Здравствуйте. Помогу с выбором размера в Hammasi Nado, расскажу о тканях, доставке по Узбекистану и наличии в шоуруме.",
};

const NOW = "2026-12-15T10:00:00.000Z";

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 1,
    sku: "HN-2601",
    name: "Тренч из льняного полотна индиго",
    category: "Верхняя одежда",
    priceUzs: 1890000,
    description:
      "Двубортный силуэт со спущенной линией плеча и широким поясом. Не утяжеляет посадку и держит чистую вертикаль при ходьбе.",
    fabric: "70% умягчённый лён, 30% узбекский хлопок",
    sizes: ["XS", "S", "M", "L"],
    imageUrl: "/images/product-indigo-coat.jpg",
    featured: true,
    inStock: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 2,
    sku: "HN-2602",
    name: "Структурная рубашка из небелёного хлопка",
    category: "Рубашки",
    priceUzs: 740000,
    description:
      "Свободный крой с накладным карманом и пуговицами из натурального рога. Носится самостоятельно или как верхний слой.",
    fabric: "100% плотный узбекский хлопок, 210 г/м²",
    sizes: ["XS", "S", "M", "L", "XL"],
    imageUrl: "/images/product-cotton-shirt.jpg",
    featured: false,
    inStock: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 3,
    sku: "HN-2603",
    name: "Шёлковое платье миди графит",
    category: "Платья",
    priceUzs: 1650000,
    description:
      "Струящийся матовый шёлк с аккуратной складкой у воротника-стойки и скрытой застёжкой на спине.",
    fabric: "100% маргиланский матовый шёлк",
    sizes: ["XS", "S", "M", "L"],
    imageUrl: "/images/product-silk-dress.jpg",
    featured: false,
    inStock: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 4,
    sku: "HN-2604",
    name: "Широкие брюки со складками из лёгкой шерсти",
    category: "Брюки",
    priceUzs: 980000,
    description:
      "Высокая посадка, глубокие защипы спереди и свободная прямая штанина. Комфортны в тёплую и прохладную погоду.",
    fabric: "82% тропическая шерсть, 18% вискоза",
    sizes: ["XS", "S", "M", "L", "XL"],
    imageUrl: "/images/product-wool-trousers.jpg",
    featured: false,
    inStock: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 5,
    sku: "HN-2605",
    name: "Стёганый чапан-жакет без воротника",
    category: "Верхняя одежда",
    priceUzs: 2150000,
    description:
      "Современное переосмысление традиционного узбекского чапана в сдержанной вертикальной стёжке и глубоком серо-индиговом оттенке.",
    fabric: "60% дикий шёлк, 40% хлопок, хлопковый утеплитель",
    sizes: ["S", "M", "L", "XL"],
    imageUrl: "/images/product-chapan-jacket.jpg",
    featured: false,
    inStock: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 6,
    sku: "HN-2606",
    name: "Тонкое трикотажное поло цвета ореха",
    category: "Трикотаж",
    priceUzs: 860000,
    description:
      "Гладкая вязка с открытым воротником без пуговиц и мягкой резинкой по низу рукавов.",
    fabric: "55% мериносовая шерсть, 45% органический хлопок",
    sizes: ["S", "M", "L", "XL"],
    imageUrl: "/images/product-knit-polo.jpg",
    featured: false,
    inStock: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
];

export const DEFAULT_QA_ENTRIES: QaEntry[] = [
  {
    id: 1,
    question: "Как работает доставка по Ташкенту и Узбекистану?",
    normalizedQuestion: "как работает доставка по ташкенту и узбекистану",
    answer:
      "По Ташкенту курьер доставляет заказ в день оформления за 35 000 сум, а при сумме заказа от 1 500 000 сум доставка бесплатна. В Самарканд, Бухару, Наманган и другие регионы отправляем службой BTS за 1–2 рабочих дня (55 000 сум).",
    keywords: "доставка,курьер,ташкент,узбекистан,регионы,bts,сколько стоит доставка",
    source: "admin",
    isApproved: true,
    hits: 14,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 2,
    question: "Какие способы оплаты вы принимаете?",
    normalizedQuestion: "какие способы оплаты вы принимаете",
    answer:
      "Оплатить заказ можно через Payme, Click, Uzum Bank, картами Uzcard и Humo, а также наличными курьеру или в нашем шоуруме в Ташкенте.",
    keywords: "оплата,payme,click,uzcard,humo,наличные,карта,рассрочка",
    source: "admin",
    isApproved: true,
    hits: 9,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 3,
    question: "Где находится ваш шоурум и как к вам добраться?",
    normalizedQuestion: "где находится ваш шоурум и как к вам добраться",
    answer:
      "Шоурум Hammasi Nado (HN) расположен по адресу: Ташкент, ул. Тараса Шевченко, 24 (ориентир — рядом с метро Минг Урик). Работаем ежедневно с 10:00 до 20:00. Телефон для записи на примерку: +998 (71) 200-48-19.",
    keywords: "адрес,шоурум,магазин,ташкент,график,часы работы,примерка,метро",
    source: "admin",
    isApproved: true,
    hits: 11,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 4,
    question: "Можно ли обменять или вернуть вещь?",
    normalizedQuestion: "можно ли обменять или вернуть вещь",
    answer:
      "Да, обмен размера или возврат возможен в течение 14 дней с момента покупки при сохранении бирок и товарного вида. Для оформления напишите нам в чат или позвоните по номеру +998 (71) 200-48-19.",
    keywords: "возврат,обмен,не подошел размер,вернуть,гарантия",
    source: "admin",
    isApproved: true,
    hits: 6,
    createdAt: NOW,
    updatedAt: NOW,
  },
];

export const PRODUCT_CATEGORIES = [
  "Все",
  "Верхняя одежда",
  "Рубашки",
  "Платья",
  "Брюки",
  "Трикотаж",
] as const;
