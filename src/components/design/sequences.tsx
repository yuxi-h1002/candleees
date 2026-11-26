"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useLang } from "@/components/lang-provider";
import type { CandleShape, L } from "@/lib/types";

const ease = [0.22, 1, 0.36, 1] as const;

type Shape = CandleShape;

/** Cavity / candle outline in the 200×220 scene, centred on x=100, from y=72 to y=168. */
function cavity(shape: Shape, top = 72, bottom = 168) {
  const h = bottom - top;
  const [wt, ww, wb] = shape === "ikari" ? [15, 8, 9] : [11, 10.5, 10];
  const ym = top + h * 0.62;
  return `M${100 - wt} ${top}H${100 + wt}C${100 + wt - 0.3} ${top + h * 0.1} ${100 + ww + 1} ${top + h * 0.42} ${100 + ww} ${ym}C${100 + ww} ${top + h * 0.82} ${100 + wb} ${bottom - h * 0.06} ${100 + wb} ${bottom}H${100 - wb}C${100 - wb} ${bottom - h * 0.06} ${100 - ww} ${top + h * 0.82} ${100 - ww} ${ym}C${100 - ww - 1} ${top + h * 0.42} ${100 - wt + 0.3} ${top + h * 0.1} ${100 - wt} ${top}Z`;
}

