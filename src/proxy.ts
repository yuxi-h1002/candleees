import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, accessToken, safeEqual, sitePassword } from "@/lib/access";

/**
 * Site-wide password gate. No matcher on purpose: it runs on every request, including /_next bundles
 * (which contain the studio data) and public/ photos, so nothing loads before the password is entered.
 * The password page itself (/access) is a self-contained route handler that needs none of those files.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname === "/access") return NextResponse.next();

  const password = sitePassword();
  if (!password) {
    // Local development without a password: open. Anywhere else: fail closed rather than go public.
    if (process.env.NODE_ENV === "development") return NextResponse.next();
    return new NextResponse("This site is password-protected and has no password configured (SITE_PASSWORD).", { status: 503 });
  }

  const cookie = request.cookies.get(ACCESS_COOKIE)?.value ?? "";
  if (cookie && safeEqual(cookie, accessToken(password))) return NextResponse.next();

  // Page navigations go to the password page; everything else (assets, API calls) is refused.
  const wantsPage = request.method === "GET" && (request.headers.get("accept") ?? "").includes("text/html");
  if (wantsPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/access";
    url.search = `?next=${encodeURIComponent(pathname + search)}`;
    return NextResponse.redirect(url);
  }
  return new NextResponse("Unauthorized", { status: 401, headers: { "Cache-Control": "no-store" } });
}
