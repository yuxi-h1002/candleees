#!/usr/bin/env node
/**
 * scrape-kyorousoku.mjs
 *
 * Re-runnable, dependency-free scraper (Node 18+, global fetch) for
 * https://www.kyorousoku.jp (京蝋燭なかむら / Nakamura Rousoku, Fushimi, Kyoto).
 *
 * It fetches the content pages, the footer shopping-guide/legal pages, every
 * shop category (/shopping/?ca=1..11, following pagination) and every product
 * detail page, and writes the raw extracted text to data/scrape/raw.json:
 *   - pages[key].lines   : visible text of the main column, one line per block;
 *                          text baked into images is kept as "[IMG: <alt>]"
 *   - pages[key].tables  : table rows as arrays of cell text
 *   - site               : footer/header facts (hours, tel/fax, social links, email, ...)
 *   - categories / products : listing + detail-page fields for each product
 *
 * src/lib/products.ts and src/lib/studio.ts are curated BY HAND from raw.json
 * (English translations, glosses, slugs). This script does not touch them.
 *
 * Politeness / scope rules:
 *   - requests are sequential, ~0.5 s apart;
 *   - only HTML pages are requested. Images, CSS, fonts, icons and PDFs are
 *     never downloaded (fetchHtml refuses such URLs); image text is read from
 *     the <img alt="..."> attribute only.
 *
 * Usage:  node scripts/scrape-kyorousoku.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const BASE = "https://www.kyorousoku.jp";
const OUT = resolve(dirname(fileURLToPath(import.meta.url)), "../data/scrape/raw.json");
const DELAY_MS = 500;

const PAGES = {
  top: "/",
  concept: "/concept/",
  about: "/about/",
  history: "/history/",
  flow: "/flow/",
  knowledge: "/knowledge/",
  custommade: "/custommade/",
  shop: "/shop/",
  time: "/time/",
  contact: "/contact/",
  // footer "ショッピングガイド" links
  guide: "/guide/", // お買い物の流れ
  terms: "/guide/kiyaku.html", // ご利用規約 (payment, 送料 #soryo, shipping, returns)
  law: "/guide/law.html", // 特定商取引法に基づく表記
  privacy: "/guide/pp.html", // 個人情報保護方針
};
const CATEGORY_NUMBERS = Array.from({ length: 11 }, (_, i) => i + 1);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let lastRequest = 0;

async function fetchHtml(url) {
  if (/\.(jpe?g|png|gif|webp|svg|ico|css|js|woff2?|ttf|otf|eot|pdf)(\?|#|$)/i.test(new URL(url).pathname)) {
    throw new Error(`refusing to fetch non-HTML asset: ${url}`);
  }
  const wait = lastRequest + DELAY_MS - Date.now();
  if (wait > 0) await sleep(wait);
  lastRequest = Date.now();
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; demo-site-text-scraper)", Accept: "text/html" } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const type = res.headers.get("content-type") || "";
  if (!type.includes("text/html")) throw new Error(`unexpected content-type ${type} for ${url}`);
  process.stderr.write(`fetched ${url}\n`);
  return await res.text();
}

// ---------- HTML -> text helpers (regex based; the site is simple, table-laid-out HTML) ----------

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", yen: "¥", times: "×", copy: "©" };
const decode = (s) =>
  s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => {
    if (e[0] === "#") return String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return ENTITIES[e.toLowerCase()] ?? m;
  });

const clean = (s) =>
  decode(s)
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t\u00a0\u3000]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i"));
  return m ? (m[2] ?? m[3]) : undefined;
};

/** Inline-level text of a fragment: tags stripped, <br> -> newline, img alt kept. */
function inlineText(html) {
  return clean(
    html
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, "")
      .replace(/<img\b[^>]*>/gi, (t) => {
        const alt = (attr(t, "alt") || "").trim();
        return alt ? `[IMG: ${alt}]` : "";
      })
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, "")
  );
}

