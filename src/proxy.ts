import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PRIVATE_PAGE_HTML = `<!doctype html>
<html lang="ru">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
    <title>Доступ ограничен</title>
    <style>
      *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
      html, body {
        height: 100%;
        background: #0a0a0a;
        color: #f4f4f5;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
        -webkit-font-smoothing: antialiased;
      }
      main {
        min-height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 24px;
        text-align: center;
      }
      .badge {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 11px;
        letter-spacing: 0.22em;
        text-transform: uppercase;
        color: #a1a1aa;
        border: 1px solid rgba(255, 255, 255, 0.12);
        padding: 8px 16px;
        margin-bottom: 24px;
      }
      .dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #6b1d2a;
      }
      h1 {
        font-size: clamp(22px, 4vw, 32px);
        font-weight: 500;
        letter-spacing: -0.02em;
        margin-bottom: 12px;
      }
      p {
        font-size: 14px;
        line-height: 1.6;
        color: #a1a1aa;
        max-width: 380px;
      }
    </style>
  </head>
  <body>
    <main>
      <div class="badge"><span class="dot"></span>Private Preview</div>
      <h1>Сайт временно закрыт</h1>
      <p>Проект находится в разработке и недоступен для публичного просмотра.</p>
    </main>
  </body>
</html>`;

const NOINDEX_HEADERS = {
  "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet",
  "Cache-Control": "no-store, no-cache, must-revalidate",
};

export function proxy(request: NextRequest) {
  const isPublic = process.env.SITE_PUBLIC === "true";
  const isProd = process.env.NODE_ENV === "production";
  const previewLock =
    !isProd && request.nextUrl.searchParams.get("preview_lock") === "1";

  const isLocked = (!isPublic && isProd) || previewLock;
  if (!isLocked) {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;

  if (pathname === "/robots.txt") {
    return NextResponse.next();
  }

  if (
    pathname.startsWith("/api/") ||
    pathname.startsWith("/images/") ||
    pathname.startsWith("/_next/")
  ) {
    return NextResponse.json(
      { error: "Site is currently private" },
      { status: 403, headers: NOINDEX_HEADERS }
    );
  }

  return new NextResponse(PRIVATE_PAGE_HTML, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      ...NOINDEX_HEADERS,
    },
  });
}

export const config = {
  matcher: ["/((?!favicon\\.ico).*)"],
};
