"use client";

import Image from "@/components/k-image";
import { useRef } from "react";
import { useLang } from "@/components/lang-provider";
import { readImage, SAMPLE_PHOTOS } from "@/lib/image";

type Props = {
  value: string[];
  onChange: (next: string[]) => void;
  multiple?: boolean;
  /** false = the artisan's own uploads only (no sample photos to pick from). */
  samples?: boolean;
};

/** Choose photos: upload from the device, and (prototype) optionally pick a sample. */
export function PhotoPicker({ value, onChange, multiple = false, samples = true }: Props) {
  const { t } = useLang();
  const inputRef = useRef<HTMLInputElement>(null);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    const urls = await Promise.all(Array.from(files).slice(0, multiple ? 8 : 1).map((file) => readImage(file)));
    onChange(multiple ? [...value, ...urls] : [urls[0]]);
    if (inputRef.current) inputRef.current.value = "";
  }

  const fileInput = <input accept="image/*" hidden multiple={multiple} onChange={(event) => void onFiles(event.target.files)} ref={inputRef} type="file" />;

  if (!samples) {
    return (
      <div className="photo-upload">
        {value.map((src, index) => (
          <div className="photo-upload-item" key={src.slice(-40) + index}>
            <Image alt="" fill sizes="160px" src={src} unoptimized={src.startsWith("data:")} />
            <button aria-label={t("この写真を削除", "Remove this photo")} className="photo-upload-remove" onClick={() => onChange(value.filter((_, i) => i !== index))} type="button">×</button>
          </div>
        ))}
        {multiple || !value.length ? (
          <button className="photo-upload-add" onClick={() => inputRef.current?.click()} type="button">
            <span aria-hidden="true">+</span>
            {value.length ? t("写真を追加", "Add more") : multiple ? t("写真を選ぶ", "Choose photos") : t("写真を選ぶ", "Choose a photo")}
          </button>
        ) : null}
        {fileInput}
      </div>
    );
  }

  const options = [...value.filter((v) => !SAMPLE_PHOTOS.includes(v)), ...SAMPLE_PHOTOS];
  function toggle(src: string) {
    if (!multiple) return onChange([src]);
    onChange(value.includes(src) ? value.filter((v) => v !== src) : [...value, src]);
  }

  return (
    <div className="stack">
      <div className="row">
        <button className="secondary small" onClick={() => inputRef.current?.click()} type="button">{t("写真をアップロード", "Upload photo")}</button>
        <span className="hint">{t("またはサンプルから選ぶ（試作版）", "or pick a sample (prototype)")}</span>
        {fileInput}
      </div>
      <div className="photo-picker">
        {options.map((src) => (
          <button aria-label={src} aria-pressed={value.includes(src)} key={src} onClick={() => toggle(src)} type="button">
            <Image alt="" fill sizes="120px" src={src} unoptimized={src.startsWith("data:")} />
          </button>
        ))}
      </div>
    </div>
  );
}
