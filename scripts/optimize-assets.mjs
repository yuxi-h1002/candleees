#!/usr/bin/env node
/**
 * Optimizes everything in /public in place, then writes tiny blur placeholders.
 *
 * - Images (jpg/png/webp): capped at MAX_WIDTH × MAX_HEIGHT px, re-encoded (mozjpeg / webp / palette png),
 *   metadata stripped. A file is only replaced when the result is meaningfully smaller.
 * - Videos (mp4): re-encoded to H.264 720p with faststart (if ffmpeg is available), plus a
 *   JPEG poster frame next to it (name.poster.jpg).
 * - Writes src/lib/blur-placeholders.json: { "/path.jpg": "data:image/webp;base64,..." }
 *   used by components/k-image.tsx for blur-up loading.
 *
 * - Pre-encodes every image as AVIF at a fixed set of widths into public/_img/ and writes
 *   src/lib/image-variants.json. src/lib/image-loader.ts serves these files directly, so no
 *   image is ever encoded on request (that cost 0.5–0.9 s per image on a cold cache).
 *
 * Idempotent: .asset-manifest.json records the hash of every optimized file, so unchanged
 * files are skipped and the script is fast enough to run before every dev/build.
 * Run manually with `npm run optimize:assets` (add --force to redo everything).
 */
import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = path.join(ROOT, "public");
const MANIFEST = path.join(ROOT, ".asset-manifest.json");
const BLUR_OUT = path.join(ROOT, "src/lib/blur-placeholders.json");
const VARIANT_DIR = path.join(PUBLIC, "_img");
const VARIANT_OUT = path.join(ROOT, "src/lib/image-variants.json");
const VARIANT_CACHE = path.join(ROOT, ".image-variants-cache.json");
// Matches next.config images.deviceSizes plus small thumbnail widths.
const VARIANT_WIDTHS = [256, 384, 640, 828, 1080, 1440, 1920];
const AVIF = { quality: 50, effort: 4, chromaSubsampling: "4:2:0" };
const MAX_WIDTH = 2400; // enough for full-width banners on retina at common widths
const MAX_HEIGHT = 3200; // portrait photos are often cropped into wide banners, so keep their width
const MIN_SAVING = 0.05; // keep the new file only if it is at least 5% smaller
const FORCE = process.argv.includes("--force");
const run = promisify(execFile);

const IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const VIDEO_EXT = new Set([".mp4"]);

const hash = (buf) => createHash("sha1").update(buf).digest("hex");
const kb = (n) => `${Math.round(n / 1024)} KB`;

async function walk(dir) {
  if (dir === VARIANT_DIR) return [];
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(entries.map((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : [full];
  }));
  return files.flat();
}

async function loadManifest() {
  try {
    return JSON.parse(await readFile(MANIFEST, "utf8"));
  } catch {
    return {};
  }
}

async function optimizeImage(file) {
  const input = await readFile(file);
  const ext = path.extname(file).toLowerCase();
  let pipeline = sharp(input, { failOn: "none" })
    .rotate() // bake in EXIF orientation before metadata is stripped
    .resize({ width: MAX_WIDTH, height: MAX_HEIGHT, fit: "inside", withoutEnlargement: true });
  if (ext === ".jpg" || ext === ".jpeg") pipeline = pipeline.jpeg({ quality: 78, mozjpeg: true, progressive: true });
  else if (ext === ".webp") pipeline = pipeline.webp({ quality: 78, effort: 6 });
  else if (ext === ".png") pipeline = pipeline.png({ compressionLevel: 9, palette: true, quality: 85 });
  const output = await pipeline.toBuffer();
  if (output.length < input.length * (1 - MIN_SAVING)) {
    await writeFile(file, output);
    return { before: input.length, after: output.length, data: output };
  }
  return { before: input.length, after: input.length, data: input };
}

function ffmpegPath() {
  return import("ffmpeg-static").then((m) => m.default).catch(() => null);
}

async function optimizeVideo(file, ffmpeg) {
  const before = (await stat(file)).size;
  const tmp = `${file}.tmp.mp4`;
  await run(ffmpeg, [
    "-y", "-loglevel", "error", "-i", file,
    "-vf", "scale='min(1280,iw)':-2", "-c:v", "libx264", "-preset", "slow", "-crf", "28",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", tmp,
  ]);
  const after = (await stat(tmp)).size;
  if (after < before * (1 - MIN_SAVING)) await rename(tmp, file);
  else await rm(tmp);
  const poster = file.replace(/\.mp4$/, ".poster.jpg");
  await run(ffmpeg, ["-y", "-loglevel", "error", "-ss", "0.5", "-i", file, "-frames:v", "1", "-vf", "scale='min(1280,iw)':-2", "-q:v", "5", poster]);
  return { before, after: Math.min(before, after), data: await readFile(file), poster };
}

