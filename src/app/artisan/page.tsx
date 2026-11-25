"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useLang } from "@/components/lang-provider";
import { Storefront } from "@/components/storefront";
import { PageHeader, Skeleton } from "@/components/ui";
import { newForArtisan, useStore } from "@/lib/store";

/** Artisan home: the live storefront exactly as customers see it, with an Edit link on each product. */
export default function ArtisanHome() {
  const s = useStore();
  const { t } = useLang();
  if (!s) return <Skeleton />;
  const fresh = newForArtisan(s);

  return (
    <>
      <PageHeader
        eyebrow={t("ホーム", "Home")}
        lede={t("お客様に見えているお店です。各商品の「編集」から、値段・在庫・公開を変えられます。", "Your shop as customers see it right now. Use Edit on any product to change its price, stock or visibility.")}
        title={t("いまのお店", "Your live shop")}
      />
      {fresh ? (
        <div className="notice welcome-notice">
          <strong>{t(`新しいご注文・ご相談が${fresh}件あります。`, `You have ${fresh} new ${fresh === 1 ? "order or request" : "orders and requests"}.`)}</strong>
          <p><Link className="text-link" href="/artisan/orders">{t("注文を見る", "Open orders")}</Link></p>
        </div>
      ) : null}
      <Suspense fallback={<Skeleton />}>
        <Storefront editLinks />
      </Suspense>
    </>
  );
}
