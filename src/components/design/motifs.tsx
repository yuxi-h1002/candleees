import type { Motif } from "@/lib/types";

/**
 * Preset motifs drawn as simple ink-line SVG groups in a 100×100 box (stroke = currentColor).
 * Used on the candle preview and as the choice thumbnails.
 */
export function MotifArt({ motif }: { motif: Motif }) {
  switch (motif) {
    case "plum":
      return (
        <g>
          {[[50, 34], [30, 66], [70, 70]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${i === 0 ? 1 : 0.72})`}>
              {[0, 72, 144, 216, 288].map((r) => (
                <circle cx={0} cy={-9} key={r} r={7} transform={`rotate(${r})`} />
              ))}
              <circle cx={0} cy={0} r={2.2} />
            </g>
          ))}
          <path d="M8 92c14-10 22-18 22-26M30 66c8-10 16-20 20-32M70 70c-6 8-14 14-22 18" />
        </g>
      );
    case "camellia":
      return (
        <g>
          <path d="M50 30c10-8 24-4 26 8 10 4 10 18 2 24-2 12-16 16-26 10-10 6-24 2-26-10-8-6-8-20 2-24 2-12 16-16 22-8Z" />
          <path d="M50 42c6-4 14-1 14 6s-6 10-14 10-14-3-14-10 8-10 14-6Z" />
          <path d="M44 50h12M47 46v8M53 46v8" />
          <path d="M30 76c-8 6-12 14-12 20M30 76c10-2 18 2 22 10-10 2-18-2-22-10Z" />
        </g>
      );
    case "crane":
      return (
        <g>
          <path d="M18 62c16-4 28-16 38-30 6 10 14 16 26 18-10 4-20 4-28 0" />
          <path d="M56 32c2-8 6-14 12-16" />
          <circle cx={70} cy={15} r={2.5} />
          <path d="M72 15l8-2" />
          <path d="M40 54c-2 12 0 22 6 30M48 52c2 12 6 22 12 28" />
          <path d="M18 62c-4 2-8 2-12 0 4-4 8-6 12-6" />
        </g>
      );
    case "maple":
      return (
        <g>
          {[[50, 42, 1], [28, 76, 0.6], [74, 78, 0.55]].map(([x, y, s], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
              <path d="M0 -28l6 14 12-6-4 14 16 2-14 10 6 10-16-4-6 10-6-10-16 4 6-10-14-10 16-2-4-14 12 6Z" />
              <path d="M0 -10v40" />
            </g>
          ))}
        </g>
      );
    case "snow":
      return (
        <g>
          {[[50, 30, 1], [26, 64, 0.7], [72, 72, 0.8]].map(([x, y, s], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
              <circle r={14} />
              {[0, 60, 120, 180, 240, 300].map((r) => (
                <path d="M0 -14c-4-6-4-10 0-14 4 4 4 8 0 14" key={r} transform={`rotate(${r})`} />
              ))}
            </g>
          ))}
        </g>
      );
    case "lines":
      return (
        <g>
          {[16, 40, 64, 88].map((y) => (
            <g key={y}>
              {[10, 34, 58, 82].map((x) => (
                <path d={`M${x - 12} ${y}a12 12 0 0 1 24 0M${x - 7} ${y}a7 7 0 0 1 14 0`} key={x} />
              ))}
            </g>
          ))}
        </g>
      );
  }
}

export function MotifThumb({ motif }: { motif: Motif }) {
  return (
    <svg aria-hidden="true" className="motif-thumb" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6} viewBox="0 0 100 100">
      <MotifArt motif={motif} />
    </svg>
  );
}
