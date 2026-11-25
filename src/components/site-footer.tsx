"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { FooterMap } from "@/components/footer-map";
import { useLang } from "@/components/lang-provider";
import { Modal, toast } from "@/components/ui";
import { mutate, uid } from "@/lib/store";
import { SHOPPING, STUDIO } from "@/lib/studio";

function XIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path d="M4 4l16 16M20 4 4 20" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <rect height="18" rx="2" width="18" x="3" y="3" />
      <path d="M15.5 8h-1.8c-1 0-1.7.7-1.7 1.7V21M9.5 13h5.5" />
    </svg>
  );
}

const yen = (n: number) => `¥${n.toLocaleString("ja-JP")}`;

export function ContactForm({ onDone }: { onDone: () => void }) {
  const { t } = useLang();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const valid = name.trim() && /.+@.+\..+/.test(email) && message.trim();

  return (
    <form
      className="stack"
      onSubmit={(event) => {
        event.preventDefault();
        if (!valid) return;
        mutate((d) => {
          d.inquiries.unshift({ id: uid("inq"), name: name.trim(), email: email.trim(), message: message.trim(), createdAt: new Date().toISOString(), status: "new" });
        });
        toast(t("お問い合わせを送信しました", "Message sent to the studio"));
        onDone();
      }}
    >
      <label>
        {t("お名前", "Name")}
        <input autoComplete="name" onChange={(e) => setName(e.target.value)} value={name} />
      </label>
      <label>
        {t("メールアドレス", "Email")}
        <input autoComplete="email" inputMode="email" onChange={(e) => setEmail(e.target.value)} type="email" value={email} />
      </label>
      <label>
        {t("お問い合わせ内容", "Message")}
        <textarea onChange={(e) => setMessage(e.target.value)} value={message} />
      </label>
      <p className="hint">{t("デモ版：送信内容はこのブラウザ内に保存され、職人画面の「注文」に表示されます。", "Demo: your message is saved in this browser and appears on the artisan side under Orders.")}</p>
      <div className="button-row">
        <button disabled={!valid} type="submit">{t("送信する", "Send")}</button>
        <button className="quiet" onClick={onDone} type="button">{t("キャンセル", "Cancel")}</button>
      </div>
    </form>
  );
}

function StudioFooter() {
  const { t, pick } = useLang();
  const [contactOpen, setContactOpen] = useState(false);
  const telHref = `tel:+81${STUDIO.tel.replace(/^0/, "").replace(/-/g, "")}`;

  return (
    <footer className="studio-footer">
      <div className="studio-footer-inner">
        <div className="studio-footer-cols">
          <section>
            <h2 className="footer-label">{t("工房", "Studio")}</h2>
            <p className="footer-name">{pick(STUDIO.name)}</p>
            <p>{pick(STUDIO.company)}</p>
            <address>
              〒{STUDIO.postal} {STUDIO.address.ja}
              <span>{STUDIO.address.en}</span>
            </address>
            <a className="footer-link" href={STUDIO.mapsUrl} rel="noreferrer" target="_blank">{t("Google マップで開く", "Open in Google Maps")} ↗</a>
          </section>

          <section>
            <h2 className="footer-label">{t("営業時間・連絡先", "Hours & contact")}</h2>
            <dl className="footer-dl">
              <dt>{t("営業時間", "Hours")}</dt>
              <dd>{pick(STUDIO.hours)}</dd>
              <dt>{t("定休日", "Closed")}</dt>
              <dd>{pick(STUDIO.closed)}</dd>
              <dt>TEL</dt>
              <dd><a href={telHref}>{STUDIO.tel}</a></dd>
              <dt>FAX</dt>
              <dd>{STUDIO.fax}</dd>
            </dl>
            <button className="secondary small" onClick={() => setContactOpen(true)} type="button">{t("工房にお問い合わせ", "Contact the studio")}</button>
            <div className="footer-social">
              <a aria-label={`X @${STUDIO.social.x}`} href={`https://x.com/${STUDIO.social.x}`} rel="noreferrer" target="_blank"><XIcon /><span>@{STUDIO.social.x}</span></a>
              <a aria-label={`Facebook ${STUDIO.social.facebook}`} href={`https://www.facebook.com/${STUDIO.social.facebook}`} rel="noreferrer" target="_blank"><FacebookIcon /><span>{STUDIO.social.facebook}</span></a>
            </div>
          </section>

          <section>
            <h2 className="footer-label">{t("お買い物について", "Shopping")}</h2>
            <p className="footer-small-label">{t("お支払い方法", "Payment")}</p>
            <ul className="footer-list">
              {SHOPPING.payment.map((p) => <li key={p.en}>{pick(p)}</li>)}
            </ul>
            {SHOPPING.freeShippingThreshold ? (
              <p>{t(`${yen(SHOPPING.freeShippingThreshold)}以上のお買い上げで送料無料`, `Free shipping on orders of ${yen(SHOPPING.freeShippingThreshold)} or more`)}</p>
            ) : null}
            <ul className="footer-links">
              <li><Link href="/info/shipping">{t("送料・配送", "Shipping")}</Link></li>
              <li><Link href="/info/terms">{t("ご利用規約", "Terms")}</Link></li>
              <li><Link href="/info/legal">{t("特定商取引法に基づく表記", "Legal notice (特定商取引法)")}</Link></li>
              <li><Link href="/info/privacy">{t("個人情報の取り扱い", "Privacy")}</Link></li>
            </ul>
          </section>

          <section>
            <h2 className="footer-label">{t("アクセス", "Find us")}</h2>
            <FooterMap label={t("工房の地図", "Map to the studio")} lat={STUDIO.lat} lng={STUDIO.lng} />
          </section>
        </div>
      </div>
      <p className="footer-test">{t("これはテスト用のウェブサイトです。", "This is a test website.")}</p>

      <Modal label={t("工房にお問い合わせ", "Contact the studio")} onClose={() => setContactOpen(false)} open={contactOpen}>
        <div className="eyebrow">{pick(STUDIO.name)}</div>
        <h2>{t("工房にお問い合わせ", "Contact the studio")}</h2>
        <ContactForm onDone={() => setContactOpen(false)} />
      </Modal>
    </footer>
  );
}

/** Customer pages get the full studio footer; the artisan side keeps v2's simple test-site line. */
export function SiteFooter() {
  const pathname = usePathname();
  const { t } = useLang();
  if (pathname === "/artisan" || pathname.startsWith("/artisan/")) {
    return (
      <footer className="site-footer">
        <p>{t("これはテスト用のウェブサイトです。", "This is a test website.")}</p>
      </footer>
    );
  }
  return <StudioFooter />;
}
