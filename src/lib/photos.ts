/**
 * Every photo slot on the site in one place. A slot set to null renders a stone placeholder block
 * with its label (see PhotoSlot in components/ui.tsx). Drop a file into /public/images, point the
 * slot at it, and the optimizer (scripts/optimize-assets.mjs) sizes it on the next dev/build.
 */
export const PHOTOS = {
  homeHero: "/images/single-candle-cedar-shelf.jpg",
  homeMaker: "/images/hand-layering-wax.webp",
  homeConcept: "/images/candles-holders-window-table.jpg",
  homeHistory: null,
  homeAbout: "/images/flame-closeup-wick.jpg",
  homeShop: "/images/painted-candles-tray.jpg",
  homeDesign: "/images/gift-box-painted-candles.jpg",
} as const satisfies Record<string, string | null>;

export const PHOTO_LABELS: Record<keyof typeof PHOTOS, { ja: string; en: string }> = {
  homeHero: { ja: "ヒーロー写真", en: "Hero photo" },
  homeMaker: { ja: "職人の手元", en: "Maker photo · hands" },
  homeConcept: { ja: "工房の考え", en: "Philosophy photo" },
  homeHistory: { ja: "歴史 · 工房の古い写真", en: "History photo · the old workshop" },
  homeAbout: { ja: "和蝋燭の炎", en: "Flame photo" },
  homeShop: { ja: "ショップ", en: "Shop photo" },
  homeDesign: { ja: "絵付け · 絵師の手元", en: "Design photo · the painter at work" },
};

/** Product photos, only where an attached photo plausibly shows that product. Everything else gets a labelled stone block. */
export const PRODUCT_PHOTOS: Record<string, string> = {
  "teshoku-hand-forged": "/images/hand-held-candle-iron-holder.jpg",
  "ikari-gata-15-monme": "/images/single-candle-cedar-shelf.jpg",
  "painted-2-monme-western-flowers": "/images/gift-box-painted-candles.jpg",
};

/**
 * The studio scenes behind the design flow (/design): one workshop photo per step, with a caption
 * and the matching "From the workshop" note (keys into flowNote in src/lib/design.ts).
 * A scene with src: null shows a labelled stone block instead, so photos can be added later.
 */
export type Scene = {
  src: string | null;
  /** Where to anchor the crop (CSS object-position). */
  focus?: string;
  /** Short caption on the photo: what we're looking at in the workshop. */
  caption: { ja: string; en: string };
  /** Japanese term for the step, shown next to the caption. */
  term?: string;
  note?: string;
  /** A second, smaller photo pinned on the scene. */
  inset?: { src: string; caption: { ja: string; en: string } };
};

export const DESIGN_SCENES: Scene[] = [
  { src: "/images/candles-holders-window-table.jpg", focus: "center 60%", caption: { ja: "工房の灯り", en: "Light in the studio" }, note: "welcome" },
  { src: "/images/lighting-candle-holder.webp", focus: "29% 22%", caption: { ja: "燭台にろうそくを立てる", en: "Setting a candle in its holder" }, term: "和蝋燭", note: "why" },
  { src: "/images/single-candle-cedar-shelf.jpg", focus: "78% 50%", caption: { ja: "碇型のろうそく", en: "A flared ikari-gata candle" }, term: "碇型・棒型", note: "size" },
  {
    src: "/images/ladle-melted-wax.webp",
    focus: "55% 45%",
    caption: { ja: "溶かした植物の蝋", en: "Melted plant wax" },
    term: "木蝋",
    note: "wick",
    inset: { src: "/images/wicks-on-skewers.webp", caption: { ja: "竹串に差した芯", en: "Wicks on skewers" } },
  },
  { src: "/images/wick-tray.jpg", focus: "center 45%", caption: { ja: "木型に入れる前の芯", en: "Wicks ready for the wooden molds" }, term: "芯差し", note: "mold" },
  { src: "/images/hand-layering-wax.webp", focus: "45% 40%", caption: { ja: "手で蝋を塗り重ねる", en: "Rubbing on warm wax by hand" }, term: "清浄生掛け", note: "layer" },
  {
    src: "/images/gift-box-painted-candles.jpg",
    focus: "center 70%",
    caption: { ja: "絵師が描いた絵ろうそく", en: "Candles painted by the studio's painter" },
    term: "絵蝋燭",
    note: "paint",
    inset: { src: "/images/painted-candles-tray.jpg", caption: { ja: "京の絵ろうそく", en: "Kyoto e-rōsoku" } },
  },
  { src: "/images/flame-closeup-wick.jpg", focus: "center 35%", caption: { ja: "上下を切りそろえて、灯す", en: "Trimmed, then lit" }, term: "上切り・下切り", note: "trim" },
  { src: "/images/hand-held-candle-iron-holder.jpg", focus: "center 30%", caption: { ja: "あなたのろうそくを工房へ", en: "Your candle, on its way to the studio" }, term: "特注" },
];

/** The scene shown after the design is sent. */
export const DONE_SCENE: Scene = { src: "/images/lighting-candle-holder.webp", focus: "30% 40%", caption: { ja: "工房でお待ちしています", en: "The studio has your design" } };

/** Photos on the three "why Japanese candles are special" cards (design step 1). */
export const WHY_PHOTOS: Record<"wax" | "wick" | "smoke", string> = {
  wax: "/images/ladle-melted-wax.webp",
  wick: "/images/wick-tray.jpg",
  smoke: "/images/flame-closeup-wick.jpg",
};
