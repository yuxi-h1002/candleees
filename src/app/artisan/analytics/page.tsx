"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useLang } from "@/components/lang-provider";
import { AIBadge, PageHeader } from "@/components/ui";
import news from "@/data/news.json";
import { type Insight, liveCounters, monthlyReport } from "@/lib/ai-demo";
import { useStore } from "@/lib/store";
import type { L } from "@/lib/types";

type NewsItem = { id: string; title: string; source: string; date: string; url: string; topic: string; why: L; sample?: boolean };
const NEWS = news as { updatedAt: string; sample: boolean; items: NewsItem[] };

/** A number that eases to its new value whenever it changes. */
function Ticker({ value }: { value: number }) {
  const mv = useMotionValue(value);
  const rounded = useTransform(mv, (v) => Math.round(v).toLocaleString());
  useEffect(() => {
    const controls = animate(mv, value, { duration: 0.9, ease: [0.22, 1, 0.36, 1] });
    return () => controls.stop();
  }, [mv, value]);
  return <motion.strong>{rounded}</motion.strong>;
}

function Sparkline({ values }: { values: number[] }) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 160},${36 - ((v - min) / Math.max(1, max - min)) * 32}`).join(" ");
  const last = pts.split(" ").pop()!.split(",");
  return (
    <svg aria-hidden="true" className="sparkline" viewBox="-2 -2 166 42">
      <polyline fill="none" points={pts} stroke="currentColor" strokeWidth="1.2" />
      <circle cx={last[0]} cy={last[1]} fill="currentColor" r="2.4" />
    </svg>
  );
}

function Visual({ visual }: { visual: Insight["visual"] }) {
  const { pick } = useLang();
  if (visual.kind === "spark") return <Sparkline values={visual.values} />;
  if (visual.kind === "share") {
    return (
      <div className="share-bar" aria-hidden="true">
        <span style={{ width: `${visual.value}%` }} />
        <small>{visual.value}% · {pick(visual.label)}</small>
      </div>
    );
  }
  const max = Math.max(...visual.values, 1);
  const many = visual.values.length > 3;
  return (
    <div className={`mini-bars ${many ? "many" : ""}`} aria-hidden="true">
      {visual.values.map((v, i) => (
        <div className="mini-bar" data-on={i === visual.highlight} key={i}>
          <span style={{ height: `${Math.max(4, (v / max) * 100)}%` }} />
          {!many || i === visual.highlight ? <small>{pick(visual.labels[i])}{!many ? ` · ${v}` : ""}</small> : <small aria-hidden="true">&nbsp;</small>}
        </div>
      ))}
    </div>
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

  return (
    <div className="analytics">
      <PageHeader eyebrow={t("分析", "Analytics")} title={t("今月のお店", "This month at your shop")} />
      <div className="row analytics-meta">
        <AIBadge />
        <span className="small muted">{t("デモデータ（シード付き乱数）から作成しています。", "Written from demo data (seeded pseudo-random numbers).")}</span>
      </div>

      <section aria-label={t("いまの様子", "Right now")} className="dash-stats live-stats">
        <div>
          <span className="eyebrow"><i className="live-dot" />{t("今日の訪問者", "Visitors today")}</span>
          <Ticker value={counters?.visitorsToday ?? 0} />
          <span className="small muted">{t("デモデータ", "demo data")}</span>
        </div>
        <div>
          <span className="eyebrow"><i className="live-dot" />{t("いまデザイン中の人", "Designing a candle now")}</span>
          <Ticker value={counters?.designingNow ?? 0} />
          <span className="small muted">{t("デモデータ", "demo data")}</span>
        </div>
        <div>
          <span className="eyebrow">{t("今週の特注のご相談", "Custom requests this week")}</span>
          <Ticker value={report.totals.requestsThisWeek + realThisWeek} />
          <span className="small muted">{t("デモデータ", "demo data")}{realThisWeek ? t(`（うち実際の送信 ${realThisWeek}件）`, ` (incl. ${realThisWeek} sent in this demo)`) : ""}</span>
        </div>
      </section>

      <section className="letter">
        <header className="letter-head">
          <p className="eyebrow">{pick(report.month)}</p>
          <h2>{t("今月のお店", "This month at your shop")}</h2>
          <p>{t("いつもありがとうございます。今月のお店の様子を、短くまとめました。", "Here is a short note on how the shop did this month.")}</p>
        </header>
        <ol className="insights">
          {report.insights.map((insight, i) => (
            <motion.li animate={{ opacity: 1, y: 0 }} initial={{ opacity: 0, y: 12 }} key={insight.id} transition={{ delay: 0.15 * i, duration: 0.5 }}>
              <div className="insight-text">
                <h3>{pick(insight.title)}</h3>
                <p>{pick(insight.body)}</p>
              </div>
              <Visual visual={insight.visual} />
            </motion.li>
          ))}
        </ol>
      </section>

      <section className="news">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{t("工芸のニュース", "What's happening in craft")}</p>
            <h2>{t("工芸のニュース", "What's happening in craft")}</h2>
          </div>
          <AIBadge />
        </div>
        <p className="small muted">
          {NEWS.sample
            ? t("サンプルです。毎週月曜6時（日本時間）に Google ニュースから更新されます。", "Sample items. Updated from Google News every Monday at 06:00 JST.")
            : t(`更新：${NEWS.updatedAt.slice(0, 10)}（毎週月曜）`, `Updated ${NEWS.updatedAt.slice(0, 10)} (every Monday)`)}
        </p>
        <div className="news-grid">
          {NEWS.items.map((item) => {
            const body = (
              <>
                <p className="eyebrow">{item.source} · {new Date(item.date).toLocaleDateString(lang === "ja" ? "ja-JP" : "en-GB", { month: "short", day: "numeric" })}</p>
                <h3>{item.title}</h3>
                <p className="news-why"><span>{t("お店にとって", "Why it matters")}</span>{pick(item.why)}</p>
              </>
            );
            return item.url ? (
              <a className="news-card" href={item.url} key={item.id} rel="noreferrer" target="_blank">{body}</a>
            ) : (
              <article className="news-card" key={item.id}>{body}</article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
