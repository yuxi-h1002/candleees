"use client";

/**
 * Scripted stand-ins for every "AI" element on the site. Nothing here calls a model or an API:
 * each function returns the same shape a real AI call would, built locally from the request data
 * or from seeded pseudo-random demo data. Every place that shows this output carries an
 * "AI · Demo" badge.
 */

import { rng, seedFrom, weighted } from "@/lib/rng";
import type { L } from "@/lib/types";

// ---------------------------------------------------------------------------
// 1. Reference sketch: photo → soft 2–3 tone posterized ink sketch (design step 6c)
// ---------------------------------------------------------------------------

export type SketchResult = { sketch: string; tones: number; caption: L };

/** Reduce a photo to a soft, three-tone ink sketch on a transparent ground (canvas only, no upload). */
export function referenceSketch(photo: string, tones = 3): Promise<SketchResult> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => {
      const width = 240;
      const height = Math.round((img.height / img.width) * width) || width;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return reject(new Error("no canvas"));
      ctx.filter = "blur(1.6px) grayscale(1) contrast(1.15)";
      ctx.drawImage(img, 0, 0, width, height);
      ctx.filter = "none";
      const data = ctx.getImageData(0, 0, width, height);
      const px = data.data;

      // spread the levels around the photo's own brightness range
      let min = 255;
      let max = 0;
      for (let i = 0; i < px.length; i += 4) {
        const v = px[i];
        if (v < min) min = v;
        if (v > max) max = v;
      }
      const span = Math.max(1, max - min);
      // ink tones only: dark ink, mid grey, and paper (transparent)
      const palette = tones === 2 ? [[27, 27, 27, 225], [0, 0, 0, 0]] : [[27, 27, 27, 225], [120, 118, 112, 150], [0, 0, 0, 0]];
      for (let i = 0; i < px.length; i += 4) {
        const t = (px[i] - min) / span;
        const level = Math.min(palette.length - 1, Math.floor(t * palette.length));
        const [r, g, b, a] = palette[level];
        px[i] = r;
        px[i + 1] = g;
        px[i + 2] = b;
        px[i + 3] = a;
      }
      ctx.putImageData(data, 0, 0);
      resolve({
        sketch: canvas.toDataURL("image/png"),
        tones: palette.length,
        caption: {
          ja: "大まかな参考スケッチです。最終的な絵柄は職人が手で描きます。",
          en: "A rough reference. The artisan will paint the final design by hand.",
        },
      });
    };
    img.onerror = reject;
    img.src = photo;
  });
}

// ---------------------------------------------------------------------------
// 2. Analytics: seeded fake requests, visits and design sessions → plain-language insights
// ---------------------------------------------------------------------------

type Theme = "winter" | "wedding" | "memorial" | "gift" | "name" | "other";
type Source = "instagram" | "search" | "friends" | "x";
type DemoRequest = { month: 0 | 1; theme: Theme; abroad: boolean; source: Source };

export type Insight = {
  id: string;
  title: L;
  body: L;
  /** The one number to read at a glance, with a short caption. */
  metric: { value: string; caption: L };
  /** Card colour on the artisan dashboard. */
  tone: "lime" | "rose" | "lilac" | "wax";
  visual: { kind: "bars"; values: number[]; labels: L[]; highlight?: number } | { kind: "spark"; values: number[] } | { kind: "share"; value: number; label: L };
};

export type MonthlyReport = {
  month: L;
  insights: Insight[];
  totals: { requestsThisMonth: number; requestsLastMonth: number; requestsThisWeek: number; visits: number[] };
};

const DESIGN_STEPS: L[] = [
  { ja: "はじめに", en: "Welcome" },
  { ja: "和蝋燭とは", en: "Why" },
  { ja: "形", en: "Shape" },
  { ja: "蝋", en: "Wax" },
  { ja: "型", en: "Mold" },
  { ja: "仕上げ", en: "Layer" },
  { ja: "絵柄", en: "Design" },
  { ja: "完成", en: "Finish" },
  { ja: "送信", en: "Send" },
];

