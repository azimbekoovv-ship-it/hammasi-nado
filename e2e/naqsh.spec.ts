import { expect, test } from "@playwright/test";

test.describe("NAQSH Atelier — Full E2E Suite", () => {
  test("1. Storefront renders Uzbek soum prices, +998 phone, filters, and cart", async ({
    page,
  }) => {
    await page.goto("/");

    // Wait for intro splash to finish or skip cleanly
    const splash = page.getByTestId("brand-intro-splash");
    if (await splash.isVisible().catch(() => false)) {
      await splash.click().catch(() => {});
      await splash.waitFor({ state: "hidden", timeout: 5_000 }).catch(() => {});
    }

    await expect(page.getByTestId("brand-full-name")).toHaveText("Hammasi Nado");
    await expect(page.getByTestId("brand-short-badge")).toHaveText("HN");
    await expect(page.getByTestId("hero-title")).toBeVisible();
    await expect(page.getByTestId("store-phone")).toContainText("+998");

    // Prices in Uzbek soums (сум)
    const coatPrice = page.getByTestId("product-price-HN-2601");
    await expect(coatPrice).toContainText("сум");
    await page.waitForTimeout(450);

    await page.screenshot({
      path: "test-results/storefront-monochrome-full.png",
      fullPage: true,
    });

    // Hover card and add item to cart, verify counter & total in сум
    await page.getByTestId("product-card-HN-2601").hover();
    await page.getByTestId("quick-add-HN-2601").click();
    await expect(page.getByTestId("cart-count")).toHaveText("1");
    await expect(page.getByTestId("cart-total")).toContainText("сум");

    // Close cart
    await page.getByRole("button", { name: "Закрыть корзину" }).click();
  });

  test("2. Fixed AI Assistant checks DB first, then calls AI and auto-saves to DB", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByTestId("ai-assistant-toggle").click();
    await expect(page.getByTestId("ai-assistant-panel")).toBeVisible();

    // Known DB question -> answered directly from Knowledge Base
    const input = page.getByTestId("ai-chat-input");
    await input.fill("Как работает доставка по Ташкенту и Узбекистану?");
    await page.getByTestId("ai-chat-send").click();

    await expect(page.getByTestId("reply-source-kb").first()).toBeVisible({
      timeout: 15_000,
    });

    // Brand-new unique question (distinct words so repeated test runs stay idempotent) -> agent responds & saves to DB
    const nonce = Math.random().toString(36).slice(2, 10);
    const uniqueQuestion = `Наличие капсулы эксклюзивныйарт${nonce} пошив${nonce}?`;
    await input.fill(uniqueQuestion);
    await page.getByTestId("ai-chat-send").click();

    await expect(page.getByTestId("reply-source-ai").first()).toBeVisible({
      timeout: 15_000,
    });

    // Asking the exact same question a second time -> served directly from DB!
    await input.fill(uniqueQuestion);
    await page.getByTestId("ai-chat-send").click();

    await expect(page.getByTestId("reply-source-kb")).toHaveCount(2, {
      timeout: 15_000,
    });
  });

  test("3. Feedback form submits with +998 format and saves for Admin + Telegram", async ({
    page,
  }) => {
    await page.goto("/");

    const form = page.getByTestId("feedback-form");
    await form.locator("#feedback-name").fill("Дильноза Тест");
    await form.locator("#feedback-phone").fill("901234567");
    await form
      .locator("#feedback-message")
      .fill("Хочу записаться на примерку тренча NQ-2601 завтра в 15:00");

    await page.getByTestId("feedback-submit").click();
    await expect(page.getByTestId("feedback-success")).toBeVisible({
      timeout: 10_000,
    });
  });

  test("4. Admin Panel: login, edit site content, edit & delete user messages, check feedback", async ({
    page,
  }) => {
    await page.goto("/admin");

    await page.getByTestId("admin-password-input").fill("naqsh-admin-2026");
    await page.getByTestId("admin-login-submit").click();

    await expect(page.getByTestId("admin-tab-content")).toBeVisible({
      timeout: 10_000,
    });
    await expect(page.getByTestId("input-hero-title")).toBeVisible({
      timeout: 10_000,
    });

    await page.screenshot({
      path: "test-results/admin-dashboard.png",
      fullPage: false,
    });

    // Update Hero Title and verify live on storefront, then restore
    const heroInput = page.getByTestId("input-hero-title");
    const originalTitle = await heroInput.inputValue();
    const updatedTitle = "Архитектура ткани Ташкента 2026";
    await heroInput.fill(updatedTitle);
    await page.getByTestId("save-content-btn").click();
    await expect(page.getByTestId("admin-toast")).toContainText("обновлён");

    await page.goto("/");
    await expect(page.getByTestId("hero-title")).toHaveText(updatedTitle);

    // Return to admin & restore title
    await page.goto("/admin");
    await page.getByTestId("input-hero-title").fill(originalTitle);
    await page.getByTestId("save-content-btn").click();
    await expect(page.getByTestId("admin-toast")).toContainText("обновлён");

    // Edit & Delete user chat message
    await page.getByTestId("admin-tab-messages").click();
    const firstMsgRow = page.locator('[data-testid^="message-row-"]').first();
    await expect(firstMsgRow).toBeVisible();
    const rowTestId = await firstMsgRow.getAttribute("data-testid");
    const msgId = rowTestId?.replace("message-row-", "");
    expect(msgId).toBeTruthy();

    await page.getByTestId(`edit-msg-btn-${msgId}`).click();
    const editedText = "Отредактированный вопрос клиента в админке";
    await page.getByTestId(`edit-user-msg-${msgId}`).fill(editedText);
    await page.getByTestId(`save-msg-${msgId}`).click();
    await expect(firstMsgRow).toContainText(editedText);

    await page.getByTestId(`delete-msg-btn-${msgId}`).click();
    await expect(page.getByTestId(`message-row-${msgId}`)).toHaveCount(0);

    // Check Feedback tab shows storefront submission
    await page.getByTestId("admin-tab-feedback").click();
    await expect(page.getByText("Дильноза Тест").first()).toBeVisible();
  });

  test("5. Telegram Mini App (/tma) loads cleanly with catalog and assistant", async ({
    page,
  }) => {
    await page.goto("/tma");
    await expect(page.getByTestId("tma-shell")).toBeVisible();
    await expect(page.getByText("Telegram Mini App").first()).toBeVisible();
    await expect(page.getByTestId("product-price-HN-2601")).toContainText("сум");
    await expect(page.getByTestId("ai-assistant-toggle")).toBeVisible();
  });
});
