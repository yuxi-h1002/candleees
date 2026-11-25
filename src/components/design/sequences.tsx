"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useLang } from "@/components/lang-provider";
import type { L } from "@/lib/types";

const ease = [0.22, 1, 0.36, 1] as const;

/** Wooden mold drawn in ink: two halves with a candle-shaped cavity. */
function Mold({ open = false }: { open?: boolean }) {
  return (
    <g>
      <motion.g animate={{ x: open ? -16 : 0 }} transition={{ duration: 0.8, ease }}>
        <rect className="cp-line" fill="#fff" height="120" width="40" x="60" y="60" />
        <path className="cp-thin" d="M100 70c-8 0-14 6-14 14v70c0 10 6 16 14 16" />
        {[76, 96, 116, 136, 156].map((y) => <path className="cp-hair" d={`M64 ${y}h18`} key={y} />)}
      </motion.g>
      <motion.g animate={{ x: open ? 16 : 0 }} transition={{ duration: 0.8, ease }}>
        <rect className="cp-line" fill="#fff" height="120" width="40" x="100" y="60" />
        <path className="cp-thin" d="M100 70c8 0 14 6 14 14v70c0 10-6 16-14 16" />
        {[76, 96, 116, 136, 156].map((y) => <path className="cp-hair" d={`M118 ${y}h18`} key={y} />)}
      </motion.g>
    </g>
  );
}

function WarmScene() {
  return (
    <g>
      {/* tub of hot water */}
      <path className="cp-line" d="M30 120h140l-10 80H40Z" fill="#fff" />
      <motion.path animate={{ d: ["M34 130q16-6 33 0t33 0 33 0 33 0", "M34 130q16 6 33 0t33 0 33 0 33 0", "M34 130q16-6 33 0t33 0 33 0 33 0"] }} className="cp-thin" fill="none" transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }} />
      <motion.g animate={{ y: [-30, 24] }} initial={{ y: -30 }} transition={{ duration: 1.6, ease }}>
        <g transform="translate(20 18) scale(0.8)"><Mold /></g>
      </motion.g>
      {[70, 100, 130].map((x, i) => (
        <motion.path animate={{ opacity: [0, 0.8, 0], y: [0, -26] }} className="cp-thin" d={`M${x} 112c-4-6 4-10 0-16`} fill="none" key={x} transition={{ duration: 2, delay: i * 0.5, repeat: Infinity }} />
      ))}
    </g>
  );
}

function PourScene() {
  return (
    <g>
      <Mold />
      {/* ladle */}
      <motion.g animate={{ rotate: [0, 28] }} initial={{ rotate: 0 }} style={{ transformOrigin: "150px 40px" }} transition={{ duration: 1.2, ease }}>
        <path className="cp-line" d="M110 30q0 18 20 18t20-18Z" fill="#fff" />
        <path className="cp-line" d="M150 30l36-16" />
      </motion.g>
      <motion.path animate={{ pathLength: 1, opacity: 1 }} className="cp-line" d="M112 44q-6 14-12 28" fill="none" initial={{ pathLength: 0, opacity: 0 }} transition={{ delay: 1, duration: 0.6 }} />
      <motion.rect animate={{ height: 96, y: 74 }} className="cp-wax" height={0} initial={{ height: 0, y: 170 }} transition={{ delay: 1.4, duration: 1.8, ease: "easeInOut" }} width="24" x="88" y="170" />
    </g>
  );
}

function LiftScene() {
  return (
    <g>
      <Mold open />
      <motion.g animate={{ y: -34 }} initial={{ y: 0 }} transition={{ delay: 0.8, duration: 1.2, ease }}>
        <path className="cp-body cp-line" d="M88 72h24c0 0-4 30-4 50s4 44 4 44H88s4-24 4-44-4-50-4-50Z" />
        <rect className="cp-wick" height="10" width="5" x="97.5" y="62" />
        {/* bamboo skewer still in the wick */}
        <path className="cp-thin" d="M100 62V40" />
      </motion.g>
    </g>
  );
}

const SCENES: { key: string; label: L; Scene: () => React.ReactElement }[] = [
  { key: "warm", label: { ja: "木型を湯で温める", en: "Warm the wooden mold in hot water" }, Scene: WarmScene },
  { key: "pour", label: { ja: "溶かした蝋を流し込む", en: "Pour in the melted wax" }, Scene: PourScene },
  { key: "lift", label: { ja: "固まったら型から抜く", en: "Lift the candle out once it sets" }, Scene: LiftScene },
];

/** Step 4: an educational three-part molding sequence. Plays on its own; tap to skip ahead. */
export function MoldingSequence() {
  const { pick, t } = useLang();
  const [i, setI] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setI((n) => (n + 1) % SCENES.length), 4200);
    return () => window.clearTimeout(timer);
  }, [i]);

  const scene = SCENES[i];
  return (
    <div className="sequence">
      <button aria-label={t("次の場面", "Next scene")} className="sequence-stage" onClick={() => setI((n) => (n + 1) % SCENES.length)} type="button">
        <AnimatePresence mode="wait">
          <motion.svg animate={{ opacity: 1 }} exit={{ opacity: 0 }} initial={{ opacity: 0 }} key={scene.key} transition={{ duration: 0.35 }} viewBox="0 0 200 220">
            <scene.Scene />
          </motion.svg>
        </AnimatePresence>
      </button>
      <ol className="sequence-steps">
        {SCENES.map((s, n) => (
          <li aria-current={n === i ? "step" : undefined} key={s.key}>
            <button onClick={() => setI(n)} type="button">
              <span>{n + 2}</span>
              {pick(s.label)}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Step 5: a small counter of hand-applied layers, driving the preview's thickness. */
export function useLayering(active: boolean, layers = 6) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!active) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restart the layering animation when the step opens
    setN(0);
    const timer = window.setInterval(() => setN((v) => (v >= layers ? v : v + 1)), 650);
    return () => window.clearInterval(timer);
  }, [active, layers]);
  return { layer: n, thickness: 0.82 + (0.18 * n) / layers, done: n >= layers };
}