function demoData(now: Date) {
  const key = `${now.getFullYear()}-${now.getMonth()}`;
  const r = rng(seedFrom(`nakamura-${key}`));
  const winterSeason = [9, 10, 11, 0].includes(now.getMonth());

  const requests: DemoRequest[] = [];
  const monthCounts: [number, number] = [26 + Math.floor(r() * 8), 15 + Math.floor(r() * 6)];
  monthCounts.forEach((count, month) => {
    for (let i = 0; i < count; i += 1) {
      const theme = weighted<Theme>(r, [
        ["winter", month === 0 && winterSeason ? 9 : 2],
        ["wedding", 4],
        ["memorial", 3],
        ["gift", 4],
        ["name", 2],
        ["other", 3],
      ]);
      const abroad = r() < (month === 0 ? 0.42 : 0.3);
      const source = weighted<Source>(r, abroad ? [["instagram", 6], ["search", 2], ["friends", 1], ["x", 1]] : [["instagram", 2], ["search", 4], ["friends", 3], ["x", 2]]);
      requests.push({ month: month as 0 | 1, theme, abroad, source });
    }
  });

  // visitors per day over the last 30 days, gently rising toward the gift season
  const visits = Array.from({ length: 30 }, (_, i) => Math.round(38 + i * (winterSeason ? 1.4 : 0.4) + r() * 22));

  // design-flow sessions: how many people reached each step (the wax step loses the most)
  const started = 180 + Math.floor(r() * 60);
  const keep = [1, 0.92, 0.84, 0.47, 0.9, 0.93, 0.82, 0.95, 0.7];
  const reached: number[] = [];
  keep.reduce((n, k) => {
    const next = Math.round(n * (k - 0.03 + r() * 0.06));
    reached.push(next);
    return next;
  }, started);
  reached[0] = started;

  return { requests, visits, reached, r };
}

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

