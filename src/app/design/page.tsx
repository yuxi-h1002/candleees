"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { CandlePreview } from "@/components/design/candle-preview";
import { MotifThumb } from "@/components/design/motifs";
import { MoldingSequence, useLayering } from "@/components/design/sequences";
import { useLang } from "@/components/lang-provider";
import { SlotPhoto } from "@/components/photo";
import { PhotoPicker } from "@/components/photo-picker";
import { AIBadge, SignInPrompt } from "@/components/ui";
import { VoiceMemo } from "@/components/voice-memo";
import { referenceSketch } from "@/lib/ai-demo";
import { FINISHES, MOTIFS, SHAPES, SIZES, WAXES, WHY_CARDS, flowNote, sizeBurnTime } from "@/lib/design";
import { mutate, uid } from "@/lib/store";
import type { CandleDesign, DesignMode, L } from "@/lib/types";

const DRAFT_KEY = "nakamura-design-draft";
const LAST = 8;

const EMPTY: CandleDesign = { shape: "ikari", size: "4", wax: "haze", finish: "white", mode: "motif", motif: null, note: "", photo: null, sketch: null };

type Draft = { step: number; design: CandleDesign };

function loadDraft(): Draft | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as Draft) : null;
  } catch {
    return null;
  }
}

function saveDraft(draft: Draft | null) {
  try {
    if (draft) window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    else window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    // photo too large for storage: the draft just won't survive a reload
  }
}

/** "From the workshop": a short teaching note on every step. */
function WorkshopNote({ note }: { note: { title?: L; body: L } | null }) {
  const { t, pick } = useLang();
  if (!note) return null;
  return (
    <aside className="workshop-note">
      <p className="workshop-note-label">{t("工房より", "From the workshop")}</p>
      {note.title ? <strong>{pick(note.title)}</strong> : null}
      <p>{pick(note.body)}</p>
    </aside>
  );
}

function Heading({ step, title, sub }: { step: number; title: string; sub?: string }) {
  const { t } = useLang();
  return (
    <>
      {step > 0 && step < LAST ? <p className="flow-step">{t(`ステップ ${step} / 7`, `Step ${step} of 7`)}</p> : null}
      <header className="flow-heading">
        <h1>{title}</h1>
        {sub ? <p>{sub}</p> : null}
      </header>
    </>
  );
}

