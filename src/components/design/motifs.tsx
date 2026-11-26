import type { Motif } from "@/lib/types";

/**
 * Preset motifs, painted the way e-rōsoku (painted candles) are: soft pigment with fine hairline
 * edges, in a 100×100 box. Each element sets its own fill and stroke, so the art looks the same
 * on the choice cards and on the candle preview. Hairlines use currentColor, so they turn light
 * on a selected (dark) card.
 */

const HAIR = { stroke: "currentColor", strokeOpacity: 0.55, strokeWidth: 0.45 } as const;

// ---------- plum (ume) ----------

function Blossom({ x, y, s = 1, r = 0 }: { x: number; y: number; s?: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse cx={0} cy={-5.6} fill="#f6d3da" key={a} rx={4.6} ry={5.4} transform={`rotate(${a})`} {...HAIR} />
      ))}
      <circle fill="#e7a2b1" r={2.6} />
      {Array.from({ length: 12 }, (_, i) => i * 30).map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M0 -1.6V-4.6" stroke="#b5475e" strokeWidth={0.35} />
          <circle cy={-4.9} fill="#e6b53c" r={0.55} />
        </g>
      ))}
      <circle fill="#b5475e" r={0.9} />
    </g>
  );
}

function Bud({ x, y, r = 0 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <path d="M0 0c-2.4-1.2-2.6-4.4 0-5.6 2.6 1.2 2.4 4.4 0 5.6Z" fill="#c9536b" />
      <path d="M-1.2 0.2c0.4 1 2 1 2.4 0" fill="none" stroke="#5a3b2b" strokeWidth={0.6} />
    </g>
  );
}

function Plum() {
  return (
    <g>
      {/* gnarled branch, tapering toward its tips */}
      <path d="M6 96C14 88 20 82 24 74c4-8 6-14 14-20 6-5 12-8 18-14 5-5 8-11 12-16l1 0.6c-3 6-6 12-11 17-6 6-12 10-17 14-7 6-9 12-13 20-4 8-10 15-17 21Z" fill="#4a3426" />
      <path d="M38 54c6 2 14 2 22 6 6 3 10 7 14 12l-0.8 0.6c-4-4-8-8-14-10-7-3-14-4-21-6Z" fill="#4a3426" />
      <path d="M24 74c-4-2-8-6-10-12l0.8-0.3c2 5 6 9 10 11Z" fill="#4a3426" />
      <path d="M52 44c2-6 2-12 0-18l0.8-0.2c2 6 2 12 0 18Z" fill="#4a3426" />
      {/* lichen-like flecks on the bark */}
      <path d="M16 86l2-1M28 66l2-1.4M46 48l2-1" stroke="#8a7562" strokeLinecap="round" strokeWidth={0.6} />
      <Blossom r={8} s={1.25} x={60} y={38} />
      <Blossom r={-20} s={1} x={34} y={56} />
      <Blossom r={30} s={0.85} x={74} y={70} />
      <Blossom r={12} s={0.7} x={18} y={64} />
      <Bud r={20} x={68} y={22} />
      <Bud r={-30} x={52} y={24} />
      <Bud r={60} x={64} y={60} />
      <Bud r={-10} x={22} y={80} />
    </g>
  );
}

// ---------- camellia (tsubaki) ----------

function Petal({ a, len, wid, fill }: { a: number; len: number; wid: number; fill: string }) {
  return (
    <path
      d={`M0 0C${-wid} -2 ${-wid * 1.1} ${-len * 0.8} ${-wid * 0.4} ${-len}C${-wid * 0.1} ${-len * 1.05} ${wid * 0.1} ${-len * 1.05} ${wid * 0.4} ${-len}C${wid * 1.1} ${-len * 0.8} ${wid} -2 0 0Z`}
      fill={fill}
      transform={`rotate(${a})`}
      {...HAIR}
    />
  );
}

function Camellia() {
  return (
    <g>
      {/* glossy leaves with a pale midrib */}
      {[
        { t: "translate(46 60) rotate(130)", f: "#2f5a3c" },
        { t: "translate(52 62) rotate(55)", f: "#3a6b47" },
        { t: "translate(44 64) rotate(165) scale(0.8)", f: "#2a5035" },
      ].map((l) => (
        <g key={l.t} transform={l.t}>
          <path d="M0 0C8 -8 26 -8 36 0C26 8 8 8 0 0Z" fill={l.f} {...HAIR} />
          <path d="M1 0H34" stroke="#8fb596" strokeWidth={0.5} />
          {[8, 15, 22, 28].map((x) => (
            <path d={`M${x} 0l4 -3M${x} 0l4 3`} key={x} stroke="#8fb596" strokeOpacity={0.6} strokeWidth={0.35} />
          ))}
        </g>
      ))}
      <path d="M44 64c-4 8-6 18-6 30" fill="none" stroke="#4a3426" strokeLinecap="round" strokeWidth={1.4} />
      {/* bloom: outer petals, then a cupped inner ring */}
      <g transform="translate(50 42)">
        {[0, 72, 144, 216, 288].map((a, i) => (
          <Petal a={a + 18} fill={i % 2 ? "#a91f2d" : "#bc2b37"} key={a} len={24} wid={14} />
        ))}
        {[36, 156, 276].map((a) => (
          <Petal a={a} fill="#cf3b44" key={a} len={17} wid={10} />
        ))}
        {/* soft highlight on the near petals */}
        <path d="M-12 8c4 4 10 5 16 3" fill="none" stroke="#f08a8f" strokeLinecap="round" strokeOpacity={0.55} strokeWidth={1.2} />
        {/* fused golden stamens */}
        <ellipse cy={-2} fill="#f3e3b0" rx={7} ry={5.4} />
        {Array.from({ length: 16 }, (_, i) => i * 22.5).map((a) => (
          <g key={a} transform={`translate(0 -2) rotate(${a})`}>
            <path d="M0 0V-5" stroke="#e9d9a6" strokeWidth={0.35} />
            <circle cy={-5.2} fill="#e0a92a" r={0.8} />
          </g>
        ))}
        <circle cy={-2} fill="#e0a92a" r={1.2} />
      </g>
    </g>
  );
}

