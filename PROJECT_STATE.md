# PROJECT_STATE — Состояние и контекст проекта NAQSH Atelier

> Файл персистентного состояния проекта. Обновляется после каждого крупного этапа. Используется для сохранения всех критичных решений перед выполнением `/compact` (при приближении к 200k токенов).

## Текущий статус
- **Активный этап**: Этап 1 — Настройка проекта, дизайн-система и визуальная часть витрины
- **Папка проекта**: `c:\Users\azimb\OneDrive\Desktop\Проекты\1\naqsh-atelier`
- **Локальные скиллы**:
  - `.agents/skills/unslop` (heydamir/unslop)
  - `.agents/skills/frontend-design` (anthropics/skills/frontend-design)

## Ключевые архитектурные решения
1. **Бренд**: NAQSH Atelier (Ташкент, ул. Тараса Шевченко, 24).
2. **Локализация Узбекистана**: все цены строго в узбекских сумах (`сум`, целочисленное хранение `priceUzs`), телефоны строго `+998 (XX) XXX-XX-XX`.
3. **Дизайн**: палитра известкового камня (`#F6F7F8`, `#FFFFFF`, `#EBEEF1`) + чернила (`#14181F`) + один акцент — натуральный индиго (`#1E3A5F`). Шрифты: `Cormorant Garamond` (display), `Manrope` (UI/body), `JetBrains Mono` (артикулы/метрики). Никаких градиентов, свечений, эмодзи и клише.
4. **Анимации**: `motion` (`motion/react`) + `gsap` (`ScrollTrigger`), единая кривая `cubic-bezier(0.22, 1, 0.36, 1)`.
5. **ИИ-ассистент**: Knowledge-Base-First (`qa_entries` -> при промахе `gemini-3.1-flash-lite` через `@google/genai` или Groq -> автозапись в `qa_entries` и `chat_messages`).
6. **База данных**: Neon Postgres (`@neondatabase/serverless` + `drizzle-orm`), управление через Neon CLI (`neonctl`). Для локальной разработки и E2E-тестов без `DATABASE_URL` работает прозрачный локальный адаптер `.data/local-store.json`.
7. **Telegram**: единый бот для уведомлений об обратной связи и для Telegram Mini App (`/tma`).

## Среда и интеграции
- GitHub CLI: авторизован аккаунт `azimbekoovv-ship-it` (проверим и подключим репозиторий после Этапа 1).
- Node.js: `v26.13.1` (на Windows используем `npm.cmd` / `npx.cmd` или `cmd /c` из-за ExecutionPolicy PowerShell).
- Внешние ключи в env на старте: не заданы (`DATABASE_URL`, `NEON_API_KEY`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ADMIN_CHAT_ID`) — настраиваются в `.env.local` по образцу `.env.example`.

## Журнал коммитов
- *(будет дополняться после каждого этапа)*
