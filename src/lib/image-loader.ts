"use client";

import variants from "./image-variants.json";

const VARIANTS = variants as Record<string, number[]>;

/**
 * next/image loader that serves AVIF files pre-encoded by scripts/optimize-assets.mjs
 * (public/_img/<path>-<width>.avif), so images are never encoded on request.
 * Anything without pre-built variants (uploads, data: or remote URLs) is served as-is.
 */
export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  const widths = VARIANTS[src];
  if (!widths?.length) return src;
  const pick = widths.find((w) => w >= width) ?? widths[widths.length - 1];
  return `/_img${src.replace(/\.[^.]+$/, "")}-${pick}.avif`;
}
