"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/components/lang-provider";
import { useArtisanLinks } from "@/components/site-header";
import { Skeleton } from "@/components/ui";
import { newForArtisan, resetStore, useStore } from "@/lib/store";
import { STUDIO } from "@/lib/studio";

/** Artisan portal frame (from kobo v2): sidebar with the studio name and nav, main column. */
export function ArtisanShell({ children }: { children: React.ReactNode }) {
  const s = useStore();
  const pathname = usePathname();
  const { t, pick } = useLang();
  const links = useArtisanLinks();
  if (!s) return <Skeleton />;
  const fresh = newForArtisan(s);

  return (
    <div className="dashboard-layout artisan-side">
      <aside className="portal-sidebar">
        <div className="eyebrow"><span className="status success">{t("公開中", "Live")}</span></div>
        <p className="studio-name">{STUDIO.name.ja}</p>
        <p className="studio-craft muted">{pick(STUDIO.company)} · {t("和蝋燭", "Japanese candles")}</p>
        <nav aria-label={t("職人メニュー", "Artisan menu")}>
          {links.map((link) => (
            <Link className={(link.href === "/artisan" ? pathname === "/artisan" : pathname.startsWith(link.href)) ? "active" : ""} href={link.href} key={link.href}>
              <span>{link.label}</span>
              {link.href === "/artisan/orders" && fresh ? <span className="badge">{fresh}</span> : null}
            </Link>
          ))}
        </nav>
        <Link className="portal-map-link" href="/">{t("お客様の画面を見る →", "View the customer site →")}</Link>
        <button
          className="link portal-reset"
          onClick={() => {
            if (window.confirm(t("デモデータを初期状態に戻しますか？", "Reset all demo data to the starting state?"))) resetStore();
          }}
          type="button"
        >
          {t("デモデータをリセット", "Reset demo data")}
        </button>
      </aside>
      <main className="portal-main">{children}</main>
    </div>
  );
}
