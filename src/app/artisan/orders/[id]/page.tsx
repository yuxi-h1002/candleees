"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import Image from "@/components/k-image";
import { ChatThread } from "@/components/chat-thread";
import { CandlePreview } from "@/components/design/candle-preview";
import { useLang } from "@/components/lang-provider";
import { StatusSelect } from "@/components/status-select";
import { AIBadge, Skeleton } from "@/components/ui";
import { FINISHES, MOTIFS, SHAPES, SIZES, WAXES } from "@/lib/design";
import { ARTISAN_STATUS, STATUS_ORDER, formatDate } from "@/lib/status";
import { mutate, useStore } from "@/lib/store";

/** One custom request: the customer's design preview, note, reference, and the chat with a reply box. */
export default function CustomRequest() {
  const { id } = useParams<{ id: string }>();
  const s = useStore();
  const { t, pick, lang } = useLang();
  if (!s) return <Skeleton />;
  const order = s.customs.find((c) => c.id === id);
  if (!order) return <div className="empty"><Link className="text-link" href="/artisan/orders">{t("注文一覧へ", "Back to orders")}</Link></div>;
  const d = order.design;

  const rows: [string, string][] = [
    [t("形", "Shape"), d.shape === "custom" ? `${t("お客様の希望", "Requested")}: ${d.customShape || "—"}` : pick(SHAPES.find((x) => x.id === d.shape)?.name)],
    [t("大きさ", "Size"), d.size === "custom" ? `${t("お客様の希望", "Requested")}: ${d.customSize || "—"}` : pick(SIZES.find((x) => x.id === d.size)?.name)],
    [t("蝋", "Wax"), pick(WAXES.find((x) => x.id === d.wax)?.name)],
    [t("仕上げ", "Finish"), pick(FINISHES.find((x) => x.id === d.finish)?.name)],
    [t("絵柄の伝え方", "Design brief"), d.mode === "motif" ? `${t("柄", "Motif")}: ${pick(MOTIFS.find((m) => m.id === d.motif)?.name) || "—"}` : d.mode === "describe" ? t("言葉・音声メモ", "Typed or spoken note") : t("参考写真", "Reference photo")],
  ];

  const setStatus = (status: typeof order.status) => mutate((draft) => {
    const c = draft.customs.find((x) => x.id === order.id);
    if (c) c.status = status;
  });

  return (
    <>
      <Link className="crumbs" href="/artisan/orders">← {t("注文一覧", "All orders")}</Link>
      <header className="request-head">
        <div>
          <p className="eyebrow">{t("特注デザイン", "Custom design")} · {formatDate(order.createdAt, lang)}</p>
          <h1 className="request-title">{order.customer.name}</h1>
          <a className="muted" href={`mailto:${order.customer.email}`}>{order.customer.email}</a>
        </div>
        <StatusSelect onChange={setStatus} value={order.status} />
      </header>

      <ol className="status-track" aria-label={t("進み具合", "Progress")}>
        {STATUS_ORDER.map((st) => (
          <li data-done={STATUS_ORDER.indexOf(st) <= STATUS_ORDER.indexOf(order.status)} key={st}>
            <button onClick={() => setStatus(st)} type="button">{pick(ARTISAN_STATUS[st])}</button>
          </li>
        ))}
      </ol>

      <div className="request-layout">
        <section className="request-design">
          <div className="request-preview">
            <CandlePreview design={d} flame label={t("お客様のデザイン", "The customer's design")} />
          </div>
          <dl className="summary-list">
            {rows.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          {d.note ? (
            <div className="design-note">
              <p className="eyebrow">{t("デザインメモ（入力または音声）", "Design note (typed or transcribed)")}</p>
              <p>{d.note}</p>
            </div>
          ) : null}
          {d.photo ? (
            <div className="reference-pair">
              <figure>
                <div className="reference-img"><Image alt={t("お客様の参考写真", "Customer's reference photo")} fill sizes="200px" src={d.photo} unoptimized /></div>
                <figcaption>{t("参考写真", "Reference photo")}</figcaption>
              </figure>
              {d.sketch ? (
                <figure>
                  <div className="reference-img stone"><Image alt={t("参考スケッチ", "Reference sketch")} fill sizes="200px" src={d.sketch} unoptimized /></div>
                  <figcaption><AIBadge label={t("参考スケッチ", "Sketch")} /></figcaption>
                </figure>
              ) : null}
            </div>
          ) : null}
        </section>

        <section className="request-chat">
          <h2 className="dash-heading">{t("メッセージ", "Messages")}</h2>
          <ChatThread as="artisan" order={order} />
        </section>
      </div>
    </>
  );
}
