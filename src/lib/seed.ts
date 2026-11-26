import { PRODUCTS } from "@/lib/products";
import type { CandleDesign, Store } from "@/lib/types";

/** Bump when the store shape changes: old localStorage data is then replaced with a fresh seed. */
export const STORE_VERSION = 4;

const daysAgo = (n: number, hour = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, 12, 0, 0);
  return d.toISOString();
};

const design = (over: Partial<CandleDesign>): CandleDesign => ({
  shape: "ikari",
  size: "4",
  customShape: "",
  customSize: "",
  wax: "haze",
  finish: "white",
  mode: "motif",
  motif: "plum",
  note: "",
  photo: null,
  sketch: null,
  ...over,
});

/**
 * Demo data shared by both sides. A few requests from other (fictional) customers so the
 * artisan's Orders page isn't empty; everything the visitor does is added on top.
 */
export function createSeed(): Store {
  const products: Store["products"] = {};
  PRODUCTS.forEach((p, i) => {
    products[p.id] = { stock: 3 + ((i * 7) % 18), visible: true };
  });
  const [a, b, c] = PRODUCTS;

  return {
    version: STORE_VERSION,
    products,
    cart: [],
    orders: [
      a && b
        ? {
            id: "order-demo-1",
            items: [
              { productId: a.id, qty: 2, price: a.price },
              { productId: b.id, qty: 1, price: b.price },
            ],
            total: a.price * 2 + b.price,
            status: "confirmed" as const,
            createdAt: daysAgo(2, 14),
            customer: { name: "佐藤 恵", email: "megumi@example.jp" },
            mine: false,
          }
        : null,
      c
        ? {
            id: "order-demo-2",
            items: [{ productId: c.id, qty: 1, price: c.price }],
            total: c.price,
            status: "shipped" as const,
            createdAt: daysAgo(6, 9),
            customer: { name: "Tom Becker", email: "tom@example.com" },
            mine: false,
          }
        : null,
    ].filter((o): o is NonNullable<typeof o> => Boolean(o)),
    customs: [
      {
        id: "custom-demo-1",
        design: design({ shape: "ikari", size: "15", finish: "vermilion", mode: "describe", motif: null, note: "A pair for our wedding in March: two cranes facing each other, gold if possible." }),
        status: "discussing",
        createdAt: daysAgo(3, 16),
        customer: { name: "Emma Lindqvist", email: "emma@example.se" },
        mine: false,
        thread: [
          { id: "m1", from: "customer", text: "A pair for our wedding in March: two cranes facing each other, gold if possible.", at: daysAgo(3, 16) },
          { id: "m2", from: "artisan", text: "Congratulations! Two cranes on vermilion 15 monme candles work beautifully. Gold paint is possible. Would you like the cranes on the front only, or wrapping around?", at: daysAgo(2, 11) },
        ],
        unreadForArtisan: 0,
      },
      {
        id: "custom-demo-2",
        design: design({ shape: "bou", size: "2", motif: "snow", note: "お正月用に10本ほど。雪の柄でお願いします。" }),
        status: "new",
        createdAt: daysAgo(0, 8),
        customer: { name: "山本 和子", email: "kazuko@example.jp" },
        mine: false,
        thread: [{ id: "m3", from: "customer", text: "お正月用に10本ほど。雪の柄でお願いします。", at: daysAgo(0, 8) }],
        unreadForArtisan: 1,
      },
    ],
    inquiries: [
      {
        id: "inq-demo-1",
        name: "Lucas Moreau",
        email: "lucas@example.fr",
        message: "Do you ship to France? I'd like six painted candles for a shop display.",
        createdAt: daysAgo(1, 19),
        status: "new",
      },
    ],
  };
}
