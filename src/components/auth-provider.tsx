"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { PrototypeUser, UserRole } from "@/lib/types";

type SignInInput = { role: UserRole; method: string; email?: string; name?: string; assisted?: boolean };

type AuthContextValue = {
  artisan: PrototypeUser | null;
  customer: PrototypeUser | null;
  loading: boolean;
  signIn: (input: SignInInput) => Promise<PrototypeUser>;
  signOut: (role: UserRole) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [artisan, setArtisan] = useState<PrototypeUser | null>(null);
  const [customer, setCustomer] = useState<PrototypeUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/session", { cache: "no-store" })
      .then((response) => response.json() as Promise<{ artisan: PrototypeUser | null; customer: PrototypeUser | null }>)
      .then((data) => {
        if (cancelled) return;
        setArtisan(data.artisan);
        setCustomer(data.customer);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (input: SignInInput) => {
    const response = await fetch("/api/auth/sign-in", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!response.ok) throw new Error("Unable to sign in");
    const { user } = (await response.json()) as { user: PrototypeUser };
    if (user.role === "artisan") setArtisan(user);
    else setCustomer(user);
    return user;
  }, []);

  const signOut = useCallback(async (role: UserRole) => {
    await fetch("/api/auth/sign-out", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    if (role === "artisan") setArtisan(null);
    else setCustomer(null);
  }, []);

  const value = useMemo(() => ({ artisan, customer, loading, signIn, signOut }), [artisan, customer, loading, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
