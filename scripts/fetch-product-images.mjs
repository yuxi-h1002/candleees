#!/usr/bin/env node
/**
 * Downloads each product's main photo from the studio's own online shop (kyorousoku.jp),
 * at the client's request, into public/images/products/<product-id>.<jpg|png|gif>, and writes
 * src/lib/product-images.json ({ "<product-id>": "/images/products/<product-id>.jpg" }).
 *
 * The photo is the first /shopping/product_img/<pid>_N.<ext> referenced on the product page, where
 * <pid> is the pid in each product's sourceUrl (src/lib/products.ts). Requests are sequential, ~0.5 s apart.
 * Existing files are skipped; pass --force to download again. optimize-assets.mjs then sizes them.
 *
 * Usage: node scripts/fetch-product-images.mjs [--force]
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "public/images/products");
const MAP = path.join(ROOT, "src/lib/product-images.json");
const FORCE = process.argv.includes("--force");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  // only the PRODUCTS list (CATEGORIES above it also has id fields)
  const file = await readFile(path.join(ROOT, "src/lib/products.ts"), "utf8");
  const source = file.slice(file.indexOf("export const PRODUCTS"));
  // pair each product id with its sourceUrl pid, in file order
  const products = [...source.matchAll(/id: "([^"]+)",[\s\S]*?sourceUrl: "([^"]+)"/g)].map(([, id, url]) => ({ id, url, pid: new URL(url).searchParams.get("pid") }));
  await mkdir(OUT_DIR, { recursive: true });

  const map = {};
  let fetched = 0;
  for (const { id, url: page, pid } of products) {
    if (!pid) continue;
    const existing = ["jpg", "png", "gif"].find((ext) => existsSync(path.join(OUT_DIR, `${id}.${ext}`)));
    if (existing && !FORCE) {
      map[id] = `/images/products/${id}.${existing}`;
      continue;
    }
    let url = `https://www.kyorousoku.jp/shopping/product_img/${pid}_1.jpg`;
    try {
      // the main photo isn't always _1.jpg: read the product page and take its first product image
      const html = await (await fetch(page, { headers: { "User-Agent": "Mozilla/5.0 artisanwebsite-candle/1.0" } })).text();
      const found = html.match(new RegExp(`product_img/(${pid}_\\d+\\.(?:jpe?g|png|gif))`, "i"));
      if (found) url = `https://www.kyorousoku.jp/shopping/product_img/${found[1]}`;
      await sleep(500);
    } catch {
      // fall back to the usual _1.jpg
    }
    const ext = (url.match(/\.(jpe?g|png|gif)$/i)?.[1] ?? "jpg").toLowerCase().replace("jpeg", "jpg");
    const file = path.join(OUT_DIR, `${id}.${ext}`);
    const rel = `/images/products/${id}.${ext}`;
    try {
      const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 artisanwebsite-candle/1.0" } });
      const type = res.headers.get("content-type") ?? "";
      if (!res.ok || !type.startsWith("image/")) {
        console.warn(`  skip ${id}: ${res.status} ${type}`);
      } else {
        await writeFile(file, Buffer.from(await res.arrayBuffer()));
        map[id] = rel;
        fetched += 1;
      }
    } catch (error) {
      console.warn(`  skip ${id}: ${error.message}`);
    }
    await sleep(500);
  }
  await writeFile(MAP, `${JSON.stringify(map, null, 2)}\n`);
  console.log(`fetch-product-images: ${Object.keys(map).length}/${products.length} products have a photo (${fetched} downloaded now)`);
}

main().catch((error) => {
  console.error("fetch-product-images failed:", error);
  process.exitCode = 1;
});
