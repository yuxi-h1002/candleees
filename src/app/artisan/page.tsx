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
      <div className="dash home-strip">
        <Link className="kpi" data-tone="rose" href="/artisan/orders">
          <span className="kpi-label">{t("新しいご注文・ご相談", "New orders & requests")}</span>
          <strong className="kpi-value">{fresh}</strong>
          <span className="kpi-foot">{t("注文を見る →", "Open orders →")}</span>
        </Link>
        <Link className="kpi" data-tone="lime" href="/artisan/analytics">
          <span className="kpi-label">{t("今月の気づき", "This month's insights")}</span>
          <strong className="kpi-value">4</strong>
          <span className="kpi-foot">{t("分析を見る →", "Open analytics →")}</span>
        </Link>
        <Link className="kpi" data-tone="wax" href="/artisan/shop">
          <span className="kpi-label">{t("公開中の商品", "Products in the shop")}</span>
          <strong className="kpi-value">{s.products ? Object.values(s.products).filter((p) => p.visible).length : 0}</strong>
          <span className="kpi-foot">{t("商品を編集 →", "Edit products →")}</span>
        </Link>
      </div>
      <Suspense fallback={<Skeleton />}>
        <Storefront editLinks />
      </Suspense>
    </>
  );
}
