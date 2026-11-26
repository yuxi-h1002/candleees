"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { CandlePreview } from "@/components/design/candle-preview";
import { MotifThumb } from "@/components/design/motifs";
import { MoldingSequence, useLayering } from "@/components/design/sequences";
import { StudioScene } from "@/components/design/studio-scene";
import Image from "@/components/k-image";
import { useLang } from "@/components/lang-provider";
import { PhotoPicker } from "@/components/photo-picker";
import { AIBadge, SignInPrompt } from "@/components/ui";
import { VoiceMemo } from "@/components/voice-memo";
import { referenceSketch } from "@/lib/ai-demo";
import { FINISHES, MOTIFS, SHAPES, SIZES, WAXES, WHY_CARDS, flowNote, sizeBurnTime } from "@/lib/design";
import { DESIGN_SCENES, DONE_SCENE, FINISH_PHOTOS, WAX_PHOTOS, WHY_PHOTOS } from "@/lib/photos";
import { mutate, uid } from "@/lib/store";
import type { CandleDesign, DesignMode, L } from "@/lib/types";

const DRAFT_KEY = "nakamura-design-draft";
const LAST = 8;
const ease = [0.22, 1, 0.36, 1] as const;

const EMPTY: CandleDesign = { shape: "ikari", size: "4", customShape: "", customSize: "", wax: "haze", finish: "white", mode: "motif", motif: null, note: "", photo: null, sketch: null };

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

