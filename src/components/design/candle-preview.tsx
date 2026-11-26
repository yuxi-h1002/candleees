"use client";

import { motion } from "framer-motion";
import { useId } from "react";
import { MotifArt } from "@/components/design/motifs";
import type { CandleDesign } from "@/lib/types";

const HEIGHT: Record<CandleDesign["size"], number> = { "2": 112, "4": 152, "15": 214, custom: 182 };
const HALF_W: Record<CandleDesign["size"], number> = { "2": 19, "4": 24, "15": 34, custom: 29 };
const BASE = 288;
const CX = 100;

/**
 * Both shapes use the same command structure (M L C C L C C Z) so the outline can morph smoothly
 * between them. 棒型 is straight with a slightly narrower foot; 碇型 has a flared shoulder, slim waist
 * and a small flare at the foot.
 */
function bodyPath(shape: CandleDesign["shape"], top: number, h: number, w: number) {
  const bottom = BASE;
  // a requested shape is sketched as a straight body with a dashed outline (the studio will draw the real one)
  const bou = shape !== "ikari";
  const wt = bou ? w : w * 1.32;
  const ww = bou ? w * 0.93 : w * 0.74;
  const wb = bou ? w * 0.86 : w * 0.92;
  const y1 = top + h * 0.2;
  const y2 = top + h * 0.38;
  const ym = top + h * 0.6;
  const y3 = bottom - h * 0.14;
  const c1 = bou ? CX + wt - (wt - ww) * 0.2 : CX + wt;
  const c1l = bou ? CX - wt + (wt - ww) * 0.2 : CX - wt;
  return [
    `M${CX - wt} ${top}`,
    `L${CX + wt} ${top}`,
    `C${c1} ${y1} ${CX + ww} ${y2} ${CX + ww} ${ym}`,
    `C${CX + ww} ${y3} ${CX + wb} ${bottom - 6} ${CX + wb} ${bottom}`,
    `L${CX - wb} ${bottom}`,
    `C${CX - wb} ${bottom - 6} ${CX - ww} ${y3} ${CX - ww} ${ym}`,
    `C${CX - ww} ${y2} ${c1l} ${y1} ${CX - wt} ${top}`,
    "Z",
  ].join(" ");
}

type Props = {
  design: Partial<CandleDesign> & Pick<CandleDesign, "shape" | "size">;
  /** 0.82–1: body thickness, grows during hand layering. */
  thickness?: number;
  /** Draw the finish colour (white / vermilion hatching). Off before the hand-layering step. */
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

/** Live candle preview drawn in thin ink lines on a stone ground. */
export function CandlePreview({ design, thickness = 1, showFinish = true, showDesign = true, rough = false, flame = false, label, className = "", compact = false }: Props) {
  const id = useId().replace(/:/g, "");
  const h = HEIGHT[design.size];
  const w = HALF_W[design.size] * thickness;
  const top = BASE - h;
  const d = bodyPath(design.shape, top, h, w);
  const topHalf = design.shape === "ikari" ? w * 1.32 : w;
  const vermilion = showFinish && design.finish === "vermilion";
  const box = { x: CX - topHalf, y: top + h * 0.14, w: topHalf * 2, h: h * 0.72 };
  const requested = design.shape === "custom" || design.size === "custom";

  return (
    <figure className={`candle-preview ${className}`}>
      <svg aria-label={label} role="img" viewBox={compact ? "40 0 120 312" : "0 0 200 320"}>
        <defs>
          <clipPath id={`body-${id}`}>
            <path d={d} />
          </clipPath>
          <pattern height="4" id={`hatch-${id}`} patternTransform="rotate(35)" patternUnits="userSpaceOnUse" width="4">
            <line stroke="currentColor" strokeWidth="0.7" x1="0" x2="0" y1="0" y2="4" />
          </pattern>
        </defs>

        {/* holder */}
        <path className="cp-thin" d={`M${CX - 46} ${BASE} h92 l-8 12 h-76 Z`} />
        <path className="cp-thin" d={`M${CX - 30} ${BASE + 12} v6 M${CX + 30} ${BASE + 12} v6`} />

        {/* body */}
        <motion.path animate={{ d }} className="cp-body" d={d} initial={false} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} />
        {vermilion ? <path clipPath={`url(#body-${id})`} d={d} fill={`url(#hatch-${id})`} opacity={0.55} /> : null}

        {showDesign && design.mode === "motif" && design.motif ? (
          <g clipPath={`url(#body-${id})`}>
            <svg fill="none" height={box.h} preserveAspectRatio="xMidYMid meet" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} viewBox="0 0 100 100" width={box.w} x={box.x} y={box.y}>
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
          <g className="cp-thin" clipPath={`url(#body-${id})`} strokeDasharray="2 3">
            {[0.25, 0.4, 0.55, 0.7].map((f) => (
              <path d={`M${CX - topHalf * 0.6} ${top + h * f} h${topHalf * 1.2}`} key={f} />
            ))}
          </g>
        ) : null}

        {/* outline on top of fills */}
        <motion.path animate={{ d }} className="cp-line" d={d} fill="none" initial={false} strokeDasharray={requested ? "5 4" : undefined} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} />
        {requested ? <text className="cp-ask" textAnchor="middle" x={CX} y={top + h * 0.5}>?</text> : null}
        <ellipse className="cp-line" cx={CX} cy={top} fill="none" rx={topHalf} ry={Math.max(2.5, topHalf * 0.16)} />

        {/* untrimmed ends: ragged wax at the top and foot, cut off in step 7 */}
        <motion.g animate={{ opacity: rough ? 1 : 0 }} className="cp-thin" initial={false} transition={{ duration: 0.5 }}>
          <path d={`M${CX - topHalf} ${top} q4 -7 9 -2 q5 -6 10 -1 q4 -5 9 0 q5 -6 9 -1`} />
          <path d={`M${CX - w * 0.9} ${BASE} q3 6 8 2 q5 6 9 1 q4 6 9 1 q4 5 8 0`} />
        </motion.g>

        {/* wick: the thick washi-and-rush-pith core */}
        <rect className="cp-wick" height={13} rx={1.5} width={6} x={CX - 3} y={top - 13} />

        {flame ? (
          <g className="cp-flame-wrap" style={{ transformOrigin: `${CX}px ${top - 12}px` }}>
            <path className="cp-flame" d={`M${CX} ${top - 70} C${CX + 14} ${top - 46} ${CX + 12} ${top - 18} ${CX} ${top - 12} C${CX - 12} ${top - 18} ${CX - 14} ${top - 46} ${CX} ${top - 70} Z`} />
            <path className="cp-flame-core" d={`M${CX} ${top - 40} C${CX + 5} ${top - 30} ${CX + 5} ${top - 18} ${CX} ${top - 15} C${CX - 5} ${top - 18} ${CX - 5} ${top - 30} ${CX} ${top - 40} Z`} />
          </g>
        ) : null}
      </svg>
    </figure>
  );
}
