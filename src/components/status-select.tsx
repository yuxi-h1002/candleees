"use client";

import { useLang } from "@/components/lang-provider";
import { ARTISAN_STATUS, STATUS_ORDER } from "@/lib/status";
import type { OrderStatus } from "@/lib/types";

/** 新規 → 相談中 → 確定 → 制作中 → 発送済 */
export function StatusSelect({ value, onChange }: { value: OrderStatus; onChange: (s: OrderStatus) => void }) {
  const { t, pick } = useLang();
  return (
    <label className="status-select">
      <span className="sr-only">{t("状況", "Status")}</span>
      <select onChange={(e) => onChange(e.target.value as OrderStatus)} value={value}>
        {STATUS_ORDER.map((s) => <option key={s} value={s}>{pick(ARTISAN_STATUS[s])}</option>)}
      </select>
    </label>
  );
}

