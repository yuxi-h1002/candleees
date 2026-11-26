#!/usr/bin/env node
/**
 * Pulls Google News RSS for a few craft / candle queries and writes src/data/news.json,
 * which the artisan Analytics page reads ("工芸のニュース / What's happening in craft").
 *
 * Runs weekly in GitHub Actions (.github/workflows/fetch-news.yml, Monday 06:00 JST) and commits
 * the result. Run locally with `npm run fetch:news`. No dependencies (Node 18+ global fetch).
 *
 * The "why it matters" line is a fixed, per-topic sentence (no AI call): this is a demo.
 * Each item also gets the publisher's preview image URL (og:image) when it can be found.
 * If every feed fails, the existing news.json is left untouched.
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "src/data/news.json");
const PER_QUERY = 2;
const MAX_ITEMS = 6;

const QUERIES = [
  {
    topic: "kyoto-craft",
    q: "京都 伝統工芸",
    hl: "ja",
    gl: "JP",
    why: { ja: "京都の工芸の動きは、お店の見せ方や催しの参考になります。", en: "What other Kyoto crafts are doing can shape how the shop presents itself." },
  },
  {
    topic: "wa-rousoku",
    q: "和蝋燭",
    hl: "ja",
    gl: "JP",
    why: { ja: "和ろうそくの話題は、そのままお店の追い風になります。", en: "Attention on Japanese candles directly helps the studio." },
  },
  {
    topic: "candle-trend",
    q: "candle trend Japan",
    hl: "en-US",
    gl: "US",
    why: { ja: "海外のろうそくの流行は、英語での商品説明や絵柄選びの参考になります。", en: "Candle trends abroad can guide English product copy and motif choices." },
  },
  {
    topic: "home-fragrance",
    q: "home fragrance candle market",
    hl: "en-US",
    gl: "US",
    why: { ja: "ススの少なさや植物の蝋は、海外の買い手が重視する点です。", en: "Low soot and plant wax are what many overseas buyers look for." },
  },
];

const decode = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();

const tag = (xml, name) => {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  return m ? decode(m[1]) : "";
};

/**
 * Best effort: follow the article link and read the publisher's own preview image (og:image), which the
 * dashboard shows as a link preview (the image is never downloaded into the repo). Google News links
 * sometimes stay on news.google.com; then there is no image and the card shows the source name instead.
 */
async function previewImage(url) {
  try {
    const res = await fetch(url, { redirect: "follow", headers: { "User-Agent": "Mozilla/5.0 artisanwebsite-candle-news/1.0" }, signal: AbortSignal.timeout(10000) });
    if (!res.ok || new URL(res.url).hostname.endsWith("news.google.com")) return undefined;
    const html = (await res.text()).slice(0, 400000);
    const m = html.match(/<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)/i) || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:image["']/i);
    return m ? decode(m[1]) : undefined;
  } catch {
    return undefined;
  }
}

async function fetchQuery({ q, hl, gl, topic, why }) {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=${hl}&gl=${gl}&ceid=${gl}:${hl.split("-")[0]}`;
  const res = await fetch(url, { headers: { "User-Agent": "artisanwebsite-candle-news/1.0" } });
  if (!res.ok) throw new Error(`${q}: HTTP ${res.status}`);
  const xml = await res.text();
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
  return items.slice(0, PER_QUERY).map((item, i) => {
    const source = tag(item, "source") || "Google News";
    // Google News titles end with " - Source"; drop the suffix since the source is shown separately
    const title = tag(item, "title").replace(new RegExp(`\\s+-\\s+${source.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`), "");
    const date = new Date(tag(item, "pubDate") || Date.now());
    return {
      id: `${topic}-${i}-${date.getTime()}`,
      topic,
      title,
      source,
      date: date.toISOString().slice(0, 10),
      url: tag(item, "link"),
      why,
    };
  });
}

async function main() {
  const results = await Promise.allSettled(QUERIES.map(fetchQuery));
  const items = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
  results.forEach((r, i) => r.status === "rejected" && console.warn(`fetch-news: ${QUERIES[i].q} failed: ${r.reason?.message ?? r.reason}`));

  if (!items.length) {
    console.warn("fetch-news: no items fetched; keeping the existing news.json");
    return;
  }

  // newest first, but keep a mix of topics
  const seen = new Set();
  const mixed = [];
  for (const item of items.sort((a, b) => b.date.localeCompare(a.date))) {
    if (seen.has(item.url)) continue;
    seen.add(item.url);
    mixed.push(item);
  }
  const picked = mixed.slice(0, MAX_ITEMS);
  for (const item of picked) {
    const image = await previewImage(item.url);
    if (image) item.image = image;
  }
  const out = { updatedAt: new Date().toISOString(), sample: false, items: picked };

  let previous = "";
  try {
    previous = await readFile(OUT, "utf8");
  } catch {
    // first run
  }
  const next = `${JSON.stringify(out, null, 2)}\n`;
  if (previous && JSON.stringify(JSON.parse(previous).items) === JSON.stringify(out.items)) {
    console.log("fetch-news: no new items");
    return;
  }
  await writeFile(OUT, next);
  console.log(`fetch-news: wrote ${out.items.length} item(s) to src/data/news.json`);
}

main().catch((error) => {
  console.error("fetch-news failed:", error);
  process.exitCode = 1;
});
