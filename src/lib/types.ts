export type Lang = "ja" | "en";
/** A bilingual string. Studio text keeps the original Japanese; English sits next to it. */
export type L = { ja: string; en: string };

export type UserRole = "customer" | "artisan";

export type PrototypeUser = {
  name: string;
  email: string;
  role: UserRole;
  method: string;
  assisted?: boolean;
};

// ---------- design your own ----------

/** "custom" = the customer describes their own shape or size for the studio. */
export type CandleShape = "bou" | "ikari" | "custom";
export type CandleSize = "2" | "4" | "15" | "custom";
export type Wax = "haze" | "rice" | "palm";
export type Finish = "white" | "vermilion";
export type DesignMode = "motif" | "describe" | "photo";
export type Motif = "plum" | "camellia" | "crane" | "maple" | "snow" | "lines";

export type CandleDesign = {
  shape: CandleShape;
  size: CandleSize;
  /** The customer's own shape request (when shape is "custom"). */
  customShape: string;
  /** The customer's own size request (when size is "custom"). */
  customSize: string;
  wax: Wax;
  finish: Finish;
  mode: DesignMode;
  motif: Motif | null;
  /** Typed or transcribed "design note for the artisan". */
  note: string;
  /** The customer's reference photo (downscaled data URL). */
  photo: string | null;
  /** The posterized 2–3 tone reference sketch (data URL) made from the photo. */
  sketch: string | null;
};

// ---------- orders ----------

/** 新規 → 相談中 → 確定 → 制作中 → 発送済. Customers see "new" as "Sent". */
export type OrderStatus = "new" | "discussing" | "confirmed" | "making" | "shipped";

export type Message = { id: string; from: "customer" | "artisan"; text: string; at: string };

export type CartItem = { productId: string; qty: number };

export type ShopOrder = {
  id: string;
  items: { productId: string; qty: number; price: number }[];
  total: number;
  status: OrderStatus;
  createdAt: string;
  customer: { name: string; email: string };
  /** true for orders placed in this browser by the signed-in customer. */
  mine: boolean;
};

export type CustomOrder = {
  id: string;
  design: CandleDesign;
  status: OrderStatus;
  createdAt: string;
  customer: { name: string; email: string };
  mine: boolean;
  thread: Message[];
  /** When the scripted artisan reply is due (demo automation), cleared once sent. */
  autoReplyAt?: string | null;
  /** Number of messages the customer hasn't seen yet. */
  unreadForCustomer?: number;
  unreadForArtisan?: number;
};

export type Inquiry = {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  status: "new" | "replied";
};

/** Artisan-side edits on top of the scraped catalogue. */
export type ProductEdit = { price?: number; stock: number; visible: boolean };

export type Store = {
  version: number;
  products: Record<string, ProductEdit>;
  cart: CartItem[];
  orders: ShopOrder[];
  customs: CustomOrder[];
  inquiries: Inquiry[];
};
