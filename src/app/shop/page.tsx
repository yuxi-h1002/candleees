"use client";

import { Suspense } from "react";
import { useLang } from "@/components/lang-provider";
import { Storefront } from "@/components/storefront";
import { Skeleton } from "@/components/ui";

export default function ShopPage() {
  const { t } = useLang();
  return (
    <main className="shop">
      <header className="shop-head">
        <p className="eyebrow">{t("京蝋燭なかむら", "Kyo-rousoku Nakamura")}</p>
        <h1>{t("ショップ", "Shop")}</h1>
      </header>
      <Suspense fallback={<Skeleton />}>
        <Storefront />
      </Suspense>
    </main>
  );
}
