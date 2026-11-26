import { ABOUT_POINTS, BURN_TIMES, FLOW, KNOWLEDGE } from "@/lib/studio";
import type { CandleShape, CandleSize, Finish, L, Motif, Wax } from "@/lib/types";

/**
 * Options and teaching notes for /design. Every "From the workshop" note quotes the studio's own
 * pages (/flow, /about, /knowledge) via src/lib/studio.ts.
 */

export const SHAPES: { id: CandleShape; name: L; hint: L }[] = [
  { id: "bou", name: { ja: "棒型", en: "Straight (bō-gata, 棒型)" }, hint: { ja: "まっすぐな形。櫨蝋100%でつくります。", en: "An even, straight body. Made of 100% haze-rō." } },
  { id: "ikari", name: { ja: "碇型", en: "Flared (ikari-gata, 碇型)" }, hint: { ja: "上が広がった、錨のような形。", en: "Wide at the shoulder, like an anchor." } },
  { id: "custom", name: { ja: "自分の形を相談する", en: "Request your own shape" }, hint: { ja: "思い描く形を言葉で伝えてください。", en: "Describe the shape you have in mind." } },
];

export const SIZES: { id: CandleSize; name: L; hint: L }[] = [
  { id: "2", name: { ja: "2匁", en: "2 monme" }, hint: { ja: "小さな一本", en: "Small" } },
  { id: "4", name: { ja: "4匁", en: "4 monme" }, hint: { ja: "ちょうどよい大きさ", en: "Medium" } },
  { id: "15", name: { ja: "15匁以上", en: "15 monme +" }, hint: { ja: "大きな絵ろうそく", en: "Large" } },
  { id: "custom", name: { ja: "サイズを相談する", en: "Your own size" }, hint: { ja: "150匁以上も特注で", en: "Up to 150 monme + by order" } },
];

export const WAXES: { id: Wax; name: L; hint: L }[] = [
  {
    id: "haze",
    name: { ja: "櫨蝋（木蝋）", en: "Haze-rō (sumac wax)" },
    hint: { ja: "櫨の実からとる、昔ながらの和ろうそくの蝋。本物を求めるなら「本木蝋」。", en: "The traditional wax, from haze berries. The real thing is called hon-mokurō." },
  },
  {
    id: "rice",
    name: { ja: "米ぬか蝋", en: "Nuka-rō (rice-bran wax)" },
    hint: { ja: "1991年の雲仙普賢岳の噴火で櫨蝋が減ってから広まった植物の蝋。", en: "A plant wax that spread after the 1991 Unzen eruption made haze wax scarce." },
  },
  {
    id: "palm",
    name: { ja: "パーム蝋", en: "Palm wax" },
    hint: { ja: "工房では米ぬか蝋とブレンドし、植物蝋100%の碇型にしています。", en: "The studio blends it with rice-bran wax for its 100% plant-wax ikari candles." },
  },
];

/** swatch: the candle's own colour (wax white / vermilion). */
export const FINISHES: { id: Finish; name: L; hint: L; swatch: string }[] = [
  { id: "white", swatch: "#f3ece0", name: { ja: "白", en: "White" }, hint: { ja: "日々のお灯明やご法事に。", en: "For the daily altar light and memorial services." } },
  { id: "vermilion", swatch: "#c2452d", name: { ja: "朱", en: "Vermilion" }, hint: { ja: "お正月やお盆など、よろこびを伝えるときに。", en: "For New Year, Obon and times of good news." } },
];

export const MOTIFS: { id: Motif; name: L }[] = [
  { id: "plum", name: { ja: "梅", en: "Plum blossom" } },
  { id: "camellia", name: { ja: "椿", en: "Camellia" } },
  { id: "crane", name: { ja: "鶴", en: "Crane" } },
  { id: "maple", name: { ja: "紅葉", en: "Maple" } },
  { id: "snow", name: { ja: "雪輪", en: "Snow" } },
  { id: "lines", name: { ja: "青海波", en: "Wave lines" } },
];

const about = (ja: string) => ABOUT_POINTS.find((p) => p.title.ja === ja);
const flow = (n: number) => FLOW.find((f) => f.step === n);

/** Step 1: the three cards. */
export const WHY_CARDS: { id: "wax" | "wick" | "smoke"; title: L; body: L }[] = [
  { id: "wax", title: { ja: "植物の蝋", en: "Plant wax, not paraffin" }, body: about("原料")?.body ?? { ja: "", en: "" } },
  { id: "wick", title: { ja: "空洞の芯", en: "A hollow wick" }, body: about("芯")?.body ?? { ja: "", en: "" } },
  { id: "smoke", title: { ja: "煙とススが少ない", en: "Less smoke and soot" }, body: about("油煙・スス")?.body ?? { ja: "", en: "" } },
];

export function sizeBurnTime(size: CandleSize) {
  if (size === "custom") return null;
  const row = BURN_TIMES.find((b) => b.shape.ja === "碇型" && b.monme === Number(size));
  return row ? { ja: `燃焼 ${row.burnTime.ja}`, en: `Burns ${row.burnTime.en.toLowerCase()}` } : null;
}

const knowledgeColor = KNOWLEDGE.find((k) => k.title.ja === "朱色と白色");

type Note = { title?: L; body: L };

export function flowNote(key: string): Note | null {
  switch (key) {
    case "welcome":
      return flow(7) ? { title: { ja: "一本ずつ手で", en: "One by one, by hand" }, body: about("製造方法")?.body ?? flow(7)!.body } : null;
    case "why": {
      const flame = about("炎");
      return flame ? { title: flame.title, body: flame.body } : null;
    }
    case "size": {
      const unit = about("単位");
      return unit ? { title: { ja: "匁（もんめ）", en: "Monme (匁)" }, body: unit.body } : null;
    }
    case "wick":
      return flow(1) ? { title: flow(1)!.title, body: flow(1)!.body } : null;
    case "mold":
      return flow(2) ? { title: flow(2)!.title, body: flow(2)!.body } : null;
    case "layer":
      return flow(5) ? { title: flow(5)!.title, body: flow(5)!.body } : null;
    case "paint":
      return flow(7) ? { title: { ja: "絵付け", en: "Painting" }, body: flow(7)!.body } : knowledgeColor ? { title: knowledgeColor.title, body: knowledgeColor.body[0] } : null;
    case "trim":
      return flow(6) ? { title: flow(6)!.title, body: flow(6)!.body } : null;
    default:
      return null;
  }
}
