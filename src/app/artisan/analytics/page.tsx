"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useLang } from "@/components/lang-provider";
import { AIBadge } from "@/components/ui";
import news from "@/data/news.json";
import { type Insight, liveCounters, monthlyReport } from "@/lib/ai-demo";
import { newForArtisan, useStore } from "@/lib/store";
import type { L } from "@/lib/types";

type NewsItem = { id: string; title: string; source: string; date: string; url: string; topic: string; why: L; image?: string; sample?: boolean };
const NEWS = news as { updatedAt: string; sample: boolean; items: NewsItem[] };
const ease = [0.22, 1, 0.36, 1] as const;

/** A number that eases to its new value whenever it changes. */
function Ticker({ value }: { value: number }) {
  const mv = useMotionValue(value);
  const rounded = useTransform(mv, (v) => Math.round(v).toLocaleString());
  useEffect(() => {
    const controls = animate(mv, value, { duration: 0.9, ease });
    return () => controls.stop();
  }, [mv, value]);
  return <motion.span>{rounded}</motion.span>;
}

function Sparkline({ values, className = "sparkline" }: { values: number[]; className?: string }) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 160},${36 - ((v - min) / Math.max(1, max - min)) * 32}`).join(" ");
  const last = pts.split(" ").pop()!.split(",");
  return (
    <svg aria-hidden="true" className={className} preserveAspectRatio="none" viewBox="-2 -2 166 42">
      <polyline fill="none" points={pts} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
      <circle cx={last[0]} cy={last[1]} fill="currentColor" r="2.6" />
    </svg>
  );
}

function Visual({ visual }: { visual: Insight["visual"] }) {
  const { pick } = useLang();
  if (visual.kind === "spark") return <Sparkline values={visual.values} />;
  if (visual.kind === "share") {
    return (
      <div aria-hidden="true" className="share-ring" style={{ ["--share" as string]: `${visual.value}%` }}>
        <span>{pick(visual.label)}</span>
      </div>
    );
  }
  const max = Math.max(...visual.values, 1);
  const many = visual.values.length > 3;
  return (
    <div aria-hidden="true" className={`mini-bars ${many ? "many" : ""}`}>
      {visual.values.map((v, i) => (
        <div className="mini-bar" data-on={i === visual.highlight} key={i}>
          <motion.span animate={{ height: `${Math.max(6, (v / max) * 100)}%` }} initial={{ height: "0%" }} transition={{ delay: 0.3 + i * 0.04, duration: 0.6, ease }} />
          {!many || i === visual.highlight ? <small>{pick(visual.labels[i])}</small> : <small>&nbsp;</small>}
        </div>
      ))}
    </div>
  );
}

function formatNewsDate(date: string, lang: "ja" | "en") {
  const [y, m, d] = date.split("-").map(Number);
  if (!d) return lang === "ja" ? `${y}年${m}月` : new Date(y, m - 1, 1).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
  return lang === "ja" ? `${y}年${m}月${d}日` : new Date(y, m - 1, d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function NewsCard({ item, i }: { item: NewsItem; i: number }) {
  const { t, pick, lang } = useLang();
  const [broken, setBroken] = useState(false);
  const body = (
    <>
      <div className="news-photo">
        {item.image && !broken ? (
          // Publisher's own preview image (og:image), shown as a link preview and not stored in this repo.
          // eslint-disable-next-line @next/next/no-img-element
          <img alt="" loading="lazy" onError={() => setBroken(true)} referrerPolicy="no-referrer" src={item.image} />
        ) : (
          <span>{item.source}</span>
        )}
        <span className="news-source">{item.source}</span>
      </div>
      <div className="news-body">
        <p className="news-date">{formatNewsDate(item.date, lang)}</p>
        <h3>{item.title}</h3>
        <p className="news-why"><span>{t("お店にとって", "Why it matters")}</span>{pick(item.why)}</p>
      </div>
    </>
  );
  return (
    <motion.div animate={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 14 }} transition={{ delay: 0.08 * i, duration: 0.5, ease }}>
      {item.url ? (
        <a className="news-card" href={item.url} rel="noreferrer" target="_blank">{body}</a>
      ) : (
        <article className="news-card">{body}</article>
      )}
    </motion.div>
  );
}

export default function Analytics() {
  const { t, pick, lang } = useLang();
  const s = useStore();
  const report = useMemo(() => monthlyReport(), []);
  const [counters, setCounters] = useState<(ReturnType<typeof liveCounters> & { now: number }) | null>(null);

  // counters are time-based, so they start after hydration
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- first reading after mount
    setCounters({ ...liveCounters(), now: Date.now() });
    const timer = window.setInterval(() => setCounters({ ...liveCounters(), now: Date.now() }), 3500);
    return () => window.clearInterval(timer);
  }, []);

  // requests this week = seeded demo baseline + any real requests made in this browser
  const now = counters?.now ?? 0;
  const realThisWeek = s && now ? s.customs.filter((c) => c.mine && now - new Date(c.createdAt).getTime() < 7 * 864e5).length : 0;
  const waiting = s ? newForArtisan(s) : 0;
  const hour = now ? new Date(now).getHours() : 9;
  const greeting = hour < 11 ? t("おはようございます", "Good morning") : hour < 18 ? t("こんにちは", "Good afternoon") : t("こんばんは", "Good evening");
  const visitsTotal = report.totals.visits.reduce((a, b) => a + b, 0);

  return (
    <div className="dash">
      <header className="dash-top">
        <div>
          <p className="eyebrow">{pick(report.month)} · {t("分析", "Analytics")}</p>
          <h1>{greeting}{lang === "ja" ? "。" : "."}</h1>
          <p>{t("今月のお店の様子を、ひと目でわかるようにまとめました。", "Here's how the shop is doing this month, at a glance.")}</p>
        </div>
        <div className="dash-top-meta">
          <AIBadge />
          <span>{t("デモデータ（シード付き乱数）", "Demo data (seeded pseudo-random)")}</span>
        </div>
      </header>

      {/* hero + live counters */}
      <section className="dash-row">
        <motion.article animate={{ opacity: 1, y: 0 }} className="dash-hero" initial={{ opacity: 0, y: 14 }} transition={{ duration: 0.55, ease }}>
          <p className="dash-hero-kicker">{t("今月のお店", "This month at your shop")}</p>
          <h2>
            {waiting
              ? t(`新しいご注文・ご相談が${waiting}件、あなたを待っています。`, `${waiting} new ${waiting === 1 ? "order or request is" : "orders and requests are"} waiting for you.`)
              : t("新しいご注文はすべて確認済みです。", "You're all caught up on new orders.")}
          </h2>
          <div className="dash-hero-stats">
            <div><strong>{report.totals.requestsThisMonth}</strong><span>{t("今月の特注のご相談", "custom requests this month")}</span></div>
            <div><strong>{visitsTotal.toLocaleString()}</strong><span>{t("30日間の訪問者", "visitors in 30 days")}</span></div>
          </div>
          <Sparkline className="dash-hero-spark" values={report.totals.visits} />
          <Link className="dash-hero-button" href="/artisan/orders">{t("注文を見る", "Open orders")} ↗</Link>
        </motion.article>

        <div className="kpi-stack">
          {[
            { tone: "lime", label: t("今日の訪問者", "Visitors today"), value: counters?.visitorsToday ?? 0, live: true },
            { tone: "lilac", label: t("いまデザイン中の人", "Designing a candle now"), value: counters?.designingNow ?? 0, live: true },
            { tone: "wax", label: t("今週の特注のご相談", "Custom requests this week"), value: report.totals.requestsThisWeek + realThisWeek, live: false },
          ].map((k, i) => (
            <motion.div animate={{ opacity: 1, y: 0 }} className="kpi" data-tone={k.tone} initial={{ opacity: 0, y: 14 }} key={k.label} transition={{ delay: 0.1 + i * 0.08, duration: 0.5, ease }}>
              <span className="kpi-label">{k.live ? <i className="live-dot" /> : null}{k.label}</span>
              <strong className="kpi-value"><Ticker value={k.value} /></strong>
              <span className="kpi-foot">{k.live ? t("ライブ · デモ", "Live · demo") : realThisWeek ? t(`うち実際の送信 ${realThisWeek}件`, `incl. ${realThisWeek} sent in this demo`) : t("デモデータ", "Demo data")}</span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* key insights */}
      <section className="dash-section">
        <div className="dash-section-head">
          <h2>{t("今月の気づき", "Key insights")}</h2>
          <AIBadge />
        </div>
        <div className="insight-grid">
          {report.insights.map((insight, i) => (
            <motion.article animate={{ opacity: 1, y: 0 }} className="insight-card" data-tone={insight.tone} initial={{ opacity: 0, y: 16 }} key={insight.id} transition={{ delay: 0.12 * i, duration: 0.55, ease }}>
              <div className="insight-metric">
                <strong>{insight.metric.value}</strong>
                <span>{pick(insight.metric.caption)}</span>
              </div>
              <div className="insight-visual"><Visual visual={insight.visual} /></div>
              <h3>{pick(insight.title)}</h3>
              <p>{pick(insight.body)}</p>
            </motion.article>
          ))}
        </div>
      </section>

      {/* news */}
      <section className="dash-section">
        <div className="dash-section-head">
          <h2>{t("工芸のニュース", "What's happening in craft")}</h2>
          <span className="dash-note">
            {NEWS.sample
              ? t("サンプル · 毎週月曜6時に更新", "Sample · updated Mondays 06:00 JST")
              : t(`更新：${NEWS.updatedAt.slice(0, 10)} · 毎週月曜`, `Updated ${NEWS.updatedAt.slice(0, 10)} · every Monday`)}
          </span>
        </div>
        <div className="news-grid">
          {NEWS.items.map((item, i) => <NewsCard i={i} item={item} key={item.id} />)}
        </div>
        <p className="dash-fine">{t("「お店にとって」はデモ用に書いた一言です（AI · デモ）。記事と写真は各メディアのものです。", "\"Why it matters\" lines are written for the demo (AI · Demo). Articles and photos belong to their publishers.")}</p>
      </section>
    </div>
  );
}
