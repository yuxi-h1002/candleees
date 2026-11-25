import "server-only";

import { cookies } from "next/headers";
import type { PrototypeUser, UserRole } from "@/lib/types";

/** One cookie per role, so a single browser can demo both sides in two tabs. */
export const SESSION_COOKIE: Record<UserRole, string> = {
  artisan: "nakamura_artisan_session",
  customer: "nakamura_customer_session",
};

export async function getSession(role: UserRole): Promise<PrototypeUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE[role])?.value;
  if (!raw) return null;
  try {
    const user = JSON.parse(decodeURIComponent(raw)) as PrototypeUser;
    if (!user.email || !user.name || user.role !== role) return null;
    return user;
  } catch {
    return null;
  }
}
