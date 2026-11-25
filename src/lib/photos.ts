/**
 * Every photo slot on the site in one place. A slot set to null renders a stone placeholder block
 * with its label (see PhotoSlot in components/ui.tsx). Drop a file into /public/images, point the
 * slot at it, and the optimizer (scripts/optimize-assets.mjs) sizes it on the next dev/build.
 */
export const PHOTOS = {
  homeHero: "/images/single-candle-cedar-shelf.jpg",
  homeMaker: "/images/hand-held-candle-iron-holder.jpg",
  homeConcept: "/images/candles-holders-window-table.jpg",
  homeHistory: null,
  homeAbout: "/images/flame-closeup-wick.jpg",
  homeShop: "/images/painted-candles-tray.jpg",
  homeDesign: null,
  designWelcome: "/images/candles-holders-window-table.jpg",
} as const satisfies Record<string, string | null>;

export const PHOTO_LABELS: Record<keyof typeof PHOTOS, { ja: string; en: string }> = {
  homeHero: { ja: "ヒーロー写真", en: "Hero photo" },
  homeMaker: { ja: "職人の手元", en: "Maker photo · hands" },
  homeConcept: { ja: "工房の考え", en: "Philosophy photo" },
  homeHistory: { ja: "歴史 · 工房の古い写真", en: "History photo · the old workshop" },
  homeAbout: { ja: "和蝋燭の炎", en: "Flame photo" },
  homeShop: { ja: "ショップ", en: "Shop photo" },
  homeDesign: { ja: "絵付け · 絵師の手元", en: "Design photo · the painter at work" },
  designWelcome: { ja: "ようこそ", en: "Welcome photo" },
};

/** Product photos, only where an attached photo plausibly shows that product. Everything else gets a labelled stone block. */
export const PRODUCT_PHOTOS: Record<string, string> = {
  "teshoku-hand-forged": "/images/hand-held-candle-iron-holder.jpg",
  "ikari-gata-15-monme": "/images/single-candle-cedar-shelf.jpg",
  "painted-2-monme-western-flowers": "/images/gift-box-painted-candles.jpg",
};
