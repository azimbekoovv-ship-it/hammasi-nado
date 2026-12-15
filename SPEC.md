# SPEC — Техническая спецификация NAQSH Atelier

## 1. Стек технологий
- **Фреймворк**: Next.js 16 (App Router, React 19, TypeScript 5)
- **Стилизация**: Tailwind CSS v4 + CSS custom properties (4px-сетка, минеральная известняковая палитра)
- **Анимации**: `motion` (`motion/react`) для UI-переходов, модальных окон, корзины и виджета чата + `gsap` (`ScrollTrigger`) для хореографии hero-сцены и редакционного лукбука
- **Иконки**: `lucide-react` (16–18px, `strokeWidth={1.5}`)
- **База данных**: Neon PostgreSQL (`@neondatabase/serverless`, `drizzle-orm`, `drizzle-kit`), управление через Neon CLI (`npx neonctl`)
- **ИИ-ассистент**: `@google/genai` (модель `gemini-3.1-flash-lite` через Interactions API) + опциональный/резервный провайдер **Groq** (`https://api.groq.com/openai/v1/chat/completions`)
- **Telegram**: Telegram Bot API + Telegram Mini App WebApp SDK (HMAC-SHA256 верификация `initData`, webhook `/api/telegram/webhook`)
- **Тестирование и качество**: ESLint, TypeScript (`tsc --noEmit`), Playwright E2E (`@playwright/test`)

## 2. Дизайн-система (по скиллам `unslop` и `frontend-design`)

### 2.1. Пять строк направления (Unslop Direction)
- **Product**: Интернет-бутик современной одежды ташкентского ателье NAQSH с ИИ-консультантом по подбору образов и админ-панелью управления витриной и базой знаний.
- **Character**: Сдержанный, тактильный, архитектурный.
- **World**: Светлая примерочная из известкового камня, небелёный узбекский хлопок, натуральный кубовый индиго и тёмный орех.
- **Moments**: Полноэкранная студийная сцена коллекции в hero-блоке и предметная фотосъёмка изделий в асимметричном каталоге + живой слайд-овер примерки и виджет ИИ-консультанта.
- **Signature**: Минималистичный артикул-строчка изделия (`NQ-2601` в `tabular-nums` моноширинном шрифте) с точкой статуса наличия.

### 2.2. Цветовая палитра (4–6 именованных токенов)
- `--bg-page`: `#F6F7F8` (известковый камень, фон страниц)
- `--bg-surface`: `#FFFFFF` (карточки, панели, модалки)
- `--bg-raised`: `#EBEEF1` (активные строки, инпуты, вторичные кнопки)
- `--ink-primary`: `#14181F` (основной текст, primary кнопки)
- `--ink-secondary`: `#4B5360` (вторичный текст, описания)
- `--ink-muted`: `#6C7482` (мета-данные, иконки, подписи)
- `--accent-indigo`: `#1E3A5F` (натуральный индиго — единственный акцент, контраст с белым > 10:1)
- `--hairline`: `rgba(20, 24, 31, 0.08)`

### 2.3. Типографика
- **Display (только заголовки H1–H2)**: `Cormorant Garamond` (400, 500, без курсива)
- **Interface & Body**: `Manrope` (400, 500, редкий 600; sentence case; `tabular-nums` для цен в `сум`)
- **Mono (артикулы, метрики админки)**: `JetBrains Mono` (400)

### 2.4. Правила форматирования Узбекистана
- **Цены**: целочисленное хранение в БД (`price_uzs INTEGER`), форматирование `1 490 000 сум` (`Intl.NumberFormat('ru-RU')` + ` сум`).
- **Телефоны**: маска и валидация `^\+998\s?\(?\d{2}\)?\s?\d{3}[-\s]?\d{2}[-\s]?\d{2}$`, отображение `+998 (71) 200-48-19`.

## 3. Схема базы данных (Neon PostgreSQL / Drizzle ORM)

### `site_content`
| Поле | Тип | Описание |
|---|---|---|
| `key` | `text PK` | Ключ блока (`hero_title`, `hero_subtitle`, `season_label`, `about_title`, `about_body`, `phone`, `address`, `working_hours`, `telegram_handle`, `ai_welcome`) |
| `value` | `text NOT NULL` | Текстовое значение |
| `updated_at` | `timestamp` | Время обновления |

### `products`
| Поле | Тип | Описание |
|---|---|---|
| `id` | `serial PK` | ID товара |
| `sku` | `text UNIQUE NOT NULL` | Артикул (`NQ-2601`) |
| `name` | `text NOT NULL` | Название изделия |
| `category` | `text NOT NULL` | Категория (`Верхняя одежда`, `Рубашки`, `Платья`, `Брюки`, `Трикотаж`) |
| `price_uzs` | `integer NOT NULL` | Цена в узбекских сумах |
| `description` | `text NOT NULL` | Описание кроя |
| `fabric` | `text NOT NULL` | Состав ткани |
| `sizes` | `text[] / jsonb` | Доступные размеры (`["XS","S","M","L","XL"]`) |
| `image_url` | `text NOT NULL` | Путь к фото (`/images/...`) |
| `featured` | `boolean DEFAULT false` | Выделенная карточка (2 колонки) |
| `in_stock` | `boolean DEFAULT true` | Наличие |
| `created_at` / `updated_at` | `timestamp` | Метаданные |

