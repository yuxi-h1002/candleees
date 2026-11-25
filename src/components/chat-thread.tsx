"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/lang-provider";
import { formatDate } from "@/lib/status";
import { mutate, uid } from "@/lib/store";
import type { CustomOrder } from "@/lib/types";

/** One chat thread per custom order, shared by the customer's Messages tab and the artisan's order page. */
export function ChatThread({ order, as }: { order: CustomOrder; as: "customer" | "artisan" }) {
  const { t, lang } = useLang();
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  // opening the thread marks it read for this side
  useEffect(() => {
    const unread = as === "customer" ? order.unreadForCustomer : order.unreadForArtisan;
    if (!unread) return;
    mutate((d) => {
      const c = d.customs.find((x) => x.id === order.id);
      if (!c) return;
      if (as === "customer") c.unreadForCustomer = 0;
      else c.unreadForArtisan = 0;
    });
  }, [as, order.id, order.unreadForArtisan, order.unreadForCustomer]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [order.thread.length]);

  function send(event: React.FormEvent) {
    event.preventDefault();
    const body = text.trim();
    if (!body) return;
    mutate((d) => {
      const c = d.customs.find((x) => x.id === order.id);
      if (!c) return;
      c.thread.push({ id: uid("msg"), from: as, text: body, at: new Date().toISOString() });
      if (as === "customer") c.unreadForArtisan = (c.unreadForArtisan ?? 0) + 1;
      else {
        c.unreadForCustomer = (c.unreadForCustomer ?? 0) + 1;
        if (c.status === "new") c.status = "discussing";
      }
    });
    setText("");
  }

  return (
    <div className="chat">
      <ol className="chat-list">
        {order.thread.map((m) => (
          <li className={m.from === as ? "mine" : "theirs"} key={m.id}>
            <span className="chat-who">{m.from === "artisan" ? t("工房", "Studio") : as === "artisan" ? order.customer.name : t("あなた", "You")} · {formatDate(m.at, lang)}</span>
            <p>{m.text}</p>
          </li>
        ))}
        {order.autoReplyAt && as === "customer" ? (
          <li className="theirs typing-row">
            <span className="typing"><i /><i /><i /></span>
          </li>
        ) : null}
      </ol>
      <div ref={endRef} />
      <form className="chat-form" onSubmit={send}>
        <input aria-label={t("メッセージ", "Message")} onChange={(e) => setText(e.target.value)} placeholder={as === "artisan" ? t("お客様への返信…", "Reply to the customer…") : t("工房へのメッセージ…", "Message the studio…")} value={text} />
        <button disabled={!text.trim()} type="submit">{t("送信", "Send")}</button>
      </form>
    </div>
  );
}