/** Shared paints: hinoki wood, the carved recess, copper, molten and set wax, water. */
function Paints() {
  return (
    <defs>
      <linearGradient id="sq-wood" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#b98c58" />
        <stop offset="0.35" stopColor="#e1c393" />
        <stop offset="0.7" stopColor="#d2ad78" />
        <stop offset="1" stopColor="#a87c4a" />
      </linearGradient>
      <linearGradient id="sq-recess" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#5e4126" />
        <stop offset="0.5" stopColor="#8a6440" />
        <stop offset="1" stopColor="#4f361f" />
      </linearGradient>
      <linearGradient id="sq-band" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#4a3f38" />
        <stop offset="1" stopColor="#15110f" />
      </linearGradient>
      <linearGradient id="sq-copper" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor="#e3a06b" />
        <stop offset="0.5" stopColor="#b8703f" />
        <stop offset="1" stopColor="#7d4524" />
      </linearGradient>
      <linearGradient id="sq-molten" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#c98f2e" />
        <stop offset="0.4" stopColor="#f2cf74" />
        <stop offset="1" stopColor="#c48a2a" />
      </linearGradient>
      <linearGradient id="sq-wax" x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#c2ad86" />
        <stop offset="0.12" stopColor="#dccba8" />
        <stop offset="0.34" stopColor="#fffaf0" />
        <stop offset="0.66" stopColor="#f3e8cf" />
        <stop offset="0.9" stopColor="#dccba8" />
        <stop offset="1" stopColor="#c2ad86" />
      </linearGradient>
      <linearGradient id="sq-water" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#bcd0d6" stopOpacity="0.85" />
        <stop offset="1" stopColor="#7f9ea8" stopOpacity="0.9" />
      </linearGradient>
      <radialGradient cx="0.5" cy="0.5" id="sq-floor" r="0.5">
        <stop offset="0" stopColor="#2a2018" stopOpacity="0.22" />
        <stop offset="1" stopColor="#2a2018" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}

/** One half of the hinoki mold, with its carved half-cavity, grain and a dark binding band. */
function MoldHalf({ side, shape }: { side: "l" | "r"; shape: Shape }) {
  const x = side === "l" ? 62 : 100;
  return (
    <g>
      <rect fill="url(#sq-wood)" height="116" rx="2" width="38" x={x} y="62" />
      {[0.2, 0.45, 0.7].map((f, n) => (
        <path d={`M${x + 38 * f} 64c${n % 2 ? 2 : -2} 30 ${n % 2 ? -2 : 2} 70 0 112`} fill="none" key={f} stroke="#8a6238" strokeOpacity="0.28" strokeWidth="0.7" />
      ))}
      <clipPath id={`sq-half-${side}`}>
        <rect height="120" width="38" x={x} y="60" />
      </clipPath>
      <path clipPath={`url(#sq-half-${side})`} d={cavity(shape)} fill="url(#sq-recess)" />
      <rect fill="url(#sq-band)" height="5" width="38" x={x} y="74" />
      <rect fill="url(#sq-band)" height="5" width="38" x={x} y="160" />
      <rect fill="none" height="116" rx="2" stroke="#5a3e22" strokeOpacity="0.5" strokeWidth="0.8" width="38" x={x} y="62" />
    </g>
  );
}

function Mold({ open = false, shape }: { open?: boolean; shape: Shape }) {
  return (
    <g>
      <ellipse cx="100" cy="182" fill="url(#sq-floor)" rx={open ? 70 : 56} ry="6" />
      <motion.g animate={{ x: open ? -20 : 0 }} transition={{ duration: 0.8, ease }}>
        <MoldHalf shape={shape} side="l" />
      </motion.g>
      <motion.g animate={{ x: open ? 20 : 0 }} transition={{ duration: 0.8, ease }}>
        <MoldHalf shape={shape} side="r" />
      </motion.g>
    </g>
  );
}

function WarmScene({ shape }: { shape: Shape }) {
  return (
    <g>
      <Paints />
      <ellipse cx="100" cy="204" fill="url(#sq-floor)" rx="82" ry="7" />
      {/* wooden tub (oke) of hot water, back rim */}
      <ellipse cx="100" cy="122" fill="#8f6a42" rx="72" ry="9" />
      <motion.g animate={{ y: [-40, 18] }} initial={{ y: -40 }} transition={{ duration: 1.6, ease }}>
        <g transform="translate(22 6) scale(0.78)">
          <Mold shape={shape} />
        </g>
      </motion.g>
      {/* water surface, then the tub's front wall */}
      <clipPath id="sq-tub">
        <ellipse cx="100" cy="122" rx="70" ry="8.4" />
      </clipPath>
      <motion.path
        clipPath="url(#sq-tub)"
        animate={{ d: ["M30 120q18-3 35 0t35 0 35 0 35 0V204H30Z", "M30 120q18 3 35 0t35 0 35 0 35 0V204H30Z", "M30 120q18-3 35 0t35 0 35 0 35 0V204H30Z"] }}
        fill="url(#sq-water)"
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      />
      <path d="M28 122a72 9 0 0 0 144 0l-10 78a62 7 0 0 1-124 0Z" fill="url(#sq-wood)" />
      {[0.25, 0.5, 0.75].map((f) => (
        <path d={`M${28 + 144 * f - 4} 130v70`} fill="none" key={f} stroke="#8a6238" strokeOpacity="0.3" strokeWidth="0.8" />
      ))}
      <path d="M31 142a69 8 0 0 0 138 0" fill="none" stroke="url(#sq-copper)" strokeWidth="4" />
      <path d="M36 184a64 7 0 0 0 128 0" fill="none" stroke="url(#sq-copper)" strokeWidth="4" />
      {/* steam */}
      {[76, 100, 124].map((x, i) => (
        <motion.path
          animate={{ opacity: [0, 0.5, 0], y: [0, -30] }}
          d={`M${x} 112c-5-6 5-10 0-16s5-10 0-16`}
          fill="none"
          key={x}
          stroke="#9a948a"
          strokeLinecap="round"
          strokeWidth="2.4"
          transition={{ duration: 2.4, delay: i * 0.6, repeat: Infinity }}
        />
      ))}
    </g>
  );
}

function PourScene({ shape }: { shape: Shape }) {
  return (
    <g>
      <Paints />
      <Mold shape={shape} />
      {/* molten wax rising in the cavity (cut-away) */}
      <clipPath id="sq-cav">
        <path d={cavity(shape)} />
      </clipPath>
      <g clipPath="url(#sq-cav)">
        <motion.rect animate={{ scaleY: 1 }} fill="url(#sq-molten)" height="96" initial={{ scaleY: 0 }} style={{ originY: 1 }} transition={{ delay: 1.4, duration: 1.8, ease: "easeInOut" }} width="40" x="80" y="72" />
        <motion.rect animate={{ y: -95 }} fill="#fbe7a8" height="3" initial={{ y: 0 }} opacity={0.8} transition={{ delay: 1.4, duration: 1.8, ease: "easeInOut" }} width="40" x="80" y="166" />
      </g>
      {/* ladle of copper, tipping */}
      <motion.g animate={{ rotate: [0, -28] }} initial={{ rotate: 0 }} style={{ originX: 0.51, originY: 0.74 }} transition={{ duration: 1.2, ease }}>
        <path d="M150 30l38-16" stroke="#6b4a2c" strokeLinecap="round" strokeWidth="3" />
        <path d="M110 30q0 19 20 19t20-19Z" fill="url(#sq-copper)" />
        <ellipse cx="130" cy="30" fill="#f2cf74" rx="20" ry="3" />
        <ellipse cx="130" cy="30" fill="none" rx="20" ry="3" stroke="#7d4524" strokeWidth="0.8" />
      </motion.g>
      {/* the stream */}
      <motion.path animate={{ pathLength: 1, opacity: 1 }} d="M110 50q-5 10-10 24" fill="none" initial={{ pathLength: 0, opacity: 0 }} stroke="#e8b752" strokeLinecap="round" strokeWidth="2.6" transition={{ delay: 1, duration: 0.6 }} />
    </g>
  );
}

function LiftScene({ shape }: { shape: Shape }) {
  return (
    <g>
      <Paints />
      <Mold open shape={shape} />
      <motion.g animate={{ y: -34 }} initial={{ y: 0 }} transition={{ delay: 0.8, duration: 1.2, ease }}>
        {/* bamboo skewer still through the hollow wick */}
        <path d="M100 66V34" stroke="#c9a96e" strokeLinecap="round" strokeWidth="2.2" />
        <path d={cavity(shape)} fill="url(#sq-wax)" />
        <path d={cavity(shape)} fill="none" stroke="var(--ink)" strokeOpacity="0.4" strokeWidth="0.7" />
        <ellipse cx="100" cy="72" fill="#f8f0dc" rx={shape === "ikari" ? 15 : 11} ry="2.6" stroke="var(--ink)" strokeOpacity="0.4" strokeWidth="0.7" />
        <path d="M97.5 72.5C97.6 68 98 65 99.2 62.5h1.6C102 65 102.4 68 102.5 72.5Z" fill="#1d1714" />
      </motion.g>
    </g>
  );
}

const SCENES: { key: string; label: L; Scene: (p: { shape: Shape }) => React.ReactElement }[] = [
  { key: "warm", label: { ja: "木型を湯で温める", en: "Warm the wooden mold in hot water" }, Scene: WarmScene },
  { key: "pour", label: { ja: "溶かした蝋を流し込む", en: "Pour in the melted wax" }, Scene: PourScene },
  { key: "lift", label: { ja: "固まったら型から抜く", en: "Lift the candle out once it sets" }, Scene: LiftScene },
];

/** Step 4: an educational three-part molding sequence. Plays on its own; tap to skip ahead. */
export function MoldingSequence({ shape = "ikari" }: { shape?: CandleShape }) {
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
            <scene.Scene shape={shape} />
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
