"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLang } from "@/components/lang-provider";

export function PageHeader({ eyebrow, title, lede, actions }: { eyebrow?: string; title: string; lede?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <header className="page-header fade-in">
      {eyebrow ? <div className="eyebrow">{eyebrow}</div> : null}
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
      {actions ? <div className="button-row" style={{ marginTop: 22 }}>{actions}</div> : null}
    </header>
  );
}

/** Every AI element on the site is scripted demo output (src/lib/ai-demo.ts), so the badge always says so. */
export function AIBadge({ label = "AI" }: { label?: string }) {
  return (
    <span className="ai-badge" title="Scripted demo output: no AI service is called">
      {label} · Demo
    </span>
  );
}

export function Skeleton() {
  return <div className="skeleton">京蝋燭なかむら</div>;
}

/** Stone block in the right aspect ratio with a small uppercase label, for photo slots without a photo yet. */
export function PhotoSlot({ label, ratio = "4 / 5", className = "" }: { label: string; ratio?: string; className?: string }) {
  return (
    <div aria-label={label} className={`photo-slot ${className}`} role="img" style={{ aspectRatio: ratio }}>
      <span>{label}</span>
    </div>
  );
}

// ---------- toasts ----------

type ToastItem = { id: number; text: string; via?: string };
let toastId = 0;
const toastListeners = new Set<(items: ToastItem[]) => void>();
let toasts: ToastItem[] = [];

export function toast(text: string, via?: string) {
  const item = { id: ++toastId, text, via };
  toasts = [...toasts, item];
  toastListeners.forEach((listener) => listener(toasts));
  window.setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== item.id);
    toastListeners.forEach((listener) => listener(toasts));
  }, 3600);
}

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);
  useEffect(() => {
    toastListeners.add(setItems);
    return () => {
      toastListeners.delete(setItems);
    };
  }, []);
  return (
    <div className="toast-stack" aria-live="polite">
      {items.map((item) => (
        <div className="toast" key={item.id}>
          {item.text}
          {item.via ? <span className="via">{item.via}</span> : null}
        </div>
      ))}
    </div>
  );
}

export function Modal({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: React.ReactNode; label: string }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  // Portal to <body> so the dialog sits above the header even when opened from inside the map.
  return createPortal(
    <div className="modal-backdrop" onClick={onClose}>
      <div aria-label={label} aria-modal="true" className="modal" onClick={(event) => event.stopPropagation()} role="dialog">
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function SignInPrompt({ open, onClose, next, reason }: { open: boolean; onClose: () => void; next: string; reason: string }) {
  const { t } = useLang();
  return (
    <Modal label={t("ログイン", "Sign in")} onClose={onClose} open={open}>
      <div className="eyebrow">{t("京蝋燭なかむら", "Kyo-rousoku Nakamura")}</div>
      <h2>{t("ログインしてください", "Sign in to continue")}</h2>
      <p>{reason}</p>
      <div className="button-row">
        <Link className="button" href={`/sign-in?role=customer&next=${encodeURIComponent(next)}`}>{t("ログイン・登録", "Sign in or sign up")}</Link>
        <button className="quiet" onClick={onClose} type="button">{t("このまま見る", "Keep browsing")}</button>
      </div>
    </Modal>
  );
}
