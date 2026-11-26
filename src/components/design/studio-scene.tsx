"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "@/components/k-image";
import { useLang } from "@/components/lang-provider";
import type { Scene } from "@/lib/photos";
import type { L } from "@/lib/types";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * The photo side of the design flow: a workshop photo that crossfades between steps and drifts
 * slowly (like standing at the bench), a caption, the "From the workshop" note, an optional
 * pinned second photo, and the live candle sketch pinned on top like a work card.
 */
export function StudioScene({
  scene,
  sceneKey,
  note,
  preview,
  children,
  hero = false,
}: {
  scene: Scene;
  sceneKey: string;
  note?: { title?: L; body: L } | null;
  preview?: React.ReactNode;
  children?: React.ReactNode;
  hero?: boolean;
}) {
  const { t, pick } = useLang();

  return (
    <aside className="studio-scene" data-hero={hero}>
      <AnimatePresence initial={false}>
        <motion.div animate={{ opacity: 1 }} className="scene-photo" exit={{ opacity: 0 }} initial={{ opacity: 0 }} key={scene.src ?? sceneKey} transition={{ duration: 1.1, ease: "easeInOut" }}>
          {scene.src ? (
            <Image alt={pick(scene.caption)} className="scene-img" fill priority sizes="(max-width: 900px) 100vw, 55vw" src={scene.src} style={{ objectPosition: scene.focus }} />
          ) : (
            <div className="scene-slot"><span>{pick(scene.caption)}</span></div>
          )}
        </motion.div>
      </AnimatePresence>
      <div className="scene-shade" />
      <div className="scene-grain" />

      {scene.inset ? (
        <motion.figure animate={{ opacity: 1, y: 0, rotate: -2 }} className="scene-inset" initial={{ opacity: 0, y: 12, rotate: -4 }} key={`inset-${sceneKey}`} transition={{ delay: 0.5, duration: 0.7, ease }}>
          <div className="scene-inset-img">
            <Image alt={pick(scene.inset.caption)} fill sizes="180px" src={scene.inset.src} />
          </div>
          <figcaption>{pick(scene.inset.caption)}{scene.inset.credit ? <span className="scene-inset-credit">{scene.inset.credit}</span> : null}</figcaption>
        </motion.figure>
      ) : null}

      {preview ? <div className="scene-preview">{preview}</div> : null}

      <motion.div animate={{ opacity: 1, y: 0 }} className="scene-caption" initial={{ opacity: 0, y: 14 }} key={`cap-${sceneKey}`} transition={{ delay: 0.25, duration: 0.7, ease }}>
        {children ?? (
          <>
            <p className="scene-label">
              <span>{t("工房にて", "In the workshop")}</span>
              {scene.term ? <span lang="ja">{scene.term}</span> : null}
            </p>
            <p className="scene-title">{pick(scene.caption)}</p>
            {note ? (
              <div className="scene-note">
                {note.title ? <strong>{pick(note.title)}</strong> : null}
                <p>{pick(note.body)}</p>
              </div>
            ) : null}
          </>
        )}
      </motion.div>
    </aside>
  );
}
