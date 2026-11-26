"use client";

import { useEffect } from "react";
import { toast } from "@/components/ui";
import { useLang } from "@/components/lang-provider";
import { mutate, uid, useStore } from "@/lib/store";
import type { CandleDesign } from "@/lib/types";

/** The scripted first reply from the studio, chosen from the customer's design (a question about size or colour). */
export function scriptedReply(design: CandleDesign, lang: "ja" | "en") {
  if (design.shape === "custom" || design.size === "custom") {
    const what = design.shape === "custom" ? design.customShape : design.customSize;
    return lang === "ja"
      ? `ご相談ありがとうございます。「${what}」、拝見しました。特注でお作りできるか、型や工程を確認してお返事します。だいたいの本数とご希望の時期を教えていただけますか？`
      : `Thank you for your request. We've read your description ("${what}"). We'll check whether we can make it to order and which molds it needs. Roughly how many candles would you like, and by when?`;
  }
  const size = { "2": "2匁", "4": "4匁", "15": "15匁" }[design.size];
  const sizeEn = `${design.size} monme`;
  if (design.mode === "photo" && design.size === "15") {
    return lang === "ja"
      ? "参考の写真をありがとうございます。15匁以上の大きなろうそくなら、細かいところまで描けます。本数とご希望の時期を教えていただけますか？"
      : "Thank you for the reference photo, it's lovely. A 15 monme candle gives our painter plenty of room for the detail. How many candles would you like, and by when?";
  }
  if (design.mode === "photo") {
    return lang === "ja"
      ? `参考の写真をありがとうございます。とても素敵ですね。${size}のろうそくだと絵を描ける面が小さいので、もう一回り大きいサイズにすると細かいところまで描けます。サイズはこのままがよろしいですか？`
      : `Thank you for the reference photo, it's lovely. On a ${sizeEn} candle the painting area is quite small; one size up would let our painter keep more of the detail. Would you like to stay with ${sizeEn}?`;
  }
  if (design.finish === "vermilion") {
    return lang === "ja"
      ? `ご注文のご相談ありがとうございます。朱色の地に描く場合、絵柄の色は金・白・黒などが映えます。ご希望の色はありますか？本数もお知らせください。`
      : `Thank you for your design. On a vermilion candle, gold, white or black paint stands out best. Do you have a colour in mind for the motif? Please also let us know how many candles you need.`;
  }
  return lang === "ja"
    ? `ご注文のご相談ありがとうございます。${size}で承れます。絵柄の色はお任せでよろしいですか？それともご希望の色がありますか？本数とご希望の時期もお知らせください。`
    : `Thank you for your design. We can make it in ${sizeEn}. Shall our painter choose the colours, or do you have colours in mind? Please also tell us how many candles you need and when.`;
}

/** Demo stand-in for "the studio replies a few seconds later". Runs in every open tab; the first one to see a due reply sends it. */
export function DemoAutomation() {
  const s = useStore();
  const { lang, t } = useLang();

  useEffect(() => {
    if (!s) return;
    const due = s.customs.filter((c) => c.autoReplyAt);
    if (!due.length) return;
    const next = Math.min(...due.map((c) => new Date(c.autoReplyAt as string).getTime()));
    const timer = window.setTimeout(() => {
      let sent = 0;
      mutate((d) => {
        d.customs.forEach((c) => {
          if (!c.autoReplyAt || new Date(c.autoReplyAt).getTime() > Date.now()) return;
          c.autoReplyAt = null;
          c.thread.push({ id: uid("msg"), from: "artisan", text: scriptedReply(c.design, lang), at: new Date().toISOString() });
          c.unreadForCustomer = (c.unreadForCustomer ?? 0) + 1;
          if (c.status === "new") c.status = "discussing";
          sent += 1;
        });
      });
      if (sent) toast(t("工房から返信が届きました", "The studio replied to your design"), t("メッセージ", "Messages"));
    }, Math.max(0, next - Date.now()));
    return () => window.clearTimeout(timer);
  }, [s, lang, t]);

  return null;
}
