"use client";

/* Shop grid with category filters: used on /shop and (with Edit links) on the artisan home. */

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useLang } from "@/components/lang-provider";
import { ProductPhoto } from "@/components/photo";
import { Skeleton } from "@/components/ui";
import { CATEGORIES } from "@/lib/products";
import { type LiveProduct, useStore, visibleProducts } from "@/lib/store";

export const yen = (n: number) => `¥${n.toLocaleString("ja-JP")}`;

export function ProductCard({ product, editHref }: { product: LiveProduct; editHref?: string }) {
  const { t, pick } = useLang();
  return (
    <article className="product-card">
      <Link className="product-card-link" href={`/shop/${product.id}`}>
        <ProductPhoto product={product} />
        <div className="product-card-body">
          <h3>{pick(product.name)}</h3>
          <p className="product-card-meta">
            <span>{yen(product.price)}</span>
            {product.size ? <span>{pick(product.size)}</span> : null}
          </p>
          {product.stock === 0 ? <span className="status">{t("在庫なし", "Sold out")}</span> : null}
        </div>
      </Link>
      {editHref ? <Link className="product-edit-link" href={editHref}>{t("編集", "Edit")}</Link> : null}
    </article>
  );
}

function CategoryFilter({ active, counts, onPick }: { active: string | null; counts: Record<string, number>; onPick: (id: string | null) => void }) {
  const { t, pick } = useLang();
  return (
    <fieldset className="filter-group">
      <legend>{t("カテゴリー", "Category")}</legend>
      <ul>
        <li><button aria-pressed={active === null} onClick={() => onPick(null)} type="button">{t("すべて", "All")}</button></li>
        {CATEGORIES.filter((c) => counts[c.id]).map((c) => (
          <li key={c.id}>
            <button aria-pressed={active === c.id} onClick={() => onPick(c.id)} type="button">{pick(c.name)}</button>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}

export function Storefront({ editLinks = false }: { editLinks?: boolean }) {
  const s = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const { t, pick } = useLang();
  const [drawer, setDrawer] = useState(false);
  const active = params.get("c");
  if (!s) return <Skeleton />;

  const all = visibleProducts(s);
  const counts: Record<string, number> = {};
  all.forEach((p) => (counts[p.category] = (counts[p.category] ?? 0) + 1));
  const list = active ? all.filter((p) => p.category === active) : all;
  const activeCat = CATEGORIES.find((c) => c.id === active);

  function pickCategory(id: string | null) {
    const next = new URLSearchParams(params.toString());
    if (id) next.set("c", id);
    else next.delete("c");
    router.replace(`?${next.toString()}`, { scroll: false });
    setDrawer(false);
  }

  return (
    <div className="shop-body">
      <aside className="shop-filters">
        <CategoryFilter active={active} counts={counts} onPick={pickCategory} />
      </aside>
      <div className="shop-main">
        <div className="shop-bar">
          <p className="toolbar-count">
            {t(`${list.length}点`, `${list.length} ${list.length === 1 ? "product" : "products"}`)}
            {activeCat ? <span className="toolbar-tag">{pick(activeCat.name)}</span> : null}
          </p>
          <button className="toolbar-link shop-filter-toggle" onClick={() => setDrawer((v) => !v)} type="button">{t("絞り込む", "Filter")}</button>
          {active ? <button className="toolbar-link" onClick={() => pickCategory(null)} type="button">{t("クリア", "Clear")}</button> : null}
        </div>
        {drawer ? (
          <div className="shop-drawer fade-in">
            <CategoryFilter active={active} counts={counts} onPick={pickCategory} />
          </div>
        ) : null}
        <div className="product-grid">
          {list.map((p) => <ProductCard editHref={editLinks ? `/artisan/shop?edit=${p.id}` : undefined} key={p.id} product={p} />)}
        </div>
      </div>
    </div>
  );
}

