"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { L, Lang } from "@/lib/types";

type Side = "artisan" | "customer";
type LangState = Record<Side, Lang>;

type LangContextValue = {
  side: Side;
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Inline bilingual string: t("予約", "Bookings") */
  t: (ja: string, en: string) => string;
  /** Pick from stored bilingual content, falling back to the other language. */
  pick: (value: L | undefined) => string;
};

const LangContext = createContext<LangContextValue | null>(null);
const KEY = "nakamura-lang";
const DEFAULTS: LangState = { artisan: "ja", customer: "en" };

export function LangProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const side: Side = pathname === "/artisan" || pathname.startsWith("/artisan/") ? "artisan" : "customer";
  const [langs, setLangs] = useState<LangState>(DEFAULTS);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read persisted preference after hydration
      if (raw) setLangs({ ...DEFAULTS, ...(JSON.parse(raw) as Partial<LangState>) });
    } catch {
      // ignore
    }
  }, []);

  const lang = langs[side];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback(
    (next: Lang) => {
      setLangs((current) => {
        const updated = { ...current, [side]: next };
        try {
          window.localStorage.setItem(KEY, JSON.stringify(updated));
        } catch {
          // ignore
        }
        return updated;
      });
    },
    [side],
  );

  const value = useMemo<LangContextValue>(
    () => ({
      side,
      lang,
      setLang,
      t: (ja, en) => (lang === "ja" ? ja : en),
      pick: (v) => (v ? (lang === "ja" ? v.ja || v.en : v.en || v.ja) : ""),
    }),
    [side, lang, setLang],
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const value = useContext(LangContext);
  if (!value) throw new Error("useLang must be used inside LangProvider");
  return value;
}
