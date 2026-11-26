"use client";

import { motion } from "framer-motion";
import { useId } from "react";
import { MotifArt } from "@/components/design/motifs";
import type { CandleDesign } from "@/lib/types";

const HEIGHT: Record<CandleDesign["size"], number> = { "2": 112, "4": 152, "15": 214, custom: 182 };
const HALF_W: Record<CandleDesign["size"], number> = { "2": 19, "4": 24, "15": 34, custom: 29 };
const BASE = 286;
const CX = 100;
const EASE = { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const };

/** Wax tones: highlight, body, shade, deep edge, top face. Vermilion is the shu coat. */
type Tone = { hi: string; base: string; shade: string; deep: string; top: string; pool: string };
const TONES: Record<CandleDesign["wax"] | "vermilion" | "raw", Tone> = {
  haze: { hi: "#fffaf0", base: "#f3e8cf", shade: "#dccba8", deep: "#c2ad86", top: "#f8f0dc", pool: "#e6d6b2" },
  rice: { hi: "#fffdf8", base: "#f4efe3", shade: "#ddd5c3", deep: "#c6bca8", top: "#faf6ec", pool: "#e7dfcd" },
  palm: { hi: "#fefdfb", base: "#efede7", shade: "#d8d4ca", deep: "#bfbab0", top: "#f7f6f2", pool: "#e2dfd6" },
  vermilion: { hi: "#ec7a5c", base: "#cf4630", shade: "#ac3321", deep: "#842113", top: "#d9573f", pool: "#b53a27" },
  raw: { hi: "#fbf7ee", base: "#eee6d4", shade: "#d6cab1", deep: "#bfb091", top: "#f4eddd", pool: "#ddd0b5" },
};

type Geo = { wt: number; ww: number; wb: number };

/** Half-widths at the shoulder, waist and foot. */
function geometry(shape: CandleDesign["shape"], w: number): Geo {
  if (shape === "ikari") return { wt: w * 1.36, ww: w * 0.72, wb: w * 0.8 };
  // 棒型: almost straight, a touch narrower at the foot (also the sketch for a requested shape)
  return { wt: w, ww: w * 0.95, wb: w * 0.9 };
}

/**
 * Both shapes use the same command structure (M L C C L C C Z) so the outline morphs smoothly.
 * 碇型 sweeps in from a wide shoulder to a slim waist, then eases out a little at the foot.
 */
function bodyPath(g: Geo, top: number, h: number) {
  const bottom = BASE;
  const { wt, ww, wb } = g;
  const ym = top + h * 0.62;
  const k1 = top + h * 0.1;
  const k2 = top + h * 0.42;
  const k3 = top + h * 0.82;
  const k4 = bottom - h * 0.06;
  const d1 = (wt - ww) * 0.04;
  const d2 = (wt - ww) * 0.14;
  return [
    `M${CX - wt} ${top}`,
    `L${CX + wt} ${top}`,
    `C${CX + wt - d1} ${k1} ${CX + ww + d2} ${k2} ${CX + ww} ${ym}`,
    `C${CX + ww} ${k3} ${CX + wb} ${k4} ${CX + wb} ${bottom}`,
    `L${CX - wb} ${bottom}`,
    `C${CX - wb} ${k4} ${CX - ww} ${k3} ${CX - ww} ${ym}`,
    `C${CX - ww - d2} ${k2} ${CX - wt + d1} ${k1} ${CX - wt} ${top}`,
    "Z",
  ].join(" ");
}

/**
 * The ragged wax lip before trimming: soft, uneven bumps along the back of the rim, closed along the
 * back of the rim so it rises from the cut edge instead of floating above it.
 */
