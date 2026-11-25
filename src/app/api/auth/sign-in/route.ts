import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/session";
import type { PrototypeUser, UserRole } from "@/lib/types";

const DEMO_NAMES: Record<UserRole, Record<string, string>> = {
  artisan: { line: "工房スタッフ（デモ）", google: "工房スタッフ（デモ）", phone: "工房スタッフ（デモ）", email: "工房スタッフ（デモ）" },
  customer: { google: "Claire Martin", apple: "Claire Martin", email: "Claire Martin" },
};

/** Prototype sign-in: no passwords, no real providers. Sets a role-scoped cookie. */
export async function POST(request: Request) {
  const body = (await request.json()) as { role?: UserRole; method?: string; email?: string; name?: string; assisted?: boolean };
  const role: UserRole = body.role === "artisan" ? "artisan" : "customer";
  const method = body.method ?? "email";
  const email = (body.email?.trim().toLowerCase() || (role === "artisan" ? "studio@example.jp" : "claire@example.com"));

  if (method === "email" && !email.includes("@")) {
    return Response.json({ error: "Enter a valid email address" }, { status: 400 });
  }

  const user: PrototypeUser = {
    name: body.name?.trim() || DEMO_NAMES[role][method] || (role === "artisan" ? "職人" : "Guest"),
    email,
    role,
    method,
    assisted: Boolean(body.assisted),
  };

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE[role], encodeURIComponent(JSON.stringify(user)), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return Response.json({ user });
}
