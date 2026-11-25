import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/session";
import type { UserRole } from "@/lib/types";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { role?: UserRole };
  const role: UserRole = body.role === "artisan" ? "artisan" : "customer";
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE[role]);
  return Response.json({ ok: true });
}
