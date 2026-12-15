# PROJECT_STATE — Состояние и контекст проекта NAQSH Atelier

> Файл персистентного состояния проекта. Используется как точка сохранения перед `/compact` и для быстрого восстановления контекста.

## Текущий статус
- **Статус**: Все 6 этапов `TASKS.md` выполнены, протестированы и загружены в GitHub.
- **Папка проекта**: `c:\Users\azimb\OneDrive\Desktop\Проекты\1\naqsh-atelier`
- **GitHub репозиторий**: `https://github.com/azimbekoovv-ship-it/naqsh-atelier` (аккаунт `azimbekoovv-ship-it`, ветка `main`)
- **Локальные скиллы**:
  - `.agents/skills/unslop` (`heydamir/unslop`)
  - `.agents/skills/frontend-design` (`anthropics/skills/frontend-design`)

## Проверка качества (все пройдены)
- `npm run typecheck` (`tsc --noEmit`) — 0 ошибок
- `npm run lint` (`eslint .`) — 0 ошибок, 0 предупреждений
- `npm run build` (`next build`, Next.js 16.5.1 Turbopack) — успешная сборка всех 15 маршрутов
- `npm run test:e2e` (`playwright test`, Chromium) — **5/5 пройдено**

## Ключевые маршруты и файлы
- `/` — Витрина магазина одежды (`src/components/StorefrontClient.tsx`, Hero GSAP, Каталог UZS, Лукбук GSAP ScrollTrigger, Форма обратной связи `+998`, Фиксированный ИИ-ассистент снизу справа)
- `/admin` — Админ-панель (`src/components/AdminDashboard.tsx`, пароль по умолчанию `naqsh-admin-2026`): Контент сайта, Товары, База знаний Q&A, Сообщения пользователей (редактирование и удаление), Обратная связь
- `/tma` — Telegram Mini App (`src/components/TelegramMiniAppShell.tsx`)
- `/api/assistant` — Knowledge-Base-First движок (`src/lib/qa-matcher.ts` -> `src/lib/ai-client.ts` на `gemini-3.1-flash-lite` / Groq -> автозапись в `qa_entries` и `chat_messages`)
- `/api/feedback` — Сохранение обратной связи в БД админки + отправка в Telegram-бот (`src/lib/telegram.ts`)
- `/api/telegram/validate`, `/api/telegram/webhook` — HMAC-SHA256 проверка `initData` и webhook бота
- `src/db/schema.ts`, `src/db/index.ts`, `scripts/neon-setup.ps1` — Drizzle ORM схема и провижининг Neon через `neonctl` CLI

## Что нужно заполнить в `.env.local` для продакшена
1. Выполнить `npm run neon:setup` (авторизует `neonctl`, создаст Neon-проект, пропишет `DATABASE_URL` в `.env.local`, выполнит `db:push` и `db:seed`).
2. Добавить `GEMINI_API_KEY` (для `gemini-3.1-flash-lite`) и/или `GROQ_API_KEY`.
3. Добавить `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ADMIN_CHAT_ID` и `NEXT_PUBLIC_APP_URL` (пошагово в `TELEGRAM_SETUP.md`).

## Журнал коммитов
- Stage 1 (`997952a`): документация, локальные скиллы (`unslop`, `frontend-design`), визуальная часть витрины и студийные фото
- Stage 2 (`0dd85de`): Neon PostgreSQL Drizzle схема, `neon-setup.ps1` CLI, репозиторий и API витрины/контента/товаров
- Stage 3 (`0b26dc1`): ИИ-ассистент (KB-first -> Gemini 3.1 Flash Lite / Groq -> автозапись в БД) и API Q&A/сообщений
- Stage 4 (`4e53ca2`): Админ-панель (контент, товары, Q&A, редактирование/удаление сообщений пользователей, обратная связь)
- Stage 5 (`305e3e9`): Telegram Mini App (`/tma`), HMAC-валидация, webhook и документация `TELEGRAM_SETUP.md`
- Stage 6 (текущий): Playwright E2E-тесты, фиксы ESLint 9 / React 19, полировка Hero и Admin, `README.md`
