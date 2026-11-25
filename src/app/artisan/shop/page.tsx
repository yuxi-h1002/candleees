"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useLang } from "@/components/lang-provider";
import { PageHeader, Skeleton, toast } from "@/components/ui";
import { CATEGORIES } from "@/lib/products";
import { type LiveProduct, liveProducts, mutate, useStore } from "@/lib/store";

function Row({ product, highlight }: { product: LiveProduct; highlight: boolean }) {
  const { t, pick } = useLang();
  const [price, setPrice] = useState(String(product.price));
  const [stock, setStock] = useState(String(product.stock));

  function save(patch: { price?: number; stock?: number; visible?: boolean }) {
    mutate((d) => {
      const edit = d.products[product.id] ?? { stock: 0, visible: true };
      d.products[product.id] = { ...edit, ...patch };
    });
    toast(t("保存しました", "Saved"));
  }

  return (
    <tr className={highlight ? "highlight" : ""} id={`p-${product.id}`}>
      <td>
        <Link className="table-name" href={`/shop/${product.id}`} target="_blank">{pick(product.name)}</Link>
        <span className="muted small">{product.size ? pick(product.size) : ""}</span>
      </td>
      <td>
        <label className="inline-field">
          <span className="sr-only">{t("値段", "Price")}</span>¥
          <input
            inputMode="numeric"
            onBlur={() => {
              const n = Number(price.replace(/[^\d]/g, ""));
              if (n && n !== product.price) save({ price: n });
              else setPrice(String(product.price));
            }}
            onChange={(e) => setPrice(e.target.value)}
            value={price}
          />
        </label>
      </td>
      <td>
        <label className="inline-field small-input">
          <span className="sr-only">{t("在庫", "Stock")}</span>
          <input
            inputMode="numeric"
            onBlur={() => {
              const n = Math.max(0, Number(stock.replace(/[^\d]/g, "")) || 0);
              if (n !== product.stock) save({ stock: n });
              setStock(String(n));
            }}
            onChange={(e) => setStock(e.target.value)}
            value={stock}
          />
        </label>
      </td>
      <td>
        <button aria-pressed={product.visible} className="toggle" onClick={() => save({ visible: !product.visible })} type="button">
          <span className="sr-only">{t("公開", "Visible")}</span>
        </button>
        <span className="small muted toggle-label">{product.visible ? t("公開", "On") : t("非公開", "Off")}</span>
      </td>
    </tr>
  );
}

function ShopEditor() {
  const s = useStore();
  const params = useSearchParams();
  const { t, pick } = useLang();
  const [cat, setCat] = useState<string>("all");
  const edit = params.get("edit");

  useEffect(() => {
    if (!edit) return;
    const timer = window.setTimeout(() => document.getElementById(`p-${edit}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 200);
    return () => window.clearTimeout(timer);
  }, [edit]);

  if (!s) return <Skeleton />;
  const all = liveProducts(s);
  const list = cat === "all" ? all : all.filter((p) => p.category === cat);
  const hidden = all.filter((p) => !p.visible).length;
  const out = all.filter((p) => p.stock === 0).length;

  return (
    <>
      <PageHeader eyebrow={t("商品", "Shop")} lede={t("値段と在庫は入力欄を離れると保存されます。公開をオフにすると、お店から見えなくなります。", "Price and stock save when you leave the field. Turn Visible off to hide a product from the shop.")} title={t("商品の管理", "Your products")} />
      <div className="dash-stats compact">
        <div><span className="eyebrow">{t("商品数", "Products")}</span><strong>{all.length}</strong></div>
        <div><span className="eyebrow">{t("非公開", "Hidden")}</span><strong>{hidden}</strong></div>
        <div><span className="eyebrow">{t("在庫なし", "Sold out")}</span><strong>{out}</strong></div>
      </div>
      <div className="chips editor-filter">
        <button aria-pressed={cat === "all"} className="chip" onClick={() => setCat("all")} type="button">{t("すべて", "All")}</button>
        {CATEGORIES.map((c) => (
          <button aria-pressed={cat === c.id} className="chip" key={c.id} onClick={() => setCat(c.id)} type="button">{pick(c.name)}</button>
        ))}
      </div>
      <div className="table-wrap">
        <table className="editor-table">
          <thead>
            <tr>
              <th>{t("商品", "Product")}</th>
              <th>{t("値段（税込）", "Price (tax incl.)")}</th>
              <th>{t("在庫", "Stock")}</th>
              <th>{t("公開", "Visible")}</th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => <Row highlight={p.id === edit} key={`${p.id}-${p.price}-${p.stock}`} product={p} />)}
          </tbody>
        </table>
      </div>
      <p className="hint">{t("値段の初期値は工房のオンラインショップの税込価格です。", "Starting prices are the tax-included prices from the studio's online shop.")}</p>
    </>
  );
}

export default function ArtisanShopPage() {
  return (
    <Suspense fallback={<Skeleton />}>
      <ShopEditor />
    </Suspense>
  );
}
