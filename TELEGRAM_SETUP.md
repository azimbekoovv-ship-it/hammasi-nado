# Настройка Telegram-бота и Telegram Mini App (NAQSH Atelier)

Один и тот же Telegram-бот используется одновременно для:
1. Запуска **Telegram Mini App** (`/tma`) по кнопке меню и команде `/start`.
2. Получения уведомлений обо всех **заявках обратной связи и заказах** с сайта и из Mini App.

## Шаг 1. Создайте бота в @BotFather
1. Откройте `@BotFather` в Telegram и выполните `/newbot`.
2. Сохраните полученный токен в `.env.local` в переменную `TELEGRAM_BOT_TOKEN`.
3. Укажите username бота в `NEXT_PUBLIC_TELEGRAM_BOT_USERNAME` (например, `naqsh_atelier_bot`).

## Шаг 2. Узнайте Chat ID администратора / группы менеджеров
1. Напишите вашему боту любое сообщение или добавьте его в группу шоурума.
2. Откройте `https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/getUpdates` и скопируйте `chat.id`.
3. Сохраните значение в `TELEGRAM_ADMIN_CHAT_ID` в `.env.local`.

## Шаг 3. Настройте Mini App и Webhook после публикации на HTTPS-домене
```bash
# Укажите ваш публичный HTTPS URL в NEXT_PUBLIC_APP_URL (например, https://naqsh-atelier.vercel.app)
curl -X POST "https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/setWebhook" \
  -H "Content-Type: application/json" \
  -d '{"url":"https://YOUR_DOMAIN/api/telegram/webhook"}'
```

В `@BotFather`:
- Выполните `/setmenubutton` → выберите бота → укажите URL `https://YOUR_DOMAIN/tma` и текст `Открыть NAQSH`.
- Выполните `/newapp` (опционально) → свяжите короткую ссылку Mini App с `https://YOUR_DOMAIN/tma`.

## Проверка работы
- Отправьте `/start` боту — он пришлёт кнопку `Открыть магазин NAQSH` с `web_app`.
- Отправьте форму обратной связи на сайте или оформите заказ в корзине — заявка сохранится в `/admin` (вкладка «Обратная связь») и мгновенно придёт в `TELEGRAM_ADMIN_CHAT_ID` от этого же бота.