const LIP = [1.6, 3, 1.1, 2.4, 3.4, 1.4, 2.2, 1.8];
const LIP_W = [1.1, 0.7, 1.4, 0.9, 1.2, 0.8, 1.3, 1];
function roughLip(rx: number, ry: number, top: number, edgeOnly = false) {
  const n = Math.max(4, Math.round((rx * 2) / 8));
  const weights = Array.from({ length: n }, (_, i) => LIP_W[i % LIP_W.length]);
  const total = weights.reduce((a, b) => a + b, 0);
  const back = (x: number) => top - ry * Math.sqrt(Math.max(0, 1 - ((x - CX) / rx) ** 2));
  const scale = Math.min(1, rx / 24);
  let d = `M${CX - rx} ${top}`;
  let x0 = CX - rx;
  for (let i = 0; i < n; i++) {
    const x1 = i === n - 1 ? CX + rx : x0 + (2 * rx * weights[i]) / total;
    const peak = back((x0 + x1) / 2) - LIP[i % LIP.length] * scale;
    const y1 = i === n - 1 ? top : back(x1) - 0.4 * scale;
    // lean each bump a little so the edge looks poured rather than stamped
    const lean = (i % 2 ? 0.1 : -0.1) * (x1 - x0);
    d += ` C${x0 + (x1 - x0) * 0.2 + lean} ${peak} ${x1 - (x1 - x0) * 0.3 + lean} ${peak} ${x1} ${y1}`;
    x0 = x1;
  }
  return edgeOnly ? d : `${d} A${rx} ${ry} 0 0 0 ${CX - rx} ${top} Z`;
}

type Props = {
  design: Partial<CandleDesign> & Pick<CandleDesign, "shape" | "size">;
  /** 0.82–1: body thickness, grows during hand layering. */
  thickness?: number;
  /** Draw the finish colour (white wax / vermilion coat). Off before the hand-layering step. */
  showFinish?: boolean;
  /** Show the painted design (motif, note marks or reference sketch). */
  showDesign?: boolean;
  /** Rough, untrimmed ends (before step 7). */
  rough?: boolean;
  flame?: boolean;
  label?: string;
  className?: string;
  /** Crop the empty margins (used for the small work card on the studio photo). */
  compact?: boolean;
};