### `qa_entries` (База знаний ассистента)
| Поле | Тип | Описание |
|---|---|---|
| `id` | `serial PK` | ID записи |
| `question` | `text NOT NULL` | Вопрос пользователя |
| `normalized_question` | `text NOT NULL` | Нормализованный текст для поиска |
| `answer` | `text NOT NULL` | Ответ ассистента / администратора |
| `keywords` | `text DEFAULT ''` | Ключевые слова через запятую |
| `source` | `text NOT NULL` | `'admin'` или `'ai'` |
| `is_approved` | `boolean DEFAULT true` | Активность ответа в поиске |
| `hits` | `integer DEFAULT 0` | Счётчик выдач |
| `created_at` / `updated_at` | `timestamp` | Метаданные |

### `chat_messages` (Журнал сообщений пользователей)
| Поле | Тип | Описание |
|---|---|---|
| `id` | `serial PK` | ID сообщения |
| `session_id` | `text NOT NULL` | ID сессии чата |
| `user_message` | `text NOT NULL` | Сообщение пользователя (редактируемое в админке) |
| `assistant_reply` | `text NOT NULL` | Ответ ассистента (редактируемый в админке) |
| `source` | `text NOT NULL` | `'knowledge_base'` | `'gemini'` | `'groq'` | `'fallback'` |
| `qa_entry_id` | `integer NULL` | Ссылка на `qa_entries.id` |
| `created_at` / `updated_at` | `timestamp` | Метаданные |

### `feedback_submissions` (Обратная связь и заявки)
| Поле | Тип | Описание |
|---|---|---|
| `id` | `serial PK` | ID заявки |
| `name` | `text NOT NULL` | Имя клиента |
| `phone` | `text NOT NULL` | Телефон (`+998 ...`) |
| `message` | `text NOT NULL` | Сообщение или состав заказа |
| `channel` | `text DEFAULT 'web'` | `'web'` или `'telegram_mini_app'` |
| `telegram_user_id` | `text NULL` | ID пользователя Telegram (если из TMA) |
| `telegram_sent` | `boolean DEFAULT false` | Отправлено ли в Telegram-бот |
| `status` | `text DEFAULT 'new'` | `'new'`, `'in_progress'`, `'done'` |
| `created_at` | `timestamp` | Дата создания |

## 4. API-маршруты
- `GET /api/storefront` — контент сайта + активные товары
- `GET/POST /api/products`, `PATCH/DELETE /api/products/[id]` — управление товарами
- `GET/PATCH /api/content` — чтение и обновление текстового контента витрины
- `POST /api/assistant` — логика ИИ-ассистента (1. Поиск в `qa_entries` -> 2. При промахе вызов `gemini-3.1-flash-lite` / Groq -> 3. Запись новой пары в `qa_entries` и лога в `chat_messages`)
- `GET/POST /api/qa`, `PATCH/DELETE /api/qa/[id]` — CRUD базы знаний Q&A
- `GET /api/messages`, `PATCH/DELETE /api/messages/[id]` — просмотр, редактирование и удаление сообщений пользователей
- `GET/POST /api/feedback`, `PATCH/DELETE /api/feedback/[id]` — обратная связь + автоматическая отправка в Telegram Bot API
- `POST /api/telegram/validate` — верификация `initData` от Telegram Mini App
- `POST /api/telegram/webhook` — обработчик входящих апдейтов Telegram-бота (кнопка запуска WebApp)
- `POST /api/admin/auth`, `DELETE /api/admin/auth`, `GET /api/admin/auth` — авторизация админ-панели

## 5. Работа с хранилищем (Neon CLI + отказоустойчивый локальный режим)
- Основной режим: `DATABASE_URL` из Neon (полученный через `npx neonctl connection-string`), ленивая инициализация `getDb()` без top-level `neon()` (безопасно для `next build`).
- Скрипты Neon CLI: `npm run db:push`, `npm run db:seed`, `scripts/neon-setup.ps1` для создания проекта/базы через `neonctl`.
- Режим локальной разработки и E2E-тестов без `DATABASE_URL`: автоматический файловый адаптер `.data/local-store.json` с той же схемой и полной CRUD-персистентностью, чтобы сборка и Playwright-тесты работали стабильно даже до подключения живого Neon-ключа.

## 6. Протокол контекста (200k токенов)
- После каждого этапа обновляется файл `PROJECT_STATE.md` с точным статусом задач, архитектурой, переменными окружения, коммитами и следующими шагами. При приближении к 200k токенов важное фиксируется в `PROJECT_STATE.md`, после чего рекомендуется выполнить `/compact`.
