import { ACCESS_COOKIE, ACCESS_MAX_AGE, accessToken, safeEqual, safeNext, sitePassword } from "@/lib/access";

/**
 * The password page. A self-contained route handler (inline CSS, no app bundles) so it can be shown
 * before access is granted without exposing any of the site's code, data or photos.
 * Styled with the design system: Karla, ink #1b1b1b, button ink #4c4c4c, 4px corners, uppercase tracked labels.
 */

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function page(next: string, error = false) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>京蝋燭なかむら · Kyo-rousoku Nakamura</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Karla:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
  :root { --ink: #1b1b1b; --muted: #666; --muted-2: #8a8a86; --border: #c9c9c5; --rule: #dededb; --button-ink: #4c4c4c; --radius: 4px;
    --font: "Karla", "Hiragino Sans", "Hiragino Kaku Gothic ProN", "Noto Sans JP", "Yu Gothic", Arial, sans-serif; }
  * { box-sizing: border-box; }
  html, body { margin: 0; min-height: 100%; background: #fff; color: var(--ink); font-family: var(--font); }
  body { display: flex; min-height: 100svh; flex-direction: column; }
  header { display: flex; min-height: 72px; align-items: center; padding: 0 48px; box-shadow: 0 1px 0 var(--rule); }
  .brand { font-size: 1rem; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; }
  main { display: flex; flex: 1; align-items: center; justify-content: center; padding: 48px 20px; }
  .col { width: min(520px, 100%); }
  .eyebrow { margin: 0 0 14px; color: var(--muted); font-size: 0.72rem; font-weight: 700; letter-spacing: 0.13em; text-transform: uppercase; }
  h1 { margin: 0; font-size: 1.8rem; font-weight: 500; letter-spacing: -0.01em; line-height: 1.25; }
  .sub { margin: 10px 0 28px; color: var(--muted); font-size: 1rem; line-height: 1.6; }
  .sub span { display: block; }
  label { display: grid; gap: 9px; color: var(--muted); font-size: 0.7rem; font-weight: 400; letter-spacing: 0.12em; text-transform: uppercase; }
  input { width: 100%; min-height: 46px; border: 1px solid #d7d7d3; border-radius: var(--radius); background: #fff; color: var(--ink);
    padding: 11px 14px; font: inherit; font-size: 1rem; letter-spacing: normal; text-transform: none; }
  input:focus { outline: 2px solid var(--ink); outline-offset: -1px; }
  button { width: 100%; min-height: 46px; margin-top: 22px; border: 1px solid var(--button-ink); border-radius: var(--radius);
    background: var(--button-ink); color: #fff; cursor: pointer; font: inherit; font-size: 0.74rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; }
  button:hover { opacity: 0.86; }
  .error { margin: 0 0 18px; border-left: 3px solid #8a2c1c; background: #f6e7e3; padding: 12px 14px; color: var(--ink); font-size: 0.9rem; line-height: 1.5; }
  footer { border-top: 1px solid var(--rule); padding: 18px 48px 22px; color: var(--muted-2); text-align: center;
    font-size: 0.72rem; font-weight: 600; letter-spacing: 0.13em; line-height: 1.7; text-transform: uppercase; }
  footer span { display: block; font-weight: 400; letter-spacing: 0.06em; }
  @media (max-width: 620px) { header { padding: 0 16px; } footer { padding: 16px 16px 20px; } }
</style>
</head>
<body>
<header><span class="brand">京蝋燭なかむら</span></header>
<main>
  <div class="col">
    <p class="eyebrow">Demo · Kyo-rousoku Nakamura</p>
    <h1>Enter the password</h1>
    <p class="sub">This demo is shared with a limited audience.<span>このデモは限られた方にのみ公開しています。</span></p>
    ${error ? '<p class="error" role="alert">That password isn\'t right. Please try again.<br>パスワードが違います。もう一度お試しください。</p>' : ""}
    <form method="post" action="/access">
      <input type="hidden" name="next" value="${esc(next)}">
      <label>Password · パスワード
        <input autocomplete="current-password" autofocus name="password" required type="password">
      </label>
      <button type="submit">Enter</button>
    </form>
  </div>
</main>
<footer>This is a test website.<span>これはテスト用のウェブサイトです。</span></footer>
</body>
</html>`;
}

const html = (body: string, status = 200) =>
  new Response(body, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

export async function GET(request: Request) {
  const next = safeNext(new URL(request.url).searchParams.get("next"));
  return html(page(next));
}

export async function POST(request: Request) {
  const form = await request.formData();
  const next = safeNext(String(form.get("next") ?? "/"));
  const password = sitePassword();
  const attempt = String(form.get("password") ?? "");
  if (!password || !safeEqual(accessToken(attempt), accessToken(password))) return html(page(next, true), 401);

  const secure = new URL(request.url).protocol === "https:";
  const cookie = `${ACCESS_COOKIE}=${accessToken(password)}; Path=/; Max-Age=${ACCESS_MAX_AGE}; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`;
  return new Response(null, { status: 303, headers: { Location: next, "Set-Cookie": cookie, "Cache-Control": "no-store" } });
}
