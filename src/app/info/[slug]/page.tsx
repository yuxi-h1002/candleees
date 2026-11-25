"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useLang } from "@/components/lang-provider";
import { SHOPPING, STUDIO } from "@/lib/studio";

const PAGES = {
  shipping: { section: SHOPPING.shipping, source: "https://www.kyorousoku.jp/guide/kiyaku.html#soryo" },
  terms: { section: SHOPPING.terms, source: "https://www.kyorousoku.jp/guide/kiyaku.html" },
  legal: { section: SHOPPING.legal, source: "https://www.kyorousoku.jp/guide/law.html" },
  privacy: { section: SHOPPING.privacy, source: "https://www.kyorousoku.jp/guide/pp.html" },
} as const;

/** Short bilingual summaries of the studio's shopping guide pages. */
export default function InfoPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, pick } = useLang();
  const page = PAGES[slug as keyof typeof PAGES];

  if (!page) {
    return (
      <main className="page-narrow">
        <div className="empty"><Link className="text-link" href="/">{t("トップへ", "Back to home")}</Link></div>
      </main>
    );
  }

  return (
    <main className="page-narrow info-page">
      <p className="eyebrow">{t("お買い物について", "Shopping guide")}</p>
      <h1 className="page-title">{pick(page.section.title)}</h1>
      {page.section.body.map((para, i) => <p key={i}>{pick(para)}</p>)}
      {slug === "legal" && SHOPPING.legalRows?.length ? (
        <div className="table-wrap">
          <table>
            <tbody>
              {SHOPPING.legalRows.map((row) => (
                <tr key={row.label.ja}>
                  <th scope="row">{pick(row.label)}</th>
                  <td>{pick(row.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {slug === "shipping" ? (
        <p>
          {t("お支払い方法：", "Payment: ")}
          {SHOPPING.payment.map((p) => pick(p)).join(t("、", " · "))}
        </p>
      ) : null}
      <p className="hint">
        {t("要約です。正式な内容は工房のサイトをご確認ください：", "This is a summary. The studio's own page is the official version: ")}
        <a className="text-link" href={page.source} rel="noreferrer" target="_blank">{page.source.replace("https://", "")}</a>
      </p>
      <p className="hint">{pick(STUDIO.company)} · TEL {STUDIO.tel}</p>
    </main>
  );
}
