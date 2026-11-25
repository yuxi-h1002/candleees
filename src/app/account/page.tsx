"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { useAuth } from "@/components/auth-provider";
import { ChatThread } from "@/components/chat-thread";
import { CandlePreview } from "@/components/design/candle-preview";
import { useLang } from "@/components/lang-provider";
import { ProductPhoto } from "@/components/photo";
import { yen } from "@/components/storefront";
import { Skeleton } from "@/components/ui";
import { productById } from "@/lib/products";
import { CUSTOMER_STATUS, formatDate, statusTone } from "@/lib/status";
import { cartLines, mutate, useStore } from "@/lib/store";
import { SHOPPING } from "@/lib/studio";

type Tab = "cart" | "orders" | "messages";

function Account() {
  const s = useStore();
  const router = useRouter();
  const params = useSearchParams();
  const { customer, loading } = useAuth();
  const { t, pick, lang } = useLang();
  const tab = (["cart", "orders", "messages"].includes(params.get("tab") ?? "") ? params.get("tab") : "cart") as Tab;
  const threadId = params.get("thread");

  if (!s || loading) return <Skeleton />;
  if (!customer) {
    return (
      <main className="page-narrow">
        <div className="empty">
          <div className="stack" style={{ justifyItems: "center" }}>
            <p>{t("カート・注文・メッセージを見るにはログインしてください。", "Sign in to see your cart, orders and messages.")}</p>
            <Link className="button" href={`/sign-in?role=customer&next=${encodeURIComponent(`/account?tab=${tab}`)}`}>{t("ログイン", "Sign in")}</Link>
          </div>
        </div>
      </main>
    );
  }

  const lines = cartLines(s);
  const subtotal = lines.reduce((n, l) => n + l.subtotal, 0);
  const myOrders = s.orders.filter((o) => o.mine);
  const myCustoms = s.customs.filter((c) => c.mine);
  const unread = myCustoms.reduce((n, c) => n + (c.unreadForCustomer ?? 0), 0);
  const thread = myCustoms.find((c) => c.id === threadId) ?? myCustoms[0];

  const tabs: [Tab, string][] = [
    ["cart", t(`カート（${lines.length}）`, `Cart (${lines.length})`)],
    ["orders", t("注文", "Orders")],
    ["messages", unread ? t(`メッセージ（${unread}）`, `Messages (${unread})`) : t("メッセージ", "Messages")],
  ];

  const setQty = (productId: string, qty: number) =>
    mutate((d) => {
      d.cart = qty <= 0 ? d.cart.filter((i) => i.productId !== productId) : d.cart.map((i) => (i.productId === productId ? { ...i, qty } : i));
    });

  return (
    <main className="account">
      <header className="account-head">
        <p className="eyebrow">{customer.name}</p>
        <h1 className="page-title">{t("アカウント", "Your account")}</h1>
      </header>
      <nav aria-label={t("アカウント", "Account")} className="tabs">
        {tabs.map(([id, label]) => (
          <button aria-pressed={tab === id} key={id} onClick={() => router.replace(`/account?tab=${id}`, { scroll: false })} type="button">{label}</button>
        ))}
      </nav>

      {tab === "cart" ? (
        lines.length ? (
          <section className="cart">
            <ul className="cart-list">
              {lines.map((line) => (
                <li key={line.productId}>
                  <Link className="cart-thumb" href={`/shop/${line.productId}`}><ProductPhoto product={line.product} ratio="1 / 1" sizes="96px" /></Link>
                  <div className="cart-info">
                    <Link href={`/shop/${line.productId}`}><strong>{pick(line.product.name)}</strong></Link>
                    <span className="muted small">{yen(line.product.price)}</span>
                  </div>
                  <div className="qty-stepper">
                    <button aria-label={t("減らす", "Decrease")} className="quiet small" onClick={() => setQty(line.productId, line.qty - 1)} type="button">−</button>
                    <span>{line.qty}</span>
                    <button aria-label={t("増やす", "Increase")} className="quiet small" onClick={() => setQty(line.productId, line.qty + 1)} type="button">+</button>
                  </div>
                  <span className="cart-sub">{yen(line.subtotal)}</span>
                </li>
              ))}
            </ul>
            <div className="cart-total">
              <p><span>{t("小計", "Subtotal")}</span><strong>{yen(subtotal)}</strong></p>
              <p className="hint">
                {subtotal >= SHOPPING.freeShippingThreshold
                  ? t("送料無料です。", "Shipping is free.")
                  : t(`あと${yen(SHOPPING.freeShippingThreshold - subtotal)}で送料無料`, `${yen(SHOPPING.freeShippingThreshold - subtotal)} more for free shipping`)}
              </p>
              <Link className="button" href="/checkout">{t("ご注文手続きへ", "Checkout")}</Link>
            </div>
          </section>
        ) : (
          <div className="empty">
            <div className="stack" style={{ justifyItems: "center" }}>
              <p>{t("カートは空です。", "Your cart is empty.")}</p>
              <Link className="text-link" href="/shop">{t("ショップを見る", "Browse the shop")}</Link>
            </div>
          </div>
        )
      ) : null}

      {tab === "orders" ? (
        <section className="order-list">
          {!myOrders.length && !myCustoms.length ? <div className="empty">{t("まだ注文はありません。", "No orders yet.")}</div> : null}
          {myCustoms.map((c) => (
            <article className="order-row" key={c.id}>
              <CandlePreview className="mini" design={c.design} label={t("デザイン", "Design")} />
              <div>
                <p className="eyebrow">{t("特注デザイン", "Custom design")} · {formatDate(c.createdAt, lang)}</p>
                <p className="order-title">{c.design.note || t("あなたのデザイン", "Your design")}</p>
                <Link className="text-link" href={`/account?tab=messages&thread=${c.id}`}>{t("メッセージを見る", "Open messages")}</Link>
              </div>
              <span className={`status ${statusTone(c.status)}`}>{pick(CUSTOMER_STATUS[c.status])}</span>
            </article>
          ))}
          {myOrders.map((o) => (
            <article className="order-row" key={o.id}>
              <div className="order-count">{o.items.reduce((n, i) => n + i.qty, 0)}</div>
              <div>
                <p className="eyebrow">{t("ショップ", "Shop order")} · {formatDate(o.createdAt, lang)}</p>
                <p className="order-title">{o.items.map((i) => pick(productById(i.productId)?.name)).join(", ")}</p>
                <span className="muted small">{yen(o.total)}</span>
              </div>
              <span className={`status ${statusTone(o.status)}`}>{pick(CUSTOMER_STATUS[o.status])}</span>
            </article>
          ))}
        </section>
      ) : null}

      {tab === "messages" ? (
        myCustoms.length ? (
          <section className="messages">
            <ul className="thread-list">
              {myCustoms.map((c) => (
                <li key={c.id}>
                  <button aria-pressed={thread?.id === c.id} onClick={() => router.replace(`/account?tab=messages&thread=${c.id}`, { scroll: false })} type="button">
                    <span>{c.design.note ? c.design.note.slice(0, 36) : t("特注デザイン", "Custom design")}</span>
                    <small>{formatDate(c.createdAt, lang)}{c.unreadForCustomer ? ` · ${t("未読", "new")}` : ""}</small>
                  </button>
                </li>
              ))}
            </ul>
            {thread ? (
              <div className="thread-panel">
                <div className="thread-head">
                  <CandlePreview className="mini" design={thread.design} label={t("デザイン", "Design")} />
                  <div>
                    <p className="eyebrow">{t("京蝋燭なかむら", "Kyo-rousoku Nakamura")}</p>
                    <span className={`status ${statusTone(thread.status)}`}>{pick(CUSTOMER_STATUS[thread.status])}</span>
                  </div>
                </div>
                <ChatThread as="customer" order={thread} />
              </div>
            ) : null}
          </section>
        ) : (
          <div className="empty">
            <div className="stack" style={{ justifyItems: "center" }}>
              <p>{t("デザインを送ると、ここで工房とやりとりできます。", "Send a design and you can talk with the studio here.")}</p>
              <Link className="text-link" href="/design">{t("ろうそくをデザインする", "Design a candle")}</Link>
            </div>
          </div>
        )
      ) : null}
    </main>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<Skeleton />}>
      <Account />
    </Suspense>
  );
}