async function blurFor(file) {
  const buf = await sharp(file).resize(10, 10, { fit: "inside" }).webp({ quality: 40 }).toBuffer();
  return `data:image/webp;base64,${buf.toString("base64")}`;
}

const variantPath = (rel, width) => path.join(VARIANT_DIR, `${rel.replace(/\.[^.]+$/, "")}-${width}.avif`);

/** Widths to publish for an image: every target narrower than the source, plus one at full source width. */
function widthsFor(sourceWidth) {
  const widths = VARIANT_WIDTHS.filter((w) => w < sourceWidth);
  const cap = VARIANT_WIDTHS.find((w) => w >= sourceWidth);
  if (cap) widths.push(cap);
  return widths.length ? widths : [VARIANT_WIDTHS[0]];
}

async function buildVariants(files) {
  let cache = {};
  try {
    if (!FORCE) cache = JSON.parse(await readFile(VARIANT_CACHE, "utf8"));
  } catch {
    cache = {};
  }
  const variants = {};
  const jobs = [];
  for (const file of files) {
    if (!IMAGE_EXT.has(path.extname(file).toLowerCase())) continue;
    const rel = `/${path.relative(PUBLIC, file).split(path.sep).join("/")}`;
    const input = await readFile(file);
    const { width = VARIANT_WIDTHS[0] } = await sharp(input).metadata();
    const widths = widthsFor(width);
    variants[rel] = widths;
    const current = hash(input);
    const complete = widths.every((w) => existsSync(variantPath(rel, w)));
    if (cache[rel] === current && complete) continue;
    cache[rel] = current;
    for (const w of widths) jobs.push({ input, rel, w: Math.min(w, width), label: w });
  }

  // encode a few at a time; AVIF is CPU heavy
  let next = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (next < jobs.length) {
      const job = jobs[next++];
      const out = variantPath(job.rel, job.label);
      await mkdir(path.dirname(out), { recursive: true });
      await sharp(job.input).resize({ width: job.w, withoutEnlargement: true }).avif(AVIF).toFile(out);
    }
  }));

  for (const rel of Object.keys(cache)) if (!variants[rel]) delete cache[rel];
  await writeFile(VARIANT_CACHE, `${JSON.stringify(cache, null, 2)}\n`);
  await writeFile(VARIANT_OUT, `${JSON.stringify(variants, null, 2)}\n`);
  return jobs.length;
}

async function main() {
  const manifest = FORCE ? {} : await loadManifest();
  const files = (await walk(PUBLIC)).sort();
  const ffmpeg = await ffmpegPath();
  let saved = 0;
  let touched = 0;

  for (const file of files) {
    const rel = `/${path.relative(PUBLIC, file).split(path.sep).join("/")}`;
    const ext = path.extname(file).toLowerCase();
    const isImage = IMAGE_EXT.has(ext);
    const isVideo = VIDEO_EXT.has(ext);
    if (!isImage && !isVideo) continue;
    if (rel.endsWith(".poster.jpg") && manifest[rel]) continue;

    const current = hash(await readFile(file));
    const posterMissing = isVideo && !existsSync(file.replace(/\.mp4$/, ".poster.jpg"));
    if (manifest[rel] === current && !posterMissing) continue;

    if (isVideo && !ffmpeg) {
      console.log(`  skip ${rel} (ffmpeg not available)`);
      continue;
    }
    const result = isImage ? await optimizeImage(file) : await optimizeVideo(file, ffmpeg);
    manifest[rel] = hash(result.data);
    if (result.poster) {
      const posterRel = `/${path.relative(PUBLIC, result.poster).split(path.sep).join("/")}`;
      const posterResult = await optimizeImage(result.poster);
      manifest[posterRel] = hash(posterResult.data);
    }
    touched += 1;
    saved += result.before - result.after;
    if (result.before !== result.after) console.log(`  ${rel}: ${kb(result.before)} → ${kb(result.after)}`);
  }

  // drop manifest entries for deleted files
  for (const rel of Object.keys(manifest)) {
    if (!existsSync(path.join(PUBLIC, rel))) delete manifest[rel];
  }

  // blur placeholders for every image (cheap: 10px thumbnails)
  const blur = {};
  for (const file of (await walk(PUBLIC)).sort()) {
    if (!IMAGE_EXT.has(path.extname(file).toLowerCase())) continue;
    const rel = `/${path.relative(PUBLIC, file).split(path.sep).join("/")}`;
    blur[rel] = await blurFor(file);
  }

  const encoded = await buildVariants((await walk(PUBLIC)).sort());
  if (encoded) console.log(`optimize-assets: encoded ${encoded} AVIF variant(s)`);

  await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
  await writeFile(BLUR_OUT, `${JSON.stringify(blur, null, 2)}\n`);
  console.log(touched
    ? `optimize-assets: processed ${touched} file(s), saved ${kb(saved)}`
    : "optimize-assets: all assets already optimized");
}

main().catch((error) => {
  console.error("optimize-assets failed:", error);
  process.exitCode = 1;
});