function DesignFlow() {
  const params = useSearchParams();
  const { customer } = useAuth();
  const { t, pick, lang } = useLang();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [design, setDesign] = useState<CandleDesign>(EMPTY);
  const [restored, setRestored] = useState(false);
  const [prompt, setPrompt] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [sketching, setSketching] = useState(false);
  const [trimmed, setTrimmed] = useState(false);

  // restore a draft (e.g. after signing in from the send step)
  useEffect(() => {
    const draft = loadDraft();
    if (draft) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore the saved draft after hydration
      setDesign({ ...EMPTY, ...draft.design });
      setStep(params.get("send") ? LAST : Math.min(draft.step, LAST));
    }
    setRestored(true);
  }, [params]);

  useEffect(() => {
    if (restored && !sent) saveDraft({ step, design });
  }, [restored, step, design, sent]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    if (step !== 7) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- replay the trimming animation each time the step opens
    setTrimmed(false);
    const timer = window.setTimeout(() => setTrimmed(true), 1400);
    return () => window.clearTimeout(timer);
  }, [step]);

  const { layer, thickness } = useLayering(step === 5);
  const update = (patch: Partial<CandleDesign>) => setDesign((d) => ({ ...d, ...patch }));
  const go = (n: number) => {
    setDir(n > step ? 1 : -1);
    setStep(Math.max(0, Math.min(LAST, n)));
  };

  async function onPhoto(urls: string[]) {
    const photo = urls[0] ?? null;
    if (!photo) return update({ photo: null, sketch: null });
    update({ photo, sketch: null });
    setSketching(true);
    try {
      const result = await referenceSketch(photo);
      update({ photo, sketch: result.sketch });
    } finally {
      setSketching(false);
    }
  }

  function send() {
    if (!customer) return setPrompt(true);
    const id = uid("custom");
    const now = new Date();
    const summary = summaryLines(design).map((row) => `${row[0]}: ${row[1]}`).join(" · ");
    mutate((d) => {
      d.customs.unshift({
        id,
        design,
        status: "new",
        createdAt: now.toISOString(),
        customer: { name: customer.name, email: customer.email },
        mine: true,
        thread: [{ id: uid("msg"), from: "customer", text: design.note.trim() || summary, at: now.toISOString() }],
        autoReplyAt: new Date(now.getTime() + 6000).toISOString(),
        unreadForCustomer: 0,
        unreadForArtisan: 1,
      });
    });
    saveDraft(null);
    setSent(id);
  }

  function summaryLines(d: CandleDesign): [string, string][] {
    const shape = SHAPES.find((s) => s.id === d.shape);
    const size = SIZES.find((s) => s.id === d.size);
    const wax = WAXES.find((w) => w.id === d.wax);
    const finish = FINISHES.find((f) => f.id === d.finish);
    const motif = MOTIFS.find((m) => m.id === d.motif);
    const designText =
      d.mode === "motif" ? (motif ? pick(motif.name) : t("未選択", "Not chosen")) : d.mode === "describe" ? d.note || t("（メモなし）", "(no note)") : d.photo ? t("参考写真あり", "Reference photo") : t("未選択", "Not chosen");
    return [
      [t("形", "Shape"), shape ? pick(shape.name) : ""],
      [t("大きさ", "Size"), size ? pick(size.name) : ""],
      [t("蝋", "Wax"), wax ? pick(wax.name) : ""],
      [t("仕上げ", "Finish"), finish ? pick(finish.name) : ""],
      [t("絵柄", "Design"), designText],
    ];
  }

  const showPreview = step >= 2 && step <= 7 && !sent;
  const canNext = step !== 6 || (design.mode === "motif" ? Boolean(design.motif) : design.mode === "describe" ? Boolean(design.note.trim()) : Boolean(design.photo));

  // ---------- screens ----------

  function screen() {
    if (sent) {
      return (
        <div className="design-done">
          <CandlePreview design={design} flame label={t("あなたのろうそく", "Your candle")} />
          <span className="status success">{t("送信済み", "Sent")}</span>
          <header className="flow-heading">
            <h1>{t("デザインを工房に送りました。", "Your design is with the studio.")}</h1>
            <p>{t("サイズや時期、お値段などの詳細は、メッセージでご連絡します。", "They'll reply in your messages about details, timing and price.")}</p>
          </header>
          <div className="button-row">
            <Link className="button" href="/account?tab=messages">{t("メッセージを見る", "Open my messages")}</Link>
            <Link className="button secondary" href="/shop">{t("ショップを見る", "Browse the shop")}</Link>
          </div>
        </div>
      );
    }

    switch (step) {
      case 0:
        return (
          <div className="design-welcome">
            <SlotPhoto className="design-welcome-photo" priority ratio="16 / 10" sizes="(max-width: 900px) 100vw, 900px" slot="designWelcome" />
            <p className="eyebrow">{t("京蝋燭なかむら", "Kyo-rousoku Nakamura")}</p>
            <header className="flow-heading">
              <h1>{t("京蝋燭なかむらへようこそ。あなただけのろうそくをつくりましょう。", "Welcome to Kyo-rousoku Nakamura. Let's make your own candle.")}</h1>
              <p>{t("京都・伏見で、植物の蝋と手仕事で和ろうそくをつくっている工房です。", "A workshop in Fushimi, Kyoto, making Japanese candles by hand from plant wax.")}</p>
            </header>
            <WorkshopNote note={flowNote("welcome")} />
          </div>
        );
      case 1:
        return (
          <>
            <Heading step={1} sub={t("西洋のろうそくとの違いは、蝋と芯にあります。", "The difference from Western candles lies in the wax and the wick.")} title={t("和ろうそくが特別な理由", "Why Japanese candles are special")} />
            <div className="why-cards">
              {WHY_CARDS.map((card, i) => (
                <motion.article animate={{ opacity: 1, y: 0 }} className="why-card" initial={{ opacity: 0, y: 10 }} key={card.id} transition={{ delay: 0.12 * i }}>
                  <svg aria-hidden="true" className="why-icon" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.3" viewBox="0 0 48 48">
                    {card.id === "wax" ? <path d="M24 6c8 8 12 14 12 22a12 12 0 0 1-24 0c0-8 4-14 12-22ZM24 40V24M24 30l-6-5M24 26l6-5" /> : null}
                    {card.id === "wick" ? <><path d="M18 42V14a6 6 0 0 1 12 0v28" /><path d="M22 42V16a2 2 0 0 1 4 0v26" /><path d="M24 4v4" /></> : null}
                    {card.id === "smoke" ? <><path d="M24 40c-6 0-9-5-9-10 0-7 9-14 9-22 0 8 9 15 9 22 0 5-3 10-9 10Z" /><path d="M14 10c2 2 2 4 0 6M34 8c2 2 2 4 0 6" strokeDasharray="1 3" /></> : null}
                  </svg>
                  <h3>{pick(card.title)}</h3>
                  <p>{pick(card.body)}</p>
                </motion.article>
              ))}
            </div>
            <WorkshopNote note={flowNote("why")} />
          </>
        );
      case 2:
        return (
          <>
            <Heading step={2} sub={t("形と大きさを選んでください。右のスケッチが変わります。", "Choose a shape and a size. The sketch updates as you go.")} title={t("形と大きさ", "Shape and size")} />
            <p className="choice-label">{t("形", "Shape")}</p>
            <div className="flow-grid two">
              {SHAPES.map((s) => (
                <button aria-pressed={design.shape === s.id} className="flow-choice tall" key={s.id} onClick={() => update({ shape: s.id })} type="button">
                  <strong>{pick(s.name)}</strong>
                  <small>{pick(s.hint)}</small>
                </button>
              ))}
            </div>
            <p className="choice-label">{t("大きさ", "Size")}</p>
            <div className="flow-grid three">
              {SIZES.map((s) => (
                <button aria-pressed={design.size === s.id} className="flow-choice" key={s.id} onClick={() => update({ size: s.id })} type="button">
                  <strong>{pick(s.name)}</strong>
                  <small>{sizeBurnTime(s.id) ? pick(sizeBurnTime(s.id)!) : pick(s.hint)}</small>
                </button>
              ))}
            </div>
            <WorkshopNote note={flowNote("size")} />
          </>
        );
      case 3:
        return (
          <>
            <Heading step={3} sub={t("和ろうそくは植物の蝋でつくります。", "Japanese candles are made from plant wax.")} title={t("蝋を選ぶ", "Choose the wax")} />
            <div className="flow-grid">
              {WAXES.map((w) => (
                <button aria-pressed={design.wax === w.id} className="flow-choice tall wide" key={w.id} onClick={() => update({ wax: w.id })} type="button">
                  <strong>{pick(w.name)}</strong>
                  <small>{pick(w.hint)}</small>
                </button>
              ))}
            </div>
            <WorkshopNote note={flowNote("wick")} />
          </>
        );
      case 4:
        return (
          <>
            <Heading step={4} sub={t("見ているだけで大丈夫です。タップすると次の場面に進みます。", "Just watch, or tap to move through it.")} title={t("型に流す", "Molding")} />
            <MoldingSequence />
            <WorkshopNote note={flowNote("mold")} />
          </>
        );
      case 5:
        return (
          <>
            <Heading step={5} sub={t("仕上げの色を選んでください。", "Choose the finish.")} title={t("清浄生掛け（手で塗り重ねる）", "Hand layering (清浄生掛け)")} />
            <div className="flow-grid two">
              {FINISHES.map((f) => (
                <button aria-pressed={design.finish === f.id} className="flow-choice tall" key={f.id} onClick={() => update({ finish: f.id })} type="button">
                  <strong>{pick(f.name)}</strong>
                  <small>{pick(f.hint)}</small>
                </button>
              ))}
            </div>
            <p className="layer-count" aria-live="polite">{t(`${layer} 層目`, `Layer ${layer}`)}<span style={{ width: `${(layer / 6) * 100}%` }} /></p>
            <WorkshopNote note={flowNote("layer")} />
          </>
        );
      case 6:
        return (
          <>
            <Heading step={6} sub={t("実際の絵付けは、工房の絵師が一本ずつ手で描きます。", "In real life the studio's painter paints each candle by hand.")} title={t("絵柄", "Your design")} />
            <div className="flow-toggle three">
              {([
                ["motif", t("柄を選ぶ", "Pick a motif")],
                ["describe", t("言葉で伝える", "Describe it")],
                ["photo", t("写真で伝える", "Upload a photo")],
              ] as [DesignMode, string][]).map(([mode, label]) => (
                <button aria-pressed={design.mode === mode} key={mode} onClick={() => update({ mode })} type="button">{label}</button>
              ))}
            </div>

            {design.mode === "motif" ? (
              <div className="motif-grid">
                {MOTIFS.map((m) => (
                  <button aria-pressed={design.motif === m.id} className="motif-choice" key={m.id} onClick={() => update({ motif: m.id })} type="button">
                    <MotifThumb motif={m.id} />
                    <span>{pick(m.name)}</span>
                  </button>
                ))}
              </div>
            ) : null}

            {design.mode === "describe" ? (
              <div className="stack">
                <label className="flow-field">
                  {t("職人へのデザインメモ", "Design note for the artisan")}
                  <textarea className="flow-textarea" onChange={(e) => update({ note: e.target.value })} placeholder={t("例：祖母の米寿のお祝いに、桜と「八十八」の文字を。", "e.g. Cherry blossom and the number 88 for my grandmother's 88th birthday.")} value={design.note} />
                </label>
                <VoiceMemo hint={t("話した内容がメモに追加されます。", "What you say is added to the note.")} key={lang} onTranscript={(text) => setDesign((d) => ({ ...d, note: d.note ? `${d.note}\n${text}` : text }))} />
              </div>
            ) : null}

            {design.mode === "photo" ? (
              <div className="stack">
                <PhotoPicker onChange={(urls) => void onPhoto(urls)} samples={false} value={design.photo ? [design.photo] : []} />
                {sketching ? <p className="flow-thinking"><span className="typing"><i /><i /><i /></span>{t("参考スケッチをつくっています…", "Making a reference sketch…")}</p> : null}
                {design.sketch ? (
                  <div className="notice ai sketch-notice">
                    <AIBadge label={t("参考スケッチ", "Reference sketch")} />
                    <p>{t("大まかな参考スケッチです。最終的な絵柄は職人が手で描きます。", "A rough reference. The artisan will paint the final design by hand.")}</p>
                  </div>
                ) : null}
                <label className="flow-field">
                  {t("ひとこと（任意）", "A short note (optional)")}
                  <input className="flow-input" onChange={(e) => update({ note: e.target.value })} placeholder={t("例：このツリーを小さく、金色で", "e.g. This tree, small, in gold")} value={design.note} />
                </label>
              </div>
            ) : null}
            <WorkshopNote note={flowNote("paint")} />
          </>
        );
      case 7:
        return (
          <>
            <Heading step={7} sub={trimmed ? t("できあがりです。", "Here is your candle.") : t("上下を切りそろえています…", "Trimming the top and bottom…")} title={t("仕上げ", "Finishing")} />
            <dl className="summary-list">
              {summaryLines(design).map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <WorkshopNote note={flowNote("trim")} />
          </>
        );
      default:
        return (
          <>
            <Heading step={8} sub={t("工房がデザインを確認して、詳細・時期・お値段をメッセージでお知らせします。お支払いはまだ発生しません。", "The studio will look at your design and reply in your messages about details, timing and price. Nothing is charged now.")} title={t("職人に送る", "Send to the artisan")} />
            <div className="send-card">
              <CandlePreview design={design} flame label={t("あなたのろうそく", "Your candle")} />
              <dl className="summary-list">
                {summaryLines(design).map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <button className="join-submit" onClick={send} type="button">{t("デザインを職人に送る", "Send my design to the maker")}</button>
            {!customer ? <p className="flow-fine">{t("送信にはログインが必要です。デザインは保存されています。", "You'll be asked to sign in. Your design is saved.")}</p> : null}
          </>
        );
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="flow design-flow" data-preview={showPreview} data-step={sent ? "done" : String(step)}>
        <div className="flow-progress" aria-hidden="true"><span style={{ transform: `scaleX(${sent ? 1 : step / LAST})` }} /></div>
        <div className="design-col">
          <div className="design-grid">
            {showPreview ? (
              <div className="design-preview">
                <CandlePreview
                  design={design}
                  flame={step === 7 && trimmed}
                  label={t("ろうそくのプレビュー", "Candle preview")}
                  rough={step < 7 || !trimmed}
                  showDesign={step >= 6}
                  showFinish={step >= 5}
                  thickness={step === 5 ? thickness : step > 5 ? 1 : 0.82}
                />
                <p className="design-preview-caption">
                  {step >= 5 && design.finish === "vermilion" ? t("墨のスケッチ：朱色は斜線で表しています", "Ink sketch: vermilion is shown as hatching") : t("ライブプレビュー", "Live preview")}
                </p>
              </div>
            ) : null}
            <AnimatePresence custom={dir} mode="wait">
              <motion.section
                animate={{ x: 0, opacity: 1 }}
                className="flow-screen design-screen"
                exit={{ x: -24 * dir, opacity: 0 }}
                initial={{ x: 40 * dir, opacity: 0 }}
                key={sent ? "done" : step}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                {screen()}
              </motion.section>
            </AnimatePresence>
          </div>

          {!sent ? (
            <nav aria-label={t("ステップ操作", "Step navigation")} className="flow-bar">
              <button className="flow-link" disabled={step === 0} onClick={() => go(step - 1)} type="button">{t("戻る", "Back")}</button>
              <div className="flow-bar-right">
                {step < LAST ? (
                  <button className="flow-link primary" disabled={!canNext} onClick={() => go(step + 1)} type="button">
                    {step === 0 ? t("はじめる", "Start") : t("次へ", "Next")}
                  </button>
                ) : null}
              </div>
            </nav>
          ) : null}
        </div>

        <SignInPrompt
          next="/design?send=1"
          onClose={() => setPrompt(false)}
          open={prompt}
          reason={t("デザインを送るにはログインしてください。デザインはこのまま保存されます。", "Sign in to send your design. It's saved and will be waiting for you.")}
        />
      </main>
    </MotionConfig>
  );
}

export default function DesignPage() {
  return (
    <Suspense fallback={<main className="flow" />}>
      <DesignFlow />
    </Suspense>
  );
}