/** The "This month at your shop" letter. Every number in the text comes from the same data the visuals use. */
export function monthlyReport(now = new Date()): MonthlyReport {
  const { requests, visits, reached } = demoData(now);
  const thisMonth = requests.filter((q) => q.month === 0);
  const lastMonth = requests.filter((q) => q.month === 1);
  const insights: Insight[] = [];

  // 1. seasonal designs
  const winterNow = thisMonth.filter((q) => q.theme === "winter").length;
  const winterBefore = lastMonth.filter((q) => q.theme === "winter").length;
  const up = winterNow >= winterBefore;
  insights.push({
    id: "winter",
    title: { ja: "冬の絵柄の相談が増えています", en: "Winter designs are in demand" },
    body: up
      ? {
          ja: `今月はクリスマスやお正月の絵柄を希望するお客様が${winterNow}人いました（先月は${winterBefore}人）。冬の絵柄をお店に加えてみてはいかがでしょう。`,
          en: `${winterNow} customers asked for Christmas or New Year designs this month, up from ${winterBefore} last month. Consider adding a winter motif to the shop.`,
        }
      : {
          ja: `今月の冬の絵柄の相談は${winterNow}人で、先月の${winterBefore}人より少なめでした。`,
          en: `${winterNow} customers asked for Christmas or New Year designs this month, fewer than ${winterBefore} last month.`,
        },
    metric: { value: String(winterNow), caption: { ja: `冬の絵柄のご相談（先月 ${winterBefore}）`, en: `winter design requests (last month ${winterBefore})` } },
    tone: "rose",
    visual: { kind: "bars", values: [winterBefore, winterNow], labels: [{ ja: "先月", en: "Last month" }, { ja: "今月", en: "This month" }], highlight: 1 },
  });

  // 2. where people stop designing
  let worst = 1;
  for (let i = 1; i < reached.length; i += 1) {
    const loss = reached[i - 1] - reached[i];
    if (loss > reached[worst - 1] - reached[worst]) worst = i;
  }
  const stopped = reached[worst - 1] - reached[worst];
  const stepName = DESIGN_STEPS[worst];
  insights.push({
    id: "funnel",
    title: { ja: `「${stepName.ja}」で手が止まる方が多いようです`, en: `Most people pause at the ${stepName.en.toLowerCase()} step` },
    body: {
      ja: `ろうそくをデザインし始めた${reached[0]}人のうち、${stopped}人（${pct(stopped, reached[worst - 1])}%）が「${stepName.ja}」の画面でやめていました。${worst === 3 ? "それぞれの蝋の写真を短く載せると、選びやすくなるかもしれません。" : "この画面の説明を短くすると良いかもしれません。"}`,
      en: `Of the ${reached[0]} visitors who started designing, ${stopped} (${pct(stopped, reached[worst - 1])}%) stopped at the ${stepName.en.toLowerCase()} step. ${worst === 3 ? "A short photo of each wax might help." : "A shorter explanation on that screen might help."}`,
    },
    metric: { value: `${pct(stopped, reached[worst - 1])}%`, caption: { ja: `「${stepName.ja}」でやめた人`, en: `stopped at the ${stepName.en.toLowerCase()} step` } },
    tone: "lilac",
    visual: { kind: "bars", values: reached, labels: DESIGN_STEPS, highlight: worst },
  });

  // 3. customers from abroad
  const abroad = thisMonth.filter((q) => q.abroad);
  const share = pct(abroad.length, thisMonth.length);
  const insta = abroad.filter((q) => q.source === "instagram").length;
  insights.push({
    id: "abroad",
    title: { ja: "海外からのご注文", en: "Customers from outside Japan" },
    body: {
      ja: `今月の特注のご相談${thisMonth.length}件のうち${abroad.length}件（${share}%）が海外のお客様からでした。そのうち${insta}件はInstagramでお店を知った方です。`,
      en: `Visitors from outside Japan made up ${share}% of custom requests (${abroad.length} of ${thisMonth.length}). ${insta > abroad.length / 2 ? "Most" : `${insta}`} found you through Instagram.`,
    },
    metric: { value: `${share}%`, caption: { ja: "海外からの特注のご相談", en: "of custom requests from abroad" } },
    tone: "lime",
    visual: { kind: "share", value: share, label: { ja: "海外", en: "Outside Japan" } },
  });

  // 4. visits
  const firstHalf = visits.slice(0, 15).reduce((a, b) => a + b, 0);
  const secondHalf = visits.slice(15).reduce((a, b) => a + b, 0);
  const change = pct(secondHalf - firstHalf, firstHalf);
  insights.push({
    id: "visits",
    title: { ja: "お店を訪れる人", en: "Visitors to the shop" },
    body: {
      ja: `この2週間の訪問者は${secondHalf}人で、その前の2週間より${Math.abs(change)}%${change >= 0 ? "増えました" : "減りました"}。贈り物の季節が近づいています。`,
      en: `${secondHalf} people visited in the last two weeks, ${Math.abs(change)}% ${change >= 0 ? "more" : "fewer"} than the two weeks before. Gift season is coming.`,
    },
    metric: { value: `${change >= 0 ? "+" : ""}${change}%`, caption: { ja: "訪問者（直近2週間）", en: "visitors, last two weeks" } },
    tone: "wax",
    visual: { kind: "spark", values: visits },
  });

  const monthJa = `${now.getFullYear()}年${now.getMonth() + 1}月`;
  const monthEn = now.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  return {
    month: { ja: monthJa, en: monthEn },
    insights,
    totals: {
      requestsThisMonth: thisMonth.length,
      requestsLastMonth: lastMonth.length,
      requestsThisWeek: Math.max(3, Math.round(thisMonth.length * (Math.min(7, now.getDate()) / Math.max(7, now.getDate())))),
      visits,
    },
  };
}

/** Live counters: seeded by the date and a time slot, so every viewer sees the same "live" numbers. */
export function liveCounters(now = new Date()) {
  const day = now.toISOString().slice(0, 10);
  const minutes = now.getHours() * 60 + now.getMinutes();
  const slot = Math.floor((minutes * 60 + now.getSeconds()) / 7); // changes every 7 seconds
  const base = rng(seedFrom(`visitors-${day}`));
  const perMinute = 0.06 + base() * 0.05;
  const r = rng(seedFrom(`tick-${day}-${slot}`));
  return {
    visitorsToday: Math.round(12 + minutes * perMinute + r() * 2),
    designingNow: 1 + Math.floor(r() * 5),
  };
}
