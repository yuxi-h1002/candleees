"use client";

import Link from "next/link";
import { useState } from "react";
import { CandlePreview } from "@/components/design/candle-preview";
import { useLang } from "@/components/lang-provider";
import { yen } from "@/components/storefront";
import { PageHeader, Skeleton } from "@/components/ui";
import { MOTIFS } from "@/lib/design";
import { productById } from "@/lib/products";
import { StatusSelect } from "@/components/status-select";
import { ARTISAN_STATUS, formatDate, statusTone } from "@/lib/status";
import { mutate, useStore } from "@/lib/store";

type Filter = "custom" | "shop" | "inquiries";

export default function ArtisanOrders() {
  const s = useStore();
  const { t, pick, lang } = useLang();
  const [filter, setFilter] = useState<Filter>("custom");
  if (!s) return <Skeleton />;

  const newCustom = s.customs.filter((c) => c.status === "new" || c.unreadForArtisan).length;
  const newShop = s.orders.filter((o) => o.status === "new").length;
  const newInq = s.inquiries.filter((i) => i.status === "new").length;
  const tabs: [Filter, string, number][] = [
    ["custom", t("特注デザイン", "Custom designs"), newCustom],
    ["shop", t("ショップ注文", "Shop orders"), newShop],
    ["inquiries", t("お問い合わせ", "Inquiries"), newInq],
  ];

  return (
    <>
      <PageHeader eyebrow={t("注文", "Orders")} lede={t("特注のご相談、ショップのご注文、お問い合わせがここに届きます。", "Custom design requests, shop orders and contact-form messages all arrive here.")} title={t("注文とご相談", "Orders and requests")} />
      <nav className="tabs" aria-label={t("種類", "Type")}>
        {tabs.map(([id, label, n]) => (
          <button aria-pressed={filter === id} key={id} onClick={() => setFilter(id)} type="button">
            {label}{n ? <span className="nav-badge">{n}</span> : null}
          </button>
        ))}
      </nav>

      {filter === "custom" ? (
        <section className="order-list">
          {s.customs.map((c) => (
            <Link className="order-row link-row" href={`/artisan/orders/${c.id}`} key={c.id}>
              <CandlePreview className="mini" design={c.design} label={t("デザイン", "Design")} />
              <div>
                <p className="eyebrow">{c.customer.name} · {formatDate(c.createdAt, lang)}</p>
                <p className="order-title">{c.design.note || (c.design.mode === "photo" ? t("（参考写真あり）", "(reference photo)") : `${t("柄", "Motif")}: ${pick(MOTIFS.find((m) => m.id === c.design.motif)?.name) || "—"}`)}</p>
                <span className="muted small">{t(`メッセージ ${c.thread.length}件`, `${c.thread.length} messages`)}{c.unreadForArtisan ? ` · ${t("未読あり", "unread")}` : ""}</span>
              </div>
              <span className={`status ${statusTone(c.status)}`}>{pick(ARTISAN_STATUS[c.status])}</span>
            </Link>
          ))}
        </section>
      ) : null}

      {filter === "shop" ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>{t("日時", "Date")}</th>
                <th>{t("お客様", "Customer")}</th>
                <th>{t("商品", "Items")}</th>
                <th>{t("合計", "Total")}</th>
                <th>{t("状況", "Status")}</th>
              </tr>
            </thead>
            <tbody>
              {s.orders.map((o) => (
                <tr key={o.id}>
                  <td>{formatDate(o.createdAt, lang)}</td>
                  <td>{o.customer.name}<br /><span className="muted small">{o.customer.email}</span></td>
                  <td>{o.items.map((i) => `${pick(productById(i.productId)?.name)} × ${i.qty}`).join(" / ")}</td>
                  <td>{yen(o.total)}</td>
                  <td>
                    <StatusSelect onChange={(status) => mutate((d) => { const x = d.orders.find((y) => y.id === o.id); if (x) x.status = status; })} value={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {filter === "inquiries" ? (
        <section className="order-list">
          {!s.inquiries.length ? <div className="empty">{t("お問い合わせはまだありません。", "No inquiries yet.")}</div> : null}
          {s.inquiries.map((i) => (
            <article className="order-row inquiry" key={i.id}>
              <div>
                <p className="eyebrow">{i.name} · <a href={`mailto:${i.email}`}>{i.email}</a> · {formatDate(i.createdAt, lang)}</p>
                <p className="order-title">{i.message}</p>
              </div>
              <button
                className={i.status === "new" ? "small" : "small quiet"}
                onClick={() => mutate((d) => { const x = d.inquiries.find((y) => y.id === i.id); if (x) x.status = x.status === "new" ? "replied" : "new"; })}
                type="button"
              >
                {i.status === "new" ? t("対応済みにする", "Mark as handled") : t("対応済み", "Handled")}
              </button>
            </article>
          ))}
        </section>
      ) : null}
    </>
  );
}