/** Block-level lines of a fragment. */
function toLines(html) {
  const text = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|noscript|select)[\s\S]*?<\/\1>/gi, "")
    .replace(/<img\b[^>]*>/gi, (t) => {
      const alt = (attr(t, "alt") || "").trim();
      return alt ? `\n[IMG: ${alt}]\n` : "";
    })
    .replace(/<\/?(br|p|div|li|ul|ol|tr|table|h[1-6]|dt|dd|dl|section|article)\b[^>]*>/gi, "\n")
    .replace(/<(td|th)\b[^>]*>/gi, " | ")
    .replace(/<[^>]+>/g, "");
  return clean(text)
    .split("\n")
    .map((l) => l.replace(/^[ |]+$/, "").trim())
    .filter(Boolean);
}

function tables(html) {
  const out = [];
  for (const [, t] of html.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)) {
    // skip layout tables that contain nested tables
    if (/<table\b/i.test(t)) continue;
    const rows = [];
    for (const [, tr] of t.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
      const cells = [...tr.matchAll(/<(td|th)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((m) => inlineText(m[2]));
      if (cells.some(Boolean)) rows.push(cells);
    }
    if (rows.length) out.push(rows);
  }
  return out;
}

/** Main column: from the breadcrumb to the "page top" link (drops header/side/footer). */
function mainHtml(html) {
  const start = html.search(/class="pankuzu"/);
  let end = html.search(/class="f_page-up"/);
  if (end < 0) end = html.length;
  return start >= 0 ? html.slice(start, end) : html;
}

function pageRecord(url, html) {
  const main = mainHtml(html);
  const title = inlineText((html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || "");
  return { url, title, lines: toLines(main), tables: tables(main) };
}

// ---------- site-wide facts (header / sidebar / footer) ----------

function siteFacts(topHtml, shopHtml) {
  const text = toLines(topHtml).join("\n");
  const hrefs = [...topHtml.matchAll(/href="([^"]+)"/g)].map((m) => decode(m[1]));
  const alts = [...topHtml.matchAll(/<img\b[^>]*>/gi)].map((m) => attr(m[0], "alt") || "").filter(Boolean);
  // e-mail is obfuscated with JS; the <noscript> fallback holds it split by HTML comments
  const nos = (shopHtml.match(/<noscript>([\s\S]*?)<\/noscript>/i) || [])[1] || "";
  const email = nos.replace(/<!--[\s\S]*?-->/g, "").replace(/\s+/g, "");
  const footerNav = [...topHtml.matchAll(/<a\b[^>]*href="([^"]*guide[^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)].map((m) => ({
    href: new URL(decode(m[1]), BASE + "/").href,
    text: inlineText(m[2]),
  }));
  return {
    hoursLine: (text.match(/【営業時間】[^\n]*/) || [])[0],
    // the studio's own address (the top page's news column also quotes other addresses)
    address: (text.match(/〒612-\d{4}[^\n]*/) || [])[0],
    telFax: [...new Set(alts.filter((a) => /^(TEL|FAX)\./.test(a)))],
    freeShippingBanner: alts.find((a) => /送料無料/.test(a)),
    paymentLine: (text.match(/お支払いは[^\n]*/) || [])[0],
    cardsAlt: alts.find((a) => /VISA/.test(a)),
    // profile links in the sidebar (news posts also link to individual Instagram posts / YouTube videos)
    social: [...new Set(hrefs.filter((h) => /\/\/(www\.)?(twitter\.com|x\.com|facebook\.com|instagram\.com)\/(?!p\/)[^/?]+/.test(h)))],
    videos: [...new Set(hrefs.filter((h) => /youtube\.com|youtu\.be/.test(h)))],
    email: /@/.test(email) ? email : undefined,
    guideLinks: [...new Map(footerNav.map((l) => [l.href + l.text, l])).values()],
  };
}

// ---------- shop ----------

function parseListing(html) {
  const items = [];
  for (const [, li] of html.matchAll(/<li>\s*([\s\S]*?)<\/li>/gi)) {
    const pid = (li.match(/\?pid=([0-9-]+)/) || [])[1];
    const name = (li.match(/<h3 class="title">([\s\S]*?)<\/h3>/) || [])[1];
    if (!pid || !name) continue;
    items.push({
      pid,
      name: inlineText(name),
      summary: inlineText((li.match(/<div class="comment">([\s\S]*?)<\/div>/) || [])[1] || ""),
      priceText: inlineText((li.match(/<div class="price">([\s\S]*?)<\/div>/) || [])[1] || ""),
      badges: [...li.matchAll(/<div class="icon">[\s\S]*?<\/div>/g)].flatMap((m) => toLines(m[0])),
    });
  }
  const next = html.match(/<li class="next"><a href="([^"]+)"/);
  const catName = inlineText((html.match(/<div class="ma_b30"><img[^>]*alt="([^"]*)"/) || [])[1] || "");
  const empty = /ただいま準備中/.test(html);
  return { items, next: next ? decode(next[1]) : null, catName, empty };
}

function parseDetail(html) {
  const area = (html.match(/<div class="detail_area">([\s\S]*?)<!--detail_area end-->/) || [])[1] || "";
  const name = inlineText((area.match(/<h3 class="title">([\s\S]*?)<\/h3>/) || [])[1] || "");
  const spec = {};
  const specTable = (area.match(/<td class="txtarea">([\s\S]*?)<\/table>/) || [])[1] || "";
  for (const [, tr] of specTable.matchAll(/<tr>([\s\S]*?)<\/tr>/gi)) {
    const th = tr.match(/<th\b[^>]*>([\s\S]*?)<\/th>/i);
    const td = tr.match(/<td\b[^>]*>([\s\S]*?)<\/td>/i);
    if (!th || !td) continue;
    const key = inlineText(th[1]);
    const options = [...td[1].matchAll(/<option value="[^"]+">([\s\S]*?)<\/option>/g)].map((m) => inlineText(m[1]));
    spec[key] = options.length ? { options } : inlineText(td[1]).replace(/\n?詳しくはこちら$/, "");
  }
  const sections = {};
  for (const [, h, body] of area.matchAll(/<h4>([\s\S]*?)<\/h4>\s*<div class="comment">([\s\S]*?)<\/div>/g)) {
    sections[inlineText(h)] = inlineText(body);
  }
  const breadcrumb = inlineText((html.match(/<p class="pankuzu">([\s\S]*?)<\/p>/) || [])[1] || "");
  return { name, spec, sections, breadcrumb };
}

const yen = (s) => {
  const m = (s || "").replace(/,/g, "").match(/[￥¥]\s*(\d+)/);
  return m ? Number(m[1]) : undefined;
};

async function main() {
  const pages = {};
  const html = {};
  for (const [key, path] of Object.entries(PAGES)) {
    const url = BASE + path;
    html[key] = await fetchHtml(url);
    pages[key] = pageRecord(url, html[key]);
  }
  const site = siteFacts(html.top, html.shop);
  delete pages.top.tables; // the top page is mostly news; keep its lines only

  const categories = [];
  const products = [];
  const seen = new Map();
  for (const ca of CATEGORY_NUMBERS) {
    let url = `${BASE}/shopping/?ca=${ca}`;
    const cat = { ca, url, name: "", empty: false, pages: 0, pids: [] };
    while (url) {
      const page = parseListing(await fetchHtml(url));
      cat.pages++;
      cat.name ||= page.catName;
      cat.empty ||= page.empty && page.items.length === 0;
      for (const it of page.items) {
        cat.pids.push(it.pid);
        if (seen.has(it.pid)) {
          seen.get(it.pid).alsoInCategories.push(ca);
          continue;
        }
        const rec = { pid: it.pid, ca, categoryName: "", listing: it, alsoInCategories: [] };
        seen.set(it.pid, rec);
        products.push(rec);
      }
      url = page.next ? new URL(page.next, `${BASE}/shopping/`).href : null;
    }
    categories.push(cat);
  }
  for (const p of products) {
    p.categoryName = categories.find((c) => c.ca === p.ca)?.name || "";
    p.sourceUrl = `${BASE}/shopping/?pid=${p.pid}&ca=${p.ca}`;
    const d = parseDetail(await fetchHtml(p.sourceUrl));
    p.detail = d;
    p.price = yen(d.spec["価格"]) ?? yen(p.listing.priceText);
  }

  const raw = {
    source: BASE,
    scrapedAt: new Date().toISOString(),
    note: "Raw text only (img alt text kept as [IMG: ...]). src/lib/products.ts and studio.ts are curated by hand from this file.",
    site,
    pages,
    categories,
    products,
  };
  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify(raw, null, 2) + "\n", "utf8");
  process.stderr.write(`wrote ${OUT}: ${Object.keys(pages).length} pages, ${categories.length} categories, ${products.length} products\n`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
