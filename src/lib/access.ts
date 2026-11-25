import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Password protection for the demo.
 * The password is never stored in the code: set SITE_PASSWORD (and ideally SITE_ACCESS_SECRET) in the environment.
 */
export const ACCESS_COOKIE = "nakamura_access";
export const ACCESS_MAX_AGE = 60 * 60 * 24 * 14; // 14 days

export const sitePassword = () => process.env.SITE_PASSWORD ?? "";

/** Cookie value: an HMAC of the password, so the cookie never contains the password itself. */
export function accessToken(password = sitePassword()) {
  const secret = process.env.SITE_ACCESS_SECRET || "nakamura-demo";
  return createHmac("sha256", secret).update(password).digest("hex");
}

export function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Only same-site paths are allowed as the post-login destination. */
export function safeNext(next: string | null | undefined) {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/access") ? next : "/";
}
