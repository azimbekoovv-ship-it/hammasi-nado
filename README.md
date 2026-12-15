# NAQSH Atelier — Интернет-магазин одежды, ИИ-консультант, Админ-панель и Telegram Mini App

Современный интернет-бутик ташкентского ателье одежды с зафиксированным ИИ-консультантом (**Gemini 3.1 Flash Lite** / **Groq**), базой знаний Q&A, полноценной админ-панелью, базой данных **Neon PostgreSQL** и интеграцией **Telegram Mini App**.

Все цены отображаются в узбекских сумах (`сум`), номера телефонов — в формате Узбекистана (`+998 (XX) XXX-XX-XX`).

## Возможности
- **Витрина магазина (`/`)**: анимации на `motion` + `gsap` (`ScrollTrigger`), фильтрация по категориям, поиск по названию и артикулу (`NQ-26xx`), модальное окно выбора размера, выдвижная корзина с расчётом бесплатной доставки по Ташкенту.
- **Зафиксированный ИИ-ассистент (снизу справа)**:
  1. Сначала ищет подтверждённый ответ в базе знаний (`qa_entries`).
  2. Если ответа нет — отправляет вопрос в **Gemini 3.1 Flash Lite** (`@google/genai`) или **Groq**, выдаёт ответ и автоматически записывает пару «вопрос + ответ» в БД.
- **Админ-панель (`/admin`)**:
  - Редактирование контента сайта (hero, контакты, описание, приветствие ассистента).
  - Управление каталогом товаров (CRUD, цены в `сум`, наличие).
  - Управление базой знаний Q&A (добавление, редактирование, удаление).
  - Просмотр, **редактирование** и **удаление** сообщений пользователей из чата.
  - Просмотр и обработка заявок обратной связи.
- **Telegram Mini App (`/tma`) и единый бот**:
  - Адаптация под `Telegram.WebApp` SDK, валидация `initData` (HMAC-SHA256), webhook `/api/telegram/webhook`.
  - Обращения обратной связи с сайта и заказы из корзины сохраняются в админ-панели и дублируются в того же Telegram-бота.
- **Локальные скиллы**: `.agents/skills/unslop` и `.agents/skills/frontend-design`.

## Быстрый старт

```bash
npm install
cp .env.example .env.local
npm run dev
```

Откройте:
- Витрина: `http://localhost:3000`
- Админ-панель: `http://localhost:3000/admin` (пароль по умолчанию: `naqsh-admin-2026`, меняется через `ADMIN_PASSWORD`)
- Telegram Mini App: `http://localhost:3000/tma`

## Подключение Neon PostgreSQL через CLI

```bash
npm run neon:setup
```

Или вручную через `neonctl`:
```bash
npx neonctl auth
npx neonctl projects create --name naqsh-atelier --region-id aws-eu-central-1
npx neonctl connection-string --pooled
# запишите полученную строку в DATABASE_URL в .env.local
npm run db:push
npm run db:seed
```

## Настройка Telegram-бота и Mini App
Подробная инструкция в файле [TELEGRAM_SETUP.md](./TELEGRAM_SETUP.md).

## Проверка качества и тесты
```bash
npm run typecheck
npm run lint
npm run build
npm run test:e2e
```