// ---------- crane (tsuru) ----------

function Crane() {
  const ink = "#1f1d1b";
  return (
    <g>
      {/* far wing, raised behind the body */}
      <path d="M52 50C52 40 56 28 64 16c4-6 9-10 14-12-2 6-5 11-9 16 3-1 6-2 9-2-4 6-10 12-16 18-3 6-6 11-10 14Z" fill="#eeede8" {...HAIR} />
      <path d="M64 16c4-6 9-10 14-12-2 6-5 11-9 16 3-1 6-2 9-2-3 4-6 7-10 10-2-4-4-8-4-12Z" fill={ink} />
      {/* body */}
      <path d="M34 60C40 52 52 48 64 50c6 1 10 4 12 6-8 6-22 9-34 8-3 0-6-2-8-4Z" fill="#fbfaf6" {...HAIR} />
      {/* black tail plumes (the tertial feathers) */}
      <path d="M36 58c-6 0-12 2-18 6 4 0 8-1 11-2-3 3-6 6-8 10 5-2 10-6 14-10 1-1 2-3 1-4Z" fill={ink} />
      {/* near wing, raised */}
      <path d="M44 56C34 46 22 38 6 34c5-3 11-4 17-3-5-4-9-8-12-13 12 2 24 10 33 20-1-7 0-14 3-20 5 8 7 18 7 30-2 4-6 7-10 8Z" fill="#fdfcf9" {...HAIR} />
      <path d="M6 34c5-3 11-4 17-3-5-4-9-8-12-13 4 1 8 2 12 4 2 3 5 6 8 8-8-1-17 0-25 4Z" fill={ink} />
      {/* feather lines */}
      <path d="M22 36c6 2 12 6 18 12M28 30c4 4 9 9 13 15M46 32c0 6 0 12 2 18" fill="none" stroke="currentColor" strokeOpacity={0.3} strokeWidth={0.4} />
      {/* black neck, white cheek, red crown */}
      <path d="M70 52c4-6 8-14 10-22l2.6 0.6c-2 8-5 16-10 23Z" fill={ink} />
      <ellipse cx={82} cy={28.6} fill="#fbfaf6" rx={3.2} ry={2.4} transform="rotate(-20 82 28.6)" {...HAIR} />
      <circle cx={81.6} cy={26.8} fill="#c8102e" r={1.3} />
      <circle cx={83.6} cy={28.2} fill={ink} r={0.45} />
      <path d="M85 29.4l7 2.4-7-0.8Z" fill="#9b8a5f" />
      {/* legs trailing behind */}
      <path d="M46 62l-14 16M49 63l-13 17" fill="none" stroke="#4b4540" strokeLinecap="round" strokeWidth={0.7} />
      <path d="M32 78l-3 1M36 80l-3 1.2" fill="none" stroke="#4b4540" strokeLinecap="round" strokeWidth={0.5} />
    </g>
  );
}

// ---------- maple (momiji) ----------

/** A seven-lobed Japanese maple leaf around (0,0), pointing up, radius R. */
function leafPath(R: number) {
  const lobes = [-104, -68, -34, 0, 34, 68, 104];
  const lens = [0.52, 0.78, 0.95, 1, 0.95, 0.78, 0.52];
  const pt = (a: number, r: number) => {
    const rad = ((a - 90) * Math.PI) / 180;
    return [r * Math.cos(rad), r * Math.sin(rad)] as const;
  };
  const f = (n: number) => n.toFixed(2);
  let d = `M0 ${f(R * 0.12)}`;
  lobes.forEach((a, i) => {
    const prev = i === 0 ? a - 30 : (a + lobes[i - 1]) / 2;
    const next = i === lobes.length - 1 ? a + 30 : (a + lobes[i + 1]) / 2;
    const L = R * lens[i];
    const [nx, ny] = pt(prev, R * 0.3);
    const [tx, ty] = pt(a, L);
    const [c1x, c1y] = pt(a - 9, L * 0.62);
    const [c2x, c2y] = pt(a + 9, L * 0.62);
    const [mx, my] = pt(next, R * 0.3);
    // fine serration: two small teeth on each side of the lobe
    const [s1x, s1y] = pt(a - 7, L * 0.78);
    const [s2x, s2y] = pt(a + 7, L * 0.78);
    if (i === 0) d += ` L${f(nx)} ${f(ny)}`;
    d += ` Q${f(c1x)} ${f(c1y)} ${f(s1x)} ${f(s1y)} L${f(tx)} ${f(ty)} L${f(s2x)} ${f(s2y)} Q${f(c2x)} ${f(c2y)} ${f(mx)} ${f(my)}`;
  });
  return `${d} Z`;
}

