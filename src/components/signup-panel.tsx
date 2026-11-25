"use client";

import { useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { AppleMark, GoogleMark, LineMark } from "@/components/brand-marks";
import { useLang } from "@/components/lang-provider";
import type { PrototypeUser, UserRole } from "@/lib/types";

type Provider = "line" | "google" | "apple";

const MARKS: Record<Provider, () => React.ReactElement> = { line: LineMark, google: GoogleMark, apple: AppleMark };
const NAMES: Record<Provider, [string, string]> = {
  line: ["LINE で続ける", "Continue with LINE"],
  google: ["Google で続ける", "Continue with Google"],
  apple: ["Apple で続ける", "Continue with Apple"],
};

/**
 * The onboarding sign-up screen (mock auth): social providers plus one field that takes
 * an email address or a phone number. Render it inside a `.flow` screen.
 */
export function SignupPanel({
  role,
  title,
  sub,
  providers = ["line", "google"],
  placeholder,
  onSignedIn,
  children,
}: {
  role: UserRole;
  title: string;
  sub?: string;
  providers?: Provider[];
  placeholder?: string;
  onSignedIn: (user: PrototypeUser) => void;
  children?: React.ReactNode;
}) {
  const { signIn } = useAuth();
  const { t } = useLang();
  const [value, setValue] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const isEmail = value.includes("@");
  const digits = value.replace(/\D/g, "");
  const valid = isEmail ? /.+@.+\..+/.test(value) : digits.length >= 9;

  async function go(method: string) {
    setPending(method);
    try {
      const email = method === "email" ? value.trim() : method === "phone" ? `${digits}@phone.example` : undefined;
      const user = await signIn({ role, method, email });
      onSignedIn(user);
    } finally {
      setPending(null);
    }
  }

  return (
    <>
      <header className="flow-heading">
        <h1>{title}</h1>
        {sub ? <p>{sub}</p> : null}
      </header>
      <div className="flow-providers">
        {providers.map((p) => {
          const Mark = MARKS[p];
          return (
            <button className="flow-provider" data-provider={p} disabled={Boolean(pending)} key={p} onClick={() => void go(p)} type="button">
              <Mark /> {pending === p ? t("接続中…", "Connecting…") : t(...NAMES[p])}
            </button>
          );
        })}
      </div>
      <div className="join-or">{t("またはメール・電話番号で", "or use email or phone")}</div>
      <form
        className="flow-email"
        onSubmit={(event) => {
          event.preventDefault();
          if (valid) void go(isEmail ? "email" : "phone");
        }}
      >
        <label className="flow-field">
          {t("メールアドレスまたは電話番号", "Email or phone number")}
          <input autoComplete="email" inputMode={isEmail || !value ? "email" : "tel"} onChange={(event) => setValue(event.target.value)} placeholder={placeholder ?? t("studio@example.jp / 075-000-0000", "you@example.com")} value={value} />
        </label>
        <button className="join-submit" disabled={!valid || Boolean(pending)} type="submit">
          {pending === "email" || pending === "phone" ? t("送信中…", "Sending…") : t("続ける", "Continue")}
        </button>
      </form>
      {children}
    </>
  );
}
