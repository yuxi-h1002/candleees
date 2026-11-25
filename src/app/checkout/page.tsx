"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { useLang } from "@/components/lang-provider";
import { yen } from "@/components/storefront";
import { Skeleton } from "@/components/ui";
import { cartLines, mutate, uid, useStore } from "@/lib/store";
import { SHOPPING } from "@/lib/studio";

/** Mock checkout: an order summary and a Place order button. No payment fields. */
export default function CheckoutPage() {
  const s = useStore();
  const { customer, loading } = useAuth();
  const { t, pick } = useLang();
  const [placed, setPlaced] = useState<string | null>(null);

  if (!s || loading) return <Skeleton />;
  if (!customer) {
    return (
      <main className="page-narrow">
        <div className="empty"><Link className="button" href="/sign-in?role=customer&next=/checkout">{t("ログイン", "Sign in")}</Link></div>
      </main>
    );
  }

  if (placed) {
    return (
      <main className="page-narrow checkout fade-in">
        <span className="status success">{t("ご注文を受け付けました", "Order placed")}</span>
        <h1 className="page-title">{t("ありがとうございました。", "Thank you.")}</h1>
        <p>{t("工房が確認して、発送の準備をします。状況は「注文」で確認できます。", "The studio will check your order and prepare it for shipping. You can follow it under Orders.")}</p>
        <p className="hint">{t("デモ版：実際の注文・お支払いは発生しません。", "Demo: no real order or payment is made.")}</p>
        <div className="button-row">
          <Link className="button" href="/account?tab=orders">{t("注文を見る", "View orders")}</Link>
          <Link className="button secondary" href="/shop">{t("ショップに戻る", "Back to the shop")}</Link>
        </div>
      </main>
    );
  }

  const lines = cartLines(s);
  const subtotal = lines.reduce((n, l) => n + l.subtotal, 0);
  const free = subtotal >= SHOPPING.freeShippingThreshold;

  function place() {
    if (!customer || !lines.length) return;
    const id = uid("order");
    mutate((d) => {
      d.orders.unshift({
        id,
        items: lines.map((l) => ({ productId: l.productId, qty: l.qty, price: l.product.price })),
        total: subtotal,
        status: "new",
        createdAt: new Date().toISOString(),
        customer: { name: customer.name, email: customer.email },
        mine: true,
      });
      lines.forEach((l) => {
        const edit = d.products[l.productId];
        if (edit) edit.stock = Math.max(0, edit.stock - l.qty);
      });
      d.cart = [];
    });
    setPlaced(id);
  }

  return (
    <main className="page-narrow checkout">
      <p className="eyebrow">{t("ご注文手続き", "Checkout")}</p>
      <h1 className="page-title">{t("ご注文内容の確認", "Order summary")}</h1>
      {lines.length ? (
        <>
          <div className="table-wrap">
            <table>
              <tbody>
                {lines.map((l) => (
                  <tr key={l.productId}>
                    <td>{pick(l.product.name)}</td>
                    <td>× {l.qty}</td>
                    <td style={{ textAlign: "right" }}>{yen(l.subtotal)}</td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={2}>{t("送料", "Shipping")}</td>
                  <td style={{ textAlign: "right" }}>{free ? t("無料", "Free") : t("地域により880円〜", "From ¥880, by region")}</td>
                </tr>
                <tr className="total-row">
                  <td colSpan={2}><strong>{t("合計（税込）", "Total (tax incl.)")}</strong></td>
                  <td style={{ textAlign: "right" }}><strong>{yen(subtotal)}</strong>{free ? "" : " +"}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <dl className="spec-list">
            <div><dt>{t("お届け先", "Ship to")}</dt><dd>{customer.name} · {customer.email}</dd></div>
            <div><dt>{t("お支払い", "Payment")}</dt><dd>{SHOPPING.payment.map((p) => pick(p)).join(" / ")}</dd></div>
          </dl>
          <p className="hint">{t("デモ版：お支払い情報は入力しません。", "Demo: no payment details are collected.")}</p>
          <button className="buy-button" onClick={place} type="button">{t("注文を確定する", "Place order")}</button>
        </>
      ) : (
        <div className="empty"><Link className="text-link" href="/shop">{t("カートは空です。ショップを見る", "Your cart is empty. Browse the shop")}</Link></div>
      )}
    </main>
  );
}