/** On phones the note can't sit on the photo, so it follows the choices instead. */
function MobileNote({ note }: { note: { title?: L; body: L } | null }) {
  const { t, pick } = useLang();
  if (!note) return null;
  return (
    <aside className="workshop-note mobile-only">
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

  function summaryLines(d: CandleDesign): [string, string][] {
    const shape = SHAPES.find((s) => s.id === d.shape);
    const size = SIZES.find((s) => s.id === d.size);
    const wax = WAXES.find((w) => w.id === d.wax);
    const finish = FINISHES.find((f) => f.id === d.finish);
    const motif = MOTIFS.find((m) => m.id === d.motif);
    const designText =
      d.mode === "motif" ? (motif ? pick(motif.name) : t("未選択", "Not chosen")) : d.mode === "describe" ? d.note || t("（メモなし）", "(no note)") : d.photo ? t("参考写真あり", "Reference photo") : t("未選択", "Not chosen");
    return [
      [t("形", "Shape"), d.shape === "custom" ? `${t("ご希望", "Your own")}: ${d.customShape}` : shape ? pick(shape.name) : ""],
      [t("大きさ", "Size"), d.size === "custom" ? `${t("ご希望", "Your own")}: ${d.customSize}` : size ? pick(size.name) : ""],
      [t("蝋", "Wax"), wax ? pick(wax.name) : ""],
      [t("仕上げ", "Finish"), finish ? pick(finish.name) : ""],
      [t("絵柄", "Design"), designText],
    ];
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

  const scene = sent ? DONE_SCENE : DESIGN_SCENES[step];
  const note = !sent && scene.note ? flowNote(scene.note) : null;
  const hero = step === 0 && !sent;
  const showPreview = (step >= 2 || Boolean(sent)) && !hero;
  const canNext =
    (step !== 2 || ((design.shape !== "custom" || Boolean(design.customShape.trim())) && (design.size !== "custom" || Boolean(design.customSize.trim())))) &&
    (step !== 6 || (design.mode === "motif" ? Boolean(design.motif) : design.mode === "describe" ? Boolean(design.note.trim()) : Boolean(design.photo)));

  const preview = showPreview ? (
    <>
      <CandlePreview
        compact
        design={design}
        flame={Boolean(sent) || step === 8 || (step === 7 && trimmed)}
        label={t("ろうそくのプレビュー", "Candle preview")}
        rough={!sent && step < 8 && (step < 7 || !trimmed)}
        showDesign={Boolean(sent) || step >= 6}
        showFinish={Boolean(sent) || step >= 5}
        thickness={step === 5 && !sent ? thickness : step > 5 || sent ? 1 : 0.82}
      />
      <p className="scene-preview-label">
        {step >= 5 && design.finish === "vermilion" ? t("朱の仕上げ", "Vermilion finish") : t("あなたのろうそく", "Your candle")}
      </p>
    </>
  ) : null;

  // ---------- the right-hand panel, one screen per step ----------

  function screen() {
    if (sent) {
      return (
        <div className="design-done">
          <span className="status success">{t("送信済み", "Sent")}</span>
          <header className="flow-heading">
            <h1>{t("デザインを工房に送りました。", "Your design is with the studio.")}</h1>
            <p>{t("サイズや時期、お値段などの詳細は、メッセージでご連絡します。", "They'll reply in your messages about details, timing and price.")}</p>
          </header>
          <dl className="summary-list">
            {summaryLines(design).map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          <div className="button-row">
            <Link className="button" href="/account?tab=messages">{t("メッセージを見る", "Open my messages")}</Link>
            <Link className="button secondary plain" href="/shop">{t("ショップを見る", "Browse the shop")}</Link>
          </div>
        </div>
      );
    }

    switch (step) {
      case 1:
        return (
          <>
            <Heading step={1} sub={t("西洋のろうそくとの違いは、蝋と芯にあります。", "The difference from Western candles lies in the wax and the wick.")} title={t("和ろうそくが特別な理由", "Why Japanese candles are special")} />
            <div className="why-cards">
              {WHY_CARDS.map((card, i) => (
                <motion.article animate={{ opacity: 1, y: 0 }} className="why-card" initial={{ opacity: 0, y: 14 }} key={card.id} transition={{ delay: 0.12 * i, duration: 0.5, ease }}>
                  <div className="why-photo">
                    <Image alt="" fill sizes="(max-width: 900px) 30vw, 180px" src={WHY_PHOTOS[card.id]} />
                  </div>
                  <div className="why-text">
                    <h3>{pick(card.title)}</h3>
                    <p>{pick(card.body)}</p>
                  </div>
                </motion.article>
              ))}
            </div>
            <MobileNote note={note} />
          </>
        );
      case 2:
        return (
          <>
            <Heading step={2} sub={t("形と大きさを選んでください。写真の上のスケッチが変わります。", "Choose a shape and a size. The sketch on the bench updates as you go.")} title={t("形と大きさ", "Shape and size")} />
            <p className="choice-label">{t("形", "Shape")}</p>
            <div className="flow-grid three">
              {SHAPES.map((s) => (
                <button aria-pressed={design.shape === s.id} className="flow-choice tall" key={s.id} onClick={() => update({ shape: s.id })} type="button">
                  <strong>{pick(s.name)}</strong>
                  <small>{pick(s.hint)}</small>
                </button>
              ))}
            </div>
            <p className="choice-label">{t("大きさ", "Size")}</p>
            <div className="flow-grid four">
              {SIZES.map((s) => (
                <button aria-pressed={design.size === s.id} className="flow-choice" key={s.id} onClick={() => update({ size: s.id })} type="button">
                  <strong>{pick(s.name)}</strong>
                  <small>{sizeBurnTime(s.id) ? pick(sizeBurnTime(s.id)!) : pick(s.hint)}</small>
                </button>
              ))}
            </div>
            {design.shape === "custom" || design.size === "custom" ? (
              <motion.div animate={{ opacity: 1, y: 0 }} className="custom-request" initial={{ opacity: 0, y: 8 }} transition={{ duration: 0.35, ease }}>
                <p className="choice-label">{t("職人へのご相談", "Your request to the maker")}</p>
                {design.shape === "custom" ? (
                  <label className="flow-field">
                    {t("どんな形ですか？", "Describe your shape")}
                    <textarea className="flow-textarea" onChange={(e) => update({ customShape: e.target.value })} placeholder={t("例：細長い六角形、上がすこし広がる形", "e.g. a slim hexagonal candle that widens a little at the top")} value={design.customShape} />
                  </label>
                ) : null}
                {design.size === "custom" ? (
                  <label className="flow-field">
                    {t("どのくらいの大きさですか？", "Describe the size you need")}
                    <input className="flow-input" onChange={(e) => update({ customSize: e.target.value })} placeholder={t("例：30匁くらい、高さ25cmほど", "e.g. about 30 monme, or 25 cm tall")} value={design.customSize} />
                  </label>
                ) : null}
                <p className="flow-fine">{t("150匁以上の碇型・棒型は特注（受注生産）でお作りしています。スケッチは点線で表示し、実際の形は職人がご相談のうえ決めます。", "Ikari-gata and bo-gata candles of 150 monme and above are made to order. The sketch shows a dashed outline; the maker will settle the real shape with you.")}</p>
              </motion.div>
            ) : null}
            <MobileNote note={note} />
          </>
        );
      case 3:
        return (
          <>
            <Heading step={3} sub={t("和ろうそくは植物の蝋でつくります。", "Japanese candles are made from plant wax.")} title={t("蝋を選ぶ", "Choose the wax")} />
            <div className="wax-grid">
              {WAXES.map((w, i) => (
                <motion.div animate={{ opacity: 1, y: 0 }} className="wax-card" initial={{ opacity: 0, y: 12 }} key={w.id} transition={{ delay: 0.08 * i, duration: 0.45, ease }}>
                  <button aria-pressed={design.wax === w.id} className="wax-choice" onClick={() => update({ wax: w.id })} type="button">
                    <span className="wax-photo">
                      <Image alt={pick(w.name)} fill sizes="(max-width: 900px) 34vw, 200px" src={WAX_PHOTOS[w.id].src} style={{ objectPosition: WAX_PHOTOS[w.id].focus }} />
                      <span aria-hidden="true" className="wax-check">✓</span>
                    </span>
                    <span className="wax-text">
                      <strong>{pick(w.name)}</strong>
                      <small>{pick(w.hint)}</small>
                    </span>
                  </button>
                  <a className="wax-credit" href={WAX_PHOTOS[w.id].source} rel="noreferrer" target="_blank">{t("写真", "Photo")}: {WAX_PHOTOS[w.id].credit}</a>
                </motion.div>
              ))}
            </div>
            <MobileNote note={note} />
          </>
        );
      case 4:
        return (
          <>
            <Heading step={4} sub={t("見ているだけで大丈夫です。タップすると次の場面に進みます。", "Just watch, or tap to move through it.")} title={t("型に流す", "Molding")} />
            <MoldingSequence shape={design.shape} />
            <MobileNote note={note} />
          </>
        );
      case 5:
        return (
          <>
            <Heading step={5} sub={t("仕上げの色を選んでください。職人が一層ずつ手で塗り重ねます。", "Choose the finish. Watch the candle thicken, one hand-rubbed layer at a time.")} title={t("清浄生掛け（手で塗り重ねる）", "Hand layering (清浄生掛け)")} />
            <div className="wax-grid two">
              {FINISHES.map((f, i) => (
                <motion.div animate={{ opacity: 1, y: 0 }} className="wax-card" initial={{ opacity: 0, y: 12 }} key={f.id} transition={{ delay: 0.08 * i, duration: 0.45, ease }}>
                  <button aria-pressed={design.finish === f.id} className="wax-choice" onClick={() => update({ finish: f.id })} type="button">
                    <span className="wax-photo">
                      <Image alt={pick(f.name)} fill sizes="(max-width: 900px) 34vw, 260px" src={FINISH_PHOTOS[f.id].src} style={{ objectPosition: FINISH_PHOTOS[f.id].focus }} />
                      <span aria-hidden="true" className="wax-check">✓</span>
                    </span>
                    <span className="wax-text">
                      <strong><span aria-hidden="true" className="swatch" style={{ background: f.swatch }} />{pick(f.name)}</strong>
                      <small>{pick(f.hint)}</small>
                    </span>
                  </button>
                  {FINISH_PHOTOS[f.id].credit ? (
                    <a className="wax-credit" href={FINISH_PHOTOS[f.id].source} rel="noreferrer" target="_blank">{t("写真", "Photo")}: {FINISH_PHOTOS[f.id].credit}</a>
                  ) : (
                    <span className="wax-credit">{t("写真：京蝋燭なかむら", "Photo: Kyo-rousoku Nakamura")}</span>
                  )}
                </motion.div>
              ))}
            </div>
            <p aria-live="polite" className="layer-count">{t(`${layer} 層目`, `Layer ${layer}`)}<span style={{ width: `${(layer / 6) * 100}%` }} /></p>
            <MobileNote note={note} />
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
            <MobileNote note={note} />
          </>
        );
      case 7:
        return (
          <>
            <Heading step={7} sub={trimmed ? t("できあがりです。", "Here is your candle.") : t("上下を切りそろえています…", "Trimming the top and bottom…")} title={t("仕上げ", "Finishing")} />
            <dl className="summary-list">
              {summaryLines(design).map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
            <MobileNote note={note} />
          </>
        );
      default:
        return (
          <>
            <Heading step={8} sub={t("工房がデザインを確認して、詳細・時期・お値段をメッセージでお知らせします。お支払いはまだ発生しません。", "The studio will look at your design and reply in your messages about details, timing and price. Nothing is charged now.")} title={t("職人に送る", "Send to the artisan")} />
            <dl className="summary-list">
              {summaryLines(design).map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
            <button className="join-submit send-button" onClick={send} type="button">{t("デザインを職人に送る", "Send my design to the maker")}</button>
            {!customer ? <p className="flow-fine">{t("送信にはログインが必要です。デザインは保存されています。", "You'll be asked to sign in. Your design is saved.")}</p> : null}
          </>
        );
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <main className="flow design-flow studio" data-hero={hero} data-step={sent ? "done" : String(step)}>
        <div aria-hidden="true" className="flow-progress"><span style={{ transform: `scaleX(${sent ? 1 : step / LAST})` }} /></div>
        <div className="studio-layout">
          <StudioScene hero={hero} note={note} preview={preview} scene={scene} sceneKey={sent ? "done" : String(step)}>
            {hero ? (
              <div className="scene-hero">
                <p className="scene-label"><span>{t("京蝋燭なかむら", "Kyo-rousoku Nakamura")}</span><span>{t("京都・伏見", "Fushimi, Kyoto")}</span></p>
                <h1>{t("京蝋燭なかむらへようこそ。あなただけのろうそくをつくりましょう。", "Welcome to Kyo-rousoku Nakamura. Let's make your own candle.")}</h1>
                <p>{t("京都・伏見で、植物の蝋と手仕事で和ろうそくをつくっている工房です。芯を差し、蝋を流し、手で塗り重ねる工程を、ひとつずつ見ていきます。", "A workshop in Fushimi, Kyoto, making Japanese candles by hand from plant wax. Walk through the bench with us: wick, wax, mold, hand layering, painting.")}</p>
                <button className="scene-start" onClick={() => go(1)} type="button">{t("工房に入る", "Step into the workshop")} →</button>
              </div>
            ) : undefined}
          </StudioScene>

          {!hero ? (
            <div className="studio-panel">
              <AnimatePresence custom={dir} mode="wait">
                <motion.section
                  animate={{ x: 0, opacity: 1 }}
                  className="flow-screen design-screen"
                  exit={{ x: -24 * dir, opacity: 0 }}
                  initial={{ x: 40 * dir, opacity: 0 }}
                  key={sent ? "done" : step}
                  transition={{ duration: 0.32, ease }}
                >
                  {screen()}
                </motion.section>
              </AnimatePresence>

              {!sent ? (
                <nav aria-label={t("ステップ操作", "Step navigation")} className="flow-bar">
                  <button className="flow-link" onClick={() => go(step - 1)} type="button">{t("戻る", "Back")}</button>
                  <div className="flow-bar-right">
                    {step < LAST ? (
                      <button className="flow-link primary" disabled={!canNext} onClick={() => go(step + 1)} type="button">{t("次へ", "Next")}</button>
                    ) : null}
                  </div>
                </nav>
              ) : null}
            </div>
          ) : null}
        </div>

        <SignInPrompt
          next="/design?send=1"
          onClose={() => setPrompt(false)}
          open={prompt}
          reason={t("ログインして送信してください。デザインは保存済みです。", "Sign in to send your design. It's saved.")}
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
