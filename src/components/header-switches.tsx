"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { useLang } from "@/components/lang-provider";
import type { Lang } from "@/lib/types";

function Chevron() {
  return (
    <svg aria-hidden="true" className="switch-chevron" viewBox="0 0 10 6">
      <path d="m1 1 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

type Option<T extends string> = { value: T; label: React.ReactNode };

/** Small header dropdown: closes on outside click, Escape, choice, or navigation. */
function Switch<T extends string>({ label, current, options, button, onPick }: { label: string; current: T; options: Option<T>[]; button: React.ReactNode; onPick: (value: T) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();
  const pathname = usePathname();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- close when the route changes
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="header-switch" data-open={open} ref={ref}>
      <button aria-controls={listId} aria-expanded={open} aria-haspopup="listbox" aria-label={label} className="switch-button" onClick={() => setOpen((o) => !o)} type="button">
        {button}
        <Chevron />
      </button>
      {open ? (
        <ul aria-label={label} className="switch-menu" id={listId} role="listbox">
          {options.map((option) => (
            <li key={option.value}>
              <button
                aria-selected={option.value === current}
                onClick={() => {
                  onPick(option.value);
                  setOpen(false);
                }}
                role="option"
                type="button"
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function HeaderSwitches() {
  const { lang, setLang, t } = useLang();
  // In Japanese, both language names are written in Japanese (英語 / 日本語).
  const names: Record<Lang, string> = lang === "ja" ? { en: "英語", ja: "日本語" } : { en: "English", ja: "日本語" };

  return (
    <div className="header-switches">
      <Switch<Lang>
        button={<span>{names[lang]}</span>}
        current={lang}
        label={t("言語", "Language")}
        onPick={setLang}
        options={[
          { value: "en", label: names.en },
          { value: "ja", label: names.ja },
        ]}
      />
    </div>
  );
}
