"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/lang-provider";

type RecognitionResult = { isFinal: boolean; 0: { transcript: string } };
type RecognitionEvent = { resultIndex: number; results: ArrayLike<RecognitionResult> };
type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: RecognitionEvent) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
};
type RecognitionCtor = new () => Recognition;

/** Records a voice memo with the browser's speech recognition (ja-JP or en-US, following the page language) and returns the transcript. */
export function VoiceMemo({ onTranscript, hint }: { onTranscript: (text: string) => void; hint?: string }) {
  const { lang, t } = useLang();
  const [supported, setSupported] = useState(true);
  const [recording, setRecording] = useState(false);
  const [live, setLive] = useState("");
  const [error, setError] = useState("");
  const recRef = useRef<Recognition | null>(null);
  const finalRef = useRef("");

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
    // eslint-disable-next-line react-hooks/set-state-in-effect -- feature detection after mount
    if (!w.SpeechRecognition && !w.webkitSpeechRecognition) setSupported(false);
  }, []);

  function start() {
    const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = lang === "ja" ? "ja-JP" : "en-US";
    rec.continuous = true;
    rec.interimResults = true;
    finalRef.current = "";
    rec.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        if (result.isFinal) finalRef.current += result[0].transcript;
        else interim += result[0].transcript;
      }
      setLive(finalRef.current + interim);
    };
    rec.onerror = (event) => setError(event.error === "not-allowed" ? t("マイクの使用が許可されていません。", "Microphone access was blocked.") : t(`音声認識エラー：${event.error}`, `Speech recognition error: ${event.error}`));
    rec.onend = () => {
      setRecording(false);
      if (finalRef.current.trim()) onTranscript(finalRef.current.trim());
    };
    recRef.current = rec;
    setError("");
    setLive("");
    setRecording(true);
    rec.start();
  }

  function stop() {
    recRef.current?.stop();
  }

  if (!supported) {
    return <p className="hint">{t("このブラウザでは音声入力が使えません（Chrome をおすすめします）。上の欄に書いても同じです。", "Voice input isn't available in this browser (Chrome works best). Typing in the box works just as well.")}</p>;
  }

  return (
    <div className="recorder">
      {recording ? (
        <>
          <span className="dot" aria-hidden="true" />
          <span className="small">{t("録音中… 話し終わったら「停止」", "Listening… press Stop when you're done")}</span>
          <button className="small danger" onClick={stop} type="button">■ {t("停止", "Stop")}</button>
        </>
      ) : (
        <>
          <button className="small secondary" onClick={start} type="button">{t("音声で伝える", "Speak your idea")}</button>
          {hint ? <span className="hint">{hint}</span> : null}
        </>
      )}
      {live ? <p className="small" style={{ width: "100%", margin: 0, color: "var(--foreground)" }}>{live}</p> : null}
      {error ? <p className="small" style={{ width: "100%", margin: 0, color: "var(--danger)" }}>{error}</p> : null}
    </div>
  );
}
