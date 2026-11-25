import type { L, OrderStatus } from "@/lib/types";

export const STATUS_ORDER: OrderStatus[] = ["new", "discussing", "confirmed", "making", "shipped"];

/** Artisan-side labels: 新規 → 相談中 → 確定 → 制作中 → 発送済. */
export const ARTISAN_STATUS: Record<OrderStatus, L> = {
  new: { ja: "新規", en: "New" },
  discussing: { ja: "相談中", en: "Discussing" },
  confirmed: { ja: "確定", en: "Confirmed" },
  making: { ja: "制作中", en: "Making" },
  shipped: { ja: "発送済", en: "Shipped" },
};

/** Customer-side labels: a new request reads as "Sent". */
export const CUSTOMER_STATUS: Record<OrderStatus, L> = { ...ARTISAN_STATUS, new: { ja: "送信済", en: "Sent" } };

export const statusTone = (s: OrderStatus) => (s === "shipped" ? "success" : s === "new" ? "warning" : "");

export function formatDate(iso: string, lang: "ja" | "en") {
  const d = new Date(iso);
  return lang === "ja"
    ? `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
    : d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}
