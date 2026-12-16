import crypto from "node:crypto";

export interface TelegramSendResult {
  sent: boolean;
  reason?: string;
}

/**
 * Sends a notification message via the same Telegram bot that powers the Telegram Mini App.
 */
export async function sendTelegramFeedbackNotification(payload: {
  id: number;
  name: string;
  phone: string;
  message: string;
  channel: "web" | "telegram_mini_app";
  telegramUserId?: string | null;
}): Promise<TelegramSendResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();

  if (!token || !chatId) {
    return {
      sent: false,
      reason: "TELEGRAM_BOT_TOKEN or TELEGRAM_ADMIN_CHAT_ID not configured",
    };
  }

  const channelLabel =
    payload.channel === "telegram_mini_app"
      ? "Telegram Mini App"
      : "Сайт Hammasi Nado (HN)";

  const text = [
    `Новое обращение #${payload.id} (${channelLabel})`,
    `Имя: ${payload.name}`,
    `Телефон: ${payload.phone}`,
    payload.telegramUserId ? `Telegram ID: ${payload.telegramUserId}` : null,
    ``,
    `Сообщение:`,
    payload.message,
  ]
    .filter((line) => line !== null)
    .join("\n");

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      console.error("Telegram sendMessage failed:", res.status, errText);
      return { sent: false, reason: `HTTP ${res.status}` };
    }

    return { sent: true };
  } catch (err) {
    console.error("Telegram sendMessage exception:", err);
    return { sent: false, reason: "network_error" };
  }
}

export interface ValidatedTelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
}

/**
 * Cryptographically verifies Telegram Mini App `initData` using HMAC-SHA256
 * per official Telegram WebApp documentation.
 */
export function validateTelegramInitData(initData: string): {
  valid: boolean;
  user?: ValidatedTelegramUser;
  reason?: string;
} {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!initData) {
    return { valid: false, reason: "empty_init_data" };
  }

  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) {
    return { valid: false, reason: "missing_hash" };
  }

  if (!token) {
    // Allow non-secret parse preview in local dev when bot token isn't configured
    const rawUser = params.get("user");
    try {
      const user = rawUser
        ? (JSON.parse(rawUser) as ValidatedTelegramUser)
        : undefined;
      return { valid: false, user, reason: "bot_token_not_configured" };
    } catch {
      return { valid: false, reason: "bot_token_not_configured" };
    }
  }

  const dataCheckPairs: string[] = [];
  params.forEach((value, key) => {
    if (key !== "hash") {
      dataCheckPairs.push(`${key}=${value}`);
    }
  });
  dataCheckPairs.sort();
  const dataCheckString = dataCheckPairs.join("\n");

  const secretKey = crypto
    .createHmac("sha256", "WebAppData")
    .update(token)
    .digest();

  const computedHash = crypto
    .createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest("hex");

  try {
    const matches = crypto.timingSafeEqual(
      Buffer.from(computedHash, "hex"),
      Buffer.from(hash, "hex")
    );
    if (!matches) {
      return { valid: false, reason: "hash_mismatch" };
    }
  } catch {
    return { valid: false, reason: "invalid_hash_format" };
  }

  const rawUser = params.get("user");
  let user: ValidatedTelegramUser | undefined;
  if (rawUser) {
    try {
      user = JSON.parse(rawUser) as ValidatedTelegramUser;
    } catch {
      user = undefined;
    }
  }

  return { valid: true, user };
}

/**
 * Sends a Telegram bot reply with an inline WebApp launch button for /start.
 */
export async function sendTelegramMiniAppButton(
  chatId: number | string,
  appUrl: string
): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (!token) return false;

  const tmaUrl = `${appUrl.replace(/\/$/, "")}/tma`;
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: "Добро пожаловать в Hammasi Nado (HN) — магазин современной одежды в Ташкенте. Откройте каталог, подберите размер с ИИ-консультантом или оставьте обращение прямо в Telegram.",
      reply_markup: {
        inline_keyboard: [
          [
            {
              text: "Открыть магазин Hammasi Nado",
              web_app: { url: tmaUrl },
            },
          ],
        ],
      },
    }),
  });

  return res.ok;
}
