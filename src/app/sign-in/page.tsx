"use client";

import { MotionConfig, motion } from "framer-motion";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useLang } from "@/components/lang-provider";
import { SignupPanel } from "@/components/signup-panel";

/** Mock sign-in (v2 pattern): one cookie per role, so one browser can be a customer and the artisan at once. */
function SignIn() {
  const router = useRouter();
  const params = useSearchParams();
  const { t } = useLang();
  const isArtisan = params.get("role") === "artisan";
  const nextParam = params.get("next");
  const next = nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : isArtisan ? "/artisan" : "/";

  return (
    <MotionConfig reducedMotion="user">
      <main className="flow" data-step="signup">
        <div className="flow-col">
          <motion.section animate={{ x: 0, opacity: 1 }} className="flow-screen" initial={{ x: 48, opacity: 0 }} key={isArtisan ? "a" : "c"} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}>
            <div className="eyebrow">{isArtisan ? t("職人", "Artisan") : t("お客様", "Customer")}</div>
            <SignupPanel
              onSignedIn={() => {
                router.push(next);
                router.refresh();
              }}
              placeholder={isArtisan ? "studio@example.jp" : "you@example.com"}
              providers={isArtisan ? ["line", "google"] : ["google", "apple"]}
              role={isArtisan ? "artisan" : "customer"}
              sub={isArtisan ? t("デモ版：どのボタンでもパスワードなしでログインできます。", "Demo: any option signs you in, no password needed.") : t("デモ版：どのボタンでもパスワードなしでログインできます。", "Demo: any option signs you in, no password needed.")}
              title={isArtisan ? t("工房の管理画面にログイン", "Sign in to your studio") : t("ログイン・新規登録", "Sign in or create an account")}
            >
              <p className="flow-fine">
                {isArtisan ? (
                  <Link className="text-link" href={`/sign-in?role=customer`}>{t("お客様の方はこちら", "Signing in as a customer?")}</Link>
                ) : (
                  <Link className="text-link" href={`/sign-in?role=artisan&next=/artisan`}>{t("工房の方はこちら", "Are you the artisan?")}</Link>
                )}
              </p>
            </SignupPanel>
          </motion.section>

          <nav aria-label={t("ステップ操作", "Step navigation")} className="flow-bar">
            <button className="flow-link" onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))} type="button">{t("戻る", "Back")}</button>
            <span />
          </nav>
        </div>
      </main>
    </MotionConfig>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<main className="flow" />}>
      <SignIn />
    </Suspense>
  );
}