/** Live candle preview: a softly shaded warosoku on a lacquered candlestand, on a stone ground. */
export function CandlePreview({ design, thickness = 1, showFinish = true, showDesign = true, rough = false, flame = false, label, className = "", compact = false }: Props) {
  const id = useId().replace(/:/g, "");
  const h = HEIGHT[design.size];
  const w = HALF_W[design.size] * thickness;
  const top = BASE - h;
  const g = geometry(design.shape, w);
  const d = bodyPath(g, top, h);
  const topHalf = g.wt;
  const rimRy = Math.max(2.6, topHalf * 0.2);
  const vermilion = showFinish && design.finish === "vermilion";
  const tone = vermilion ? TONES.vermilion : showFinish ? TONES[design.wax ?? "haze"] : TONES.raw;
  const box = { x: CX - topHalf, y: top + h * 0.14, w: topHalf * 2, h: h * 0.72 };
  const requested = design.shape === "custom" || design.size === "custom";
  const motifColor = vermilion ? "#f6e4bf" : "var(--ink)";

  const shadeId = `shade-${id}`;
  const aoId = `ao-${id}`;
  const lacquerId = `lacquer-${id}`;
  const flameId = `flame-${id}`;
  const glowId = `glow-${id}`;
  const floorId = `floor-${id}`;

  return (
    <figure className={`candle-preview ${className}`}>
      <svg aria-label={label} role="img" viewBox={compact ? "40 0 120 312" : "0 0 200 320"}>
        <defs>
          <clipPath id={`body-${id}`}>
            <motion.path animate={{ d }} d={d} initial={false} transition={EASE} />
          </clipPath>
          {/* cylindrical shading: soft shadow at both edges, a highlight just left of centre */}
          <linearGradient id={shadeId} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor={tone.deep} />
            <stop offset="0.1" stopColor={tone.shade} />
            <stop offset="0.3" stopColor={tone.hi} />
            <stop offset="0.42" stopColor={tone.hi} />
            <stop offset="0.66" stopColor={tone.base} />
            <stop offset="0.88" stopColor={tone.shade} />
            <stop offset="1" stopColor={tone.deep} />
          </linearGradient>
          {/* a little shade under the rim and towards the foot */}
          <linearGradient id={aoId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#3a2a18" stopOpacity="0.1" />
            <stop offset="0.06" stopColor="#3a2a18" stopOpacity="0" />
            <stop offset="0.8" stopColor="#3a2a18" stopOpacity="0" />
            <stop offset="1" stopColor="#3a2a18" stopOpacity="0.14" />
          </linearGradient>
          <linearGradient id={lacquerId} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#141110" />
            <stop offset="0.3" stopColor="#4a3f38" />
            <stop offset="0.45" stopColor="#2c2522" />
            <stop offset="1" stopColor="#0f0d0c" />
          </linearGradient>
          <radialGradient cx="0.5" cy="0.5" id={floorId} r="0.5">
            <stop offset="0" stopColor="#2a2018" stopOpacity="0.22" />
            <stop offset="1" stopColor="#2a2018" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={flameId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#ff9a3c" stopOpacity="0.85" />
            <stop offset="0.35" stopColor="#ffc35c" />
            <stop offset="0.7" stopColor="#ffe7a8" />
            <stop offset="0.9" stopColor="#fff3d6" />
            <stop offset="1" stopColor="#7d9be0" stopOpacity="0.8" />
          </linearGradient>
          <radialGradient cx="0.5" cy="0.5" id={glowId} r="0.5">
            <stop offset="0" stopColor="#ffcf7a" stopOpacity="0.45" />
            <stop offset="0.5" stopColor="#ffcf7a" stopOpacity="0.12" />
            <stop offset="1" stopColor="#ffcf7a" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* warm glow behind a lit candle */}
        {flame ? <circle cx={CX} cy={top - 34} fill={`url(#${glowId})`} r={78} /> : null}

        {/* floor shadow */}
        <ellipse cx={CX} cy={BASE + 25} fill={`url(#${floorId})`} rx={46} ry={5} />

        {/* shokudai (candlestand): foot, short stem, then the dish; its far rim sits behind the candle */}
        <path d={`M${CX - 22} ${BASE + 22} C${CX - 22} ${BASE + 18} ${CX - 12} ${BASE + 16} ${CX - 5} ${BASE + 14} L${CX + 5} ${BASE + 14} C${CX + 12} ${BASE + 16} ${CX + 22} ${BASE + 18} ${CX + 22} ${BASE + 22} C${CX + 22} ${BASE + 26} ${CX - 22} ${BASE + 26} ${CX - 22} ${BASE + 22} Z`} fill={`url(#${lacquerId})`} />
        <rect fill={`url(#${lacquerId})`} height={8} width={10} x={CX - 5} y={BASE + 8} />
        <ellipse cx={CX} cy={BASE} fill="#1b1715" rx={40} ry={5.5} />
        <ellipse cx={CX} cy={BASE + 0.6} fill="#2e2622" rx={36} ry={4.2} />

        {/* body */}
        <motion.path animate={{ d }} d={d} fill={`url(#${shadeId})`} initial={false} transition={EASE} />
        <motion.path animate={{ d }} d={d} fill={`url(#${aoId})`} initial={false} transition={EASE} />

        {showDesign && design.mode === "motif" && design.motif ? (
          <g clipPath={`url(#body-${id})`} style={{ color: motifColor }}>
            <svg fill="none" height={box.h} opacity={0.88} preserveAspectRatio="xMidYMid meet" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} viewBox="0 0 100 100" width={box.w} x={box.x} y={box.y}>
              <MotifArt motif={design.motif} />
            </svg>
          </g>
        ) : null}
        {showDesign && design.mode === "photo" && design.sketch ? (
          <g clipPath={`url(#body-${id})`}>
            <image height={box.h + h * 0.1} href={design.sketch} opacity={0.9} preserveAspectRatio="xMidYMid slice" style={{ mixBlendMode: "multiply" }} width={box.w} x={box.x} y={box.y - h * 0.05} />
          </g>
        ) : null}
        {showDesign && design.mode === "describe" && design.note ? (
          <g className="cp-thin" clipPath={`url(#body-${id})`} strokeDasharray="2 3" style={{ color: motifColor, stroke: motifColor }}>
            {[0.25, 0.4, 0.55, 0.7].map((f) => (
              <path d={`M${CX - topHalf * 0.6} ${top + h * f} h${topHalf * 1.2}`} key={f} />
            ))}
          </g>
        ) : null}

        {/* outline: a fine, soft edge; dashed while the maker still has to settle the shape */}
        <motion.path animate={{ d }} className="cp-edge" d={d} fill="none" initial={false} strokeDasharray={requested ? "4 3.5" : undefined} transition={EASE} />
        {requested ? <text className="cp-ask" textAnchor="middle" x={CX} y={top + h * 0.5}>?</text> : null}

        {/* near rim of the dish, in front of the candle's foot */}
        <path d={`M${CX - 40} ${BASE} A40 5.5 0 0 0 ${CX + 40} ${BASE} C${CX + 38} ${BASE + 6} ${CX + 26} ${BASE + 9} ${CX + 12} ${BASE + 9.5} L${CX - 12} ${BASE + 9.5} C${CX - 26} ${BASE + 9} ${CX - 38} ${BASE + 6} ${CX - 40} ${BASE} Z`} fill={`url(#${lacquerId})`} />
        <path className="cp-sheen" d={`M${CX - 30} ${BASE + 3.6} Q${CX - 16} ${BASE + 6} ${CX - 2} ${BASE + 6.2}`} />

        {/* top face: the cut rim and a slightly dished pool around the hollow wick core */}
        <motion.ellipse animate={{ rx: topHalf, ry: rimRy }} cx={CX} cy={top} fill={tone.top} initial={false} rx={topHalf} ry={rimRy} transition={EASE} />
        <motion.ellipse animate={{ rx: topHalf * 0.78, ry: rimRy * 0.62 }} cx={CX} cy={top + rimRy * 0.18} fill={tone.pool} initial={false} opacity={0.7} rx={topHalf * 0.78} ry={rimRy * 0.62} transition={EASE} />
        <motion.ellipse animate={{ rx: topHalf, ry: rimRy }} className="cp-edge" cx={CX} cy={top} fill="none" initial={false} rx={topHalf} ry={rimRy} strokeDasharray={requested ? "4 3.5" : undefined} transition={EASE} />
        <ellipse cx={CX} cy={top + 0.4} fill="#2b2118" opacity={0.55} rx={4.6} ry={1.5} />

        {/* untrimmed top: an uneven lip of wax standing above the rim, cut level in step 7 */}
        <motion.g animate={{ opacity: rough ? 1 : 0 }} initial={false} transition={{ duration: 0.5 }}>
          <path d={roughLip(topHalf, rimRy, top)} fill={tone.top} />
          <path className="cp-edge" d={roughLip(topHalf, rimRy, top, true)} fill="none" strokeDasharray={requested ? "4 3.5" : undefined} />
        </motion.g>

        {/* wick: the thick washi-and-rush-pith core, charred and curling at the tip */}
        <path className="cp-wick" d={`M${CX - 2.8} ${top + 0.5} C${CX - 2.6} ${top - 6} ${CX - 2.2} ${top - 11} ${CX - 0.6} ${top - 14.5} C${CX + 0.6} ${top - 16} ${CX + 2.6} ${top - 15} ${CX + 2.2} ${top - 12.5} C${CX + 2.2} ${top - 8} ${CX + 2.8} ${top - 4} ${CX + 2.8} ${top + 0.5} Z`} />

        {flame ? (
          <g className="cp-flame-wrap" style={{ transformOrigin: `${CX}px ${top - 8}px` }}>
            {/* the large, soft flame a rush-pith wick gives */}
            <path d={`M${CX} ${top - 74} C${CX + 4} ${top - 60} ${CX + 15} ${top - 42} ${CX + 13} ${top - 22} C${CX + 12} ${top - 10} ${CX + 5} ${top - 5} ${CX} ${top - 5} C${CX - 5} ${top - 5} ${CX - 12} ${top - 10} ${CX - 13} ${top - 22} C${CX - 15} ${top - 42} ${CX - 4} ${top - 60} ${CX} ${top - 74} Z`} fill={`url(#${flameId})`} />
            <path d={`M${CX} ${top - 46} C${CX + 6} ${top - 36} ${CX + 7} ${top - 22} ${CX} ${top - 15} C${CX - 7} ${top - 22} ${CX - 6} ${top - 36} ${CX} ${top - 46} Z`} fill="#fffbec" opacity={0.95} />
            <path d={`M${CX - 1.6} ${top - 6} C${CX - 1.6} ${top - 11} ${CX - 0.8} ${top - 15} ${CX} ${top - 17} C${CX + 0.8} ${top - 15} ${CX + 1.6} ${top - 11} ${CX + 1.6} ${top - 6} Z`} fill="#3a2a1c" opacity={0.75} />
          </g>
        ) : null}
      </svg>
    </figure>
  );
}
