"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { useLang } from "@/components/lang-provider";
import { ProductPhoto } from "@/components/photo";
import { ProductCard, yen } from "@/components/storefront";
import { SignInPrompt, Skeleton, toast } from "@/components/ui";
import { CATEGORIES } from "@/lib/products";
import { addToCart, liveProduct, useStore, visibleProducts } from "@/lib/store";

function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const params = useSearchParams();
  const router = useRouter();
  const s = useStore();
  const { customer, loading } = useAuth();
  const { t, pick } = useLang();
  const [qty, setQty] = useState(1);
  const [prompt, setPrompt] = useState(false);
  const autoAdded = useRef(false);

  const product = s ? liveProduct(s, id) : undefined;

  // back from sign-in with ?add=N: add the item the customer chose before signing in
  useEffect(() => {
    if (!product || loading || !customer || autoAdded.current) return;
    const add = Number(params.get("add"));
    if (!add) return;
    autoAdded.current = true;
    addToCart(product.id, add);
    toast(t("カートに追加しました", "Added to your cart"));
    router.replace(`/shop/${product.id}`, { scroll: false });
  }, [product, loading, customer, params, router, t]);

  if (!s) return <Skeleton />;
  if (!product || !product.visible) {
    return (
      <main className="page-narrow">
        <div className="empty">
          <div>
            <p>{t("この商品は見つかりませんでした。", "This product isn't available.")}</p>
            <Link className="text-link" href="/shop">{t("ショップに戻る", "Back to the shop")}</Link>
          </div>
        </div>
      </main>
    );
  }

  const category = CATEGORIES.find((c) => c.id === product.category);
  const related = visibleProducts(s).filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  const soldOut = product.stock === 0;

  function onAdd() {
    if (!product) return;
    if (!customer) return setPrompt(true);
    addToCart(product.id, qty);
    toast(t("カートに追加しました", "Added to your cart"), t("カートを見る", "View cart"));
  }

  const specs = [
    product.size ? [t("サイズ", "Size"), pick(product.size)] : null,
    product.dimensions ? [t("寸法", "Dimensions"), pick(product.dimensions)] : null,
    product.wax ? [t("蝋", "Wax"), pick(product.wax)] : null,
    product.material ? [t("素材", "Material"), pick(product.material)] : null,
    product.burnTime ? [t("燃焼時間", "Burn time"), pick(product.burnTime)] : null,
    product.setCount ? [t("入数", "In the box"), t(`${product.setCount}本`, `${product.setCount} pieces`)] : null,
  ].filter((row): row is string[] => Boolean(row));

  return (
    <main className="product-page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/shop">{t("ショップ", "Shop")}</Link>
        {category ? <> / <Link href={`/shop?c=${category.id}`}>{pick(category.name)}</Link></> : null}
      </nav>
      <div className="product-layout">
        <div className="product-media">
          <ProductPhoto priority product={product} ratio="4 / 5" sizes="(max-width: 900px) 100vw, 50vw" />
        </div>
        <div className="product-info">
          {category ? <p className="eyebrow">{pick(category.name)}</p> : null}
          <h1>{pick(product.name)}</h1>
          <p className="product-price">{yen(product.price)} <small>{t("（税込）", "tax included")}</small></p>
          <div className="product-desc">
            {pick(product.description).split(/\n+/).map((para, i) => <p key={i}>{para}</p>)}
          </div>
          {specs.length ? (
            <dl className="spec-list">
              {specs.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          ) : null}
          <div className="buy-row">
            <label className="qty">
              <span>{t("数量", "Qty")}</span>
              <select disabled={soldOut} onChange={(e) => setQty(Number(e.target.value))} value={qty}>
                {Array.from({ length: Math.max(1, Math.min(10, product.stock || 1)) }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <button className="buy-button" disabled={soldOut} onClick={onAdd} type="button">{soldOut ? t("在庫なし", "Sold out") : t("カートに入れる", "Add to cart")}</button>
          </div>
          <p className="hint">{t(`在庫 ${product.stock}点`, `${product.stock} in stock`)} · <a className="text-link" href={product.sourceUrl} rel="noreferrer" target="_blank">{t("元のショップページ", "Original shop page")} ↗</a></p>
        </div>
      </div>

      {related.length ? (
        <section className="related">
          <h2 className="dash-heading">{t("同じカテゴリーの商品", "More in this category")}</h2>
          <div className="product-grid four">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      ) : null}

      <SignInPrompt
        next={`/shop/${product.id}?add=${qty}`}
        onClose={() => setPrompt(false)}
        open={prompt}
        reason={t("カートに入れるにはログインしてください。ログイン後、このページに戻ります。", "Sign in to add this to your cart. You'll come straight back to this page.")}
      />
    </main>
  );
}

export default function ProductPage() {
  return (
    <Suspense fallback={<Skeleton />}>
      <ProductDetail />
    </Suspense>
  );
}