function Leaf({ x, y, s, r, fill, vein }: { x: number; y: number; s: number; r: number; fill: string; vein: string }) {
  const R = 20;
  const lobes = [-104, -68, -34, 0, 34, 68, 104];
  const lens = [0.52, 0.78, 0.95, 1, 0.95, 0.78, 0.52];
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d={`M0 ${R * 0.1}l-0.6 ${R * 0.5}`} stroke="#7a3a1f" strokeLinecap="round" strokeWidth={0.8} />
      <path d={leafPath(R)} fill={fill} {...HAIR} />
      {lobes.map((a, i) => {
        const rad = ((a - 90) * Math.PI) / 180;
        const L = R * lens[i] * 0.88;
        return <path d={`M0 0L${(L * Math.cos(rad)).toFixed(2)} ${(L * Math.sin(rad)).toFixed(2)}`} key={a} stroke={vein} strokeWidth={0.4} />;
      })}
    </g>
  );
}

function Maple() {
  return (
    <g>
      <Leaf fill="#c8392b" r={-8} s={1.35} vein="#f2a58e" x={50} y={38} />
      <Leaf fill="#de6b2a" r={24} s={0.95} vein="#f8c39a" x={26} y={72} />
      <Leaf fill="#e3a23a" r={-30} s={0.85} vein="#f8dc9e" x={76} y={76} />
      <Leaf fill="#a92d26" r={50} s={0.55} vein="#e89b86" x={80} y={22} />
    </g>
  );
}

// ---------- snow (yuki) ----------

function Crystal({ x, y, s, r = 0 }: { x: number; y: number; s: number; r?: number }) {
  return (
    <g stroke="#6f98b6" strokeLinecap="round" transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M0 0V-16" strokeWidth={0.8} />
          <path d="M0 -5l-3 -3M0 -5l3 -3M0 -9.5l-4 -4M0 -9.5l4 -4M0 -13.5l-2.2 -2.2M0 -13.5l2.2 -2.2" strokeWidth={0.5} />
          <circle cy={-16.4} fill="#6f98b6" r={0.7} stroke="none" />
        </g>
      ))}
      <path d="M0 -3.4L2.9 -1.7V1.7L0 3.4L-2.9 1.7V-1.7Z" fill="#dbe8f1" strokeWidth={0.5} />
    </g>
  );
}

function Snow() {
  const flakes: [number, number, number][] = [[14, 12, 1], [86, 40, 0.8], [40, 92, 0.9], [90, 90, 1.1], [10, 52, 0.7], [64, 8, 0.8], [58, 58, 0.6], [30, 36, 0.6]];
  return (
    <g>
      <Crystal s={1.3} x={50} y={30} />
      <Crystal r={15} s={0.9} x={24} y={70} />
      <Crystal r={8} s={1} x={74} y={70} />
      {flakes.map(([x, y, r]) => (
        <circle cx={x} cy={y} fill="#a9c4d8" key={`${x}-${y}`} r={r} />
      ))}
    </g>
  );
}

// ---------- waves (seigaiha) ----------

const SEIGAIHA_RINGS = [12, 10.4, 8.6, 6.8, 5, 3.2, 1.4];

/** Seigaiha: rows of overlapping wave scales, each row tucked under the one below it. */
function Waves() {
  const rows: { y: number; xs: number[] }[] = [];
  for (let i = 0; i < 19; i++) {
    const off = i % 2 ? 12 : 0;
    rows.push({ y: -2 + i * 6, xs: [-24, 0, 24, 48, 72, 96, 120].map((x) => x + off) });
  }
  return (
    <g>
      {rows.map((row) =>
        row.xs.map((x) => (
          <g key={`${row.y}-${x}`}>
            {SEIGAIHA_RINGS.map((r, k) => (
              <circle cx={x} cy={row.y} fill={k % 2 ? "#f7f5ef" : "#3b5f8c"} key={r} r={r} />
            ))}
          </g>
        )),
      )}
    </g>
  );
}

export function MotifArt({ motif }: { motif: Motif }) {
  switch (motif) {
    case "plum":
      return <Plum />;
    case "camellia":
      return <Camellia />;
    case "crane":
      return <Crane />;
    case "maple":
      return <Maple />;
    case "snow":
      return <Snow />;
    case "lines":
      return <Waves />;
  }
}

export function MotifThumb({ motif }: { motif: Motif }) {
  return (
    <svg aria-hidden="true" className="motif-thumb" fill="none" viewBox="0 0 100 100">
      <MotifArt motif={motif} />
    </svg>
  );
}
