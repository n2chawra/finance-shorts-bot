/**
 * National flags drawn in code (geography channel, owner 2026-11-19: "when talking about a country we can
 * cover the map of country with flag rather than color… test both"). Flat shapes only, in the house style;
 * each flag is a pure function of a box. Simplified (no coats of arms or fine emblems): stripes, crosses,
 * discs, stars and a canton, enough to read at phone size. A country not in the table has no flag (`null`),
 * and the map falls back to its colour.
 *
 *   <FlagArt name="Denmark" x y w h />   a flag filling a box (a planted flag, a sign, a country's fill)
 *   hasFlag("Denmark")                   whether the table has it
 *
 * `cover` fills a box (a country) with the flag at its own 3:2 shape, centred, never stretched.
 * Names are Natural Earth's (the map's own: "United States of America", "Faeroe Is.").
 */
import React, { useId } from "react";
import { useClock } from "./life";

type Box = { x: number; y: number; w: number; h: number };
type Draw = (b: Box) => React.ReactNode;

const R = "#c8102e", W = "#ffffff", B = "#0b3a8c", G = "#11804a", Y = "#ffcd00", K = "#111111", O = "#ff8f1c";

/** Stripes across (top to bottom), equal unless `parts` weights them. */
const h = (colors: string[], parts?: number[]): Draw => ({ x, y, w, h: hh }) => {
  const ps = parts ?? colors.map(() => 1);
  const total = ps.reduce((a, b) => a + b, 0);
  let at = y;
  return colors.map((c, i) => {
    const sh = (hh * ps[i]!) / total;
    const r = <rect key={i} x={x} y={at} width={w} height={sh + 0.5} fill={c} />;
    at += sh;
    return r;
  });
};
/** Stripes down (left to right). */
const v = (colors: string[], parts?: number[]): Draw => ({ x, y, w, h: hh }) => {
  const ps = parts ?? colors.map(() => 1);
  const total = ps.reduce((a, b) => a + b, 0);
  let at = x;
  return colors.map((c, i) => {
    const sw = (w * ps[i]!) / total;
    const r = <rect key={i} x={at} y={y} width={sw + 0.5} height={hh} fill={c} />;
    at += sw;
    return r;
  });
};
/** A Nordic cross: the upright set towards the hoist; `inner` draws a second, narrower cross (Norway, Iceland). */
const nordic = (bg: string, cross: string, inner?: string): Draw => ({ x, y, w, h: hh }) => {
  const t = hh * 0.22, cx = x + w * 0.36, cy = y + hh / 2;
  return (
    <g>
      <rect x={x} y={y} width={w} height={hh} fill={bg} />
      <rect x={x} y={cy - t / 2} width={w} height={t} fill={cross} />
      <rect x={cx - t / 2} y={y} width={t} height={hh} fill={cross} />
      {inner ? <rect x={x} y={cy - t / 4} width={w} height={t / 2} fill={inner} /> : null}
      {inner ? <rect x={cx - t / 4} y={y} width={t / 2} height={hh} fill={inner} /> : null}
    </g>
  );
};
/** A disc on a field (Japan, Bangladesh); `dx` moves it towards the hoist. */
const disc = (bg: string, c: string, dx = 0): Draw => ({ x, y, w, h: hh }) => (
  <g>
    <rect x={x} y={y} width={w} height={hh} fill={bg} />
    <circle cx={x + w * (0.5 - dx)} cy={y + hh / 2} r={Math.min(w, hh) * 0.3} fill={c} />
  </g>
);
/** A five-pointed star centred at (cx, cy). */
const star = (cx: number, cy: number, r: number, fill: string, key?: string | number) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.4 : r;
    return `${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
  return <polygon key={key} points={pts} fill={fill} />;
};
const both = (...ds: Draw[]): Draw => (b) => ds.map((d, i) => <g key={i}>{d(b)}</g>);

/** Malaysia's and Malaya's flag: `n` red and white stripes, a blue canton over the top `floor(n/2)+1` of them with a
 * yellow crescent and an `n`-point star. */
const jalur = (n: number): Draw => both(h(Array.from({ length: n }, (_, i) => (i % 2 ? W : "#cc0001"))), ({ x, y, w, h: hh }) => {
  const cw = w * 0.5, ch = (hh * (Math.floor(n / 2) + 1)) / n, cx = x + cw * 0.38, cy = y + ch / 2, r = ch * 0.36;
  const pts = Array.from({ length: n * 2 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / n, rr = i % 2 ? r * 0.42 : r * 0.82;
    return `${(x + cw * 0.72 + Math.cos(a) * rr).toFixed(2)},${(cy + Math.sin(a) * rr).toFixed(2)}`;
  }).join(" ");
  return (
    <g>
      <rect x={x} y={y} width={cw} height={ch} fill="#010066" />
      <circle cx={cx} cy={cy} r={r} fill="#ffcc00" />
      <circle cx={cx + r * 0.28} cy={cy} r={r * 0.82} fill="#010066" />
      <polygon points={pts} fill="#ffcc00" />
    </g>
  );
});

/** The Union Jack in a box (the UK, and Australia's canton). */
const union: Draw = ({ x, y, w, h: hh }) => {
  const t = hh * 0.2, s = hh * 0.12, id = `u${Math.round(x)}${Math.round(y)}${Math.round(w)}`;
  return (
    <g>
      <defs><clipPath id={id}><rect x={x} y={y} width={w} height={hh} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <rect x={x} y={y} width={w} height={hh} fill="#012169" />
        <path d={`M${x},${y} L${x + w},${y + hh} M${x + w},${y} L${x},${y + hh}`} stroke={W} strokeWidth={s * 1.6} />
        <path d={`M${x},${y} L${x + w},${y + hh} M${x + w},${y} L${x},${y + hh}`} stroke="#c8102e" strokeWidth={s * 0.55} />
        <rect x={x} y={y + hh / 2 - t * 0.85} width={w} height={t * 1.7} fill={W} />
        <rect x={x + w / 2 - t * 0.85} y={y} width={t * 1.7} height={hh} fill={W} />
        <rect x={x} y={y + hh / 2 - t / 2} width={w} height={t} fill="#c8102e" />
        <rect x={x + w / 2 - t / 2} y={y} width={t} height={hh} fill="#c8102e" />
      </g>
    </g>
  );
};

/** Canada's maple leaf, simplified, centred at (cx, cy), `size` tall. */
const LEAF: [number, number][] = [[0, -50], [8, -35], [17, -38], [13, -14], [27, -28], [30, -20], [45, -24], [40, -8], [47, -4], [25, 14], [28, 24], [4, 20], [3, 45],
  [-3, 45], [-4, 20], [-28, 24], [-25, 14], [-47, -4], [-40, -8], [-45, -24], [-30, -20], [-27, -28], [-13, -14], [-17, -38], [-8, -35]];
const leaf = (cx: number, cy: number, size: number, fill: string) => (
  <polygon points={LEAF.map(([a, b]) => `${(cx + (a * size) / 95).toFixed(1)},${(cy + (b * size) / 95).toFixed(1)}`).join(" ")} fill={fill} />
);

const FLAGS: Record<string, Draw> = {
  Denmark: nordic(R, W),
  Norway: nordic("#ba0c2f", W, "#00205b"),
  Sweden: nordic("#006aa7", "#fecc00"),
  Finland: nordic(W, "#002f6c"),
  Iceland: nordic("#02529c", W, "#dc1e35"),
  "Faeroe Is.": nordic(W, "#0065bd", "#ef303e"),
  Greenland: ({ x, y, w, h: hh }) => {
    const r = hh * 0.33, cx = x + w * 0.37, cy = y + hh / 2;
    return (
      <g>
        <rect x={x} y={y} width={w} height={hh / 2} fill={W} />
        <rect x={x} y={cy} width={w} height={hh / 2} fill={R} />
        <path d={`M${cx - r},${cy} A${r},${r} 0 0 1 ${cx + r},${cy} Z`} fill={R} />
        <path d={`M${cx - r},${cy} A${r},${r} 0 0 0 ${cx + r},${cy} Z`} fill={W} />
      </g>
    );
  },
  Germany: h([K, "#dd0000", "#ffce00"]),
  France: v(["#002395", W, "#ed2939"]),
  Italy: v(["#009246", W, "#ce2b37"]),
  Ireland: v(["#169b62", W, O]),
  Belgium: v([K, "#fdda24", "#ef3340"]),
  Netherlands: h(["#ae1c28", W, "#21468b"]),
  Luxembourg: h(["#ed2939", W, "#00a1de"]),
  Austria: h(["#ed2939", W, "#ed2939"]),
  Hungary: h(["#ce2939", W, "#477050"]),
  Poland: h([W, "#dc143c"]),
  Ukraine: h(["#0057b7", "#ffd700"]),
  Russia: h([W, "#0039a6", "#d52b1e"]),
  Estonia: h(["#0072ce", K, W]),
  Lithuania: h(["#fdb913", "#006a44", "#c1272d"]),
  Latvia: h(["#9e3039", W, "#9e3039"], [2, 1, 2]),
  Spain: h(["#aa151b", "#f1bf00", "#aa151b"], [1, 2, 1]),
  Portugal: both(v(["#006600", "#ff0000"], [2, 3]), ({ x, y, w, h: hh }) => (
    <g>
      <circle cx={x + w * 0.4} cy={y + hh / 2} r={hh * 0.2} fill="none" stroke="#ffe900" strokeWidth={hh * 0.04} />
      <rect x={x + w * 0.4 - hh * 0.09} y={y + hh / 2 - hh * 0.11} width={hh * 0.18} height={hh * 0.2} rx={hh * 0.05} fill={W} stroke="#ff0000" strokeWidth={hh * 0.03} />
    </g>
  )),
  Switzerland: ({ x, y, w, h: hh }) => {
    const s = Math.min(w, hh), a = s * 0.2, l = s * 0.62, cx = x + w / 2, cy = y + hh / 2;
    return (
      <g>
        <rect x={x} y={y} width={w} height={hh} fill="#da291c" />
        <rect x={cx - a / 2} y={cy - l / 2} width={a} height={l} fill={W} />
        <rect x={cx - l / 2} y={cy - a / 2} width={l} height={a} fill={W} />
      </g>
    );
  },
  // Wales and Scotland (for v-20261223-12, places flying home to their namesakes): the Welsh dragon simplified
  // (a red passant dragon on white over green), the Saltire
  Wales: ({ x, y, w, h: hh }) => {
    const u = hh / 100, cx = x + w / 2, cy = y + hh / 2;
    const P = (a: number, b: number) => `${(cx + a * u).toFixed(1)},${(cy + b * u).toFixed(1)}`;
    const body = [[-38, 10], [-30, -6], [-12, -10], [8, -10], [22, -18], [30, -32], [40, -30], [36, -22], [42, -18], [34, -14], [28, -4], [30, 12],
      [38, 22], [30, 24], [22, 14], [12, 8], [6, 22], [12, 32], [2, 32], [-2, 14], [-14, 14], [-20, 30], [-28, 30], [-24, 14], [-34, 18], [-46, 30], [-52, 24], [-42, 16]];
    const wing = [[-14, -10], [-24, -34], [-16, -30], [-10, -40], [-2, -30], [6, -38], [8, -10]];
    return (
      <g>
        <rect x={x} y={y} width={w} height={hh / 2} fill={W} />
        <rect x={x} y={y + hh / 2} width={w} height={hh / 2} fill="#00b140" />
        <polygon points={wing.map(([a, b]) => P(a!, b!)).join(" ")} fill="#c8102e" />
        <polygon points={body.map(([a, b]) => P(a!, b!)).join(" ")} fill="#c8102e" />
      </g>
    );
  },
  Scotland: ({ x, y, w, h: hh }) => {
    const id = `sc${Math.round(x)}${Math.round(y)}${Math.round(w)}`, s = hh * 0.2;
    return (
      <g>
        <defs><clipPath id={id}><rect x={x} y={y} width={w} height={hh} /></clipPath></defs>
        <g clipPath={`url(#${id})`}>
          <rect x={x} y={y} width={w} height={hh} fill="#005eb8" />
          <path d={`M${x},${y} L${x + w},${y + hh} M${x + w},${y} L${x},${y + hh}`} stroke={W} strokeWidth={s} />
        </g>
      </g>
    );
  },
  "United Kingdom": union,
  "United States of America": ({ x, y, w, h: hh }) => {
    const sh = hh / 13, cw = w * 0.4, ch = sh * 7;
    return (
      <g>
        {Array.from({ length: 13 }, (_, i) => <rect key={i} x={x} y={y + i * sh} width={w} height={sh + 0.5} fill={i % 2 ? W : "#b22234"} />)}
        <rect x={x} y={y} width={cw} height={ch} fill="#3c3b6e" />
        {Array.from({ length: 9 }, (_, r) => Array.from({ length: r % 2 ? 5 : 6 }, (_, c) =>
          star(x + (cw * (2 * c + (r % 2 ? 2 : 1))) / 12, y + (ch * (r + 1)) / 10, ch * 0.045, W, `s${r}-${c}`)))}
      </g>
    );
  },
  Canada: both(v(["#d80621", W, "#d80621"], [1, 2, 1]), ({ x, y, w, h: hh }) => leaf(x + w / 2, y + hh / 2, hh * 0.62, "#d80621")),
  Japan: disc(W, "#bc002d"),
  Bangladesh: disc("#006a4e", "#f42a41", 0.05),
  // Nepal, Bhutan and Myanmar added for v-20261125-62 (India's land borders), simplified like the rest
  Nepal: ({ x, y, w, h: hh }) => {
    const sw = hh * 0.06;
    const d = `M ${x + sw} ${y + sw} L ${x + w * 0.78} ${y + hh * 0.47} L ${x + w * 0.34} ${y + hh * 0.47} L ${x + w * 0.82} ${y + hh - sw} L ${x + sw} ${y + hh - sw} Z`;
    return (
      <g>
        <path d={d} fill="#dc143c" stroke="#003893" strokeWidth={sw} strokeLinejoin="miter" />
        <path d={`M ${x + w * 0.1} ${y + hh * 0.3} A ${hh * 0.11} ${hh * 0.11} 0 0 0 ${x + w * 0.32} ${y + hh * 0.3} A ${hh * 0.09} ${hh * 0.07} 0 0 1 ${x + w * 0.1} ${y + hh * 0.3} Z`} fill={W} />
        <circle cx={x + w * 0.21} cy={y + hh * 0.36} r={hh * 0.045} fill={W} />
        {star(x + w * 0.22, y + hh * 0.74, hh * 0.11, W, "np")}
        <circle cx={x + w * 0.22} cy={y + hh * 0.74} r={hh * 0.065} fill={W} />
      </g>
    );
  },
  Bhutan: ({ x, y, w, h: hh }) => (
    <g>
      <path d={`M ${x} ${y} L ${x + w} ${y} L ${x} ${y + hh} Z`} fill="#ffd520" />
      <path d={`M ${x + w} ${y} L ${x + w} ${y + hh} L ${x} ${y + hh} Z`} fill="#ff4e12" />
      <path d={`M ${x + w * 0.2} ${y + hh * 0.78} C ${x + w * 0.35} ${y + hh * 0.5}, ${x + w * 0.45} ${y + hh * 0.75}, ${x + w * 0.55} ${y + hh * 0.48} S ${x + w * 0.72} ${y + hh * 0.3}, ${x + w * 0.8} ${y + hh * 0.24}`}
        fill="none" stroke={W} strokeWidth={hh * 0.13} strokeLinecap="round" />
      <circle cx={x + w * 0.8} cy={y + hh * 0.24} r={hh * 0.09} fill={W} />
      {[0.32, 0.47, 0.62].map((k, i) => <circle key={i} cx={x + w * k} cy={y + hh * (0.62 - (k - 0.32) * 0.9) + hh * 0.1} r={hh * 0.05} fill={W} />)}
    </g>
  ),
  Myanmar: both(h(["#fecb00", "#34b233", "#ea2839"]), ({ x, y, w, h: hh }) => star(x + w / 2, y + hh * 0.55, hh * 0.42, W, "mm")),
  India: both(h(["#ff9933", W, "#138808"]), ({ x, y, w, h: hh }) => {
    const cx = x + w / 2, cy = y + hh / 2, r = hh * 0.13, sw = Math.max(1.5, hh * 0.018);
    return (
      <g stroke="#000080" strokeWidth={sw}>
        <circle cx={cx} cy={cy} r={r} fill="none" />
        {Array.from({ length: 24 }, (_, i) => <line key={i} x1={cx} y1={cy} x2={cx + r * Math.cos((i * Math.PI) / 12)} y2={cy + r * Math.sin((i * Math.PI) / 12)} strokeWidth={sw * 0.5} />)}
        <circle cx={cx} cy={cy} r={r * 0.18} fill="#000080" />
      </g>
    );
  }),
  China: both(h(["#ee1c25"]), ({ x, y, w, h: hh }) => (
    <g>
      {star(x + w * (5 / 30), y + hh * (5 / 20), hh * 0.15, "#ffde00")}
      {([[10, 2], [12, 4], [12, 7], [10, 9]] as const).map(([a, b], i) => star(x + w * (a / 30), y + hh * (b / 20), hh * 0.05, "#ffde00", i))}
    </g>
  )),
  Vietnam: both(h(["#da251d"]), ({ x, y, w, h: hh }) => star(x + w / 2, y + hh / 2, hh * 0.32, "#ffff00")),
  Egypt: both(h(["#ce1126", W, K]), ({ x, y, w, h: hh }) => {
    const cx = x + w / 2, cy = y + hh / 2, s = hh * 0.12;   // the eagle of Saladin, as a gold shield and wings
    return <path d={`M${cx - s * 1.4},${cy - s * 0.5} L${cx - s * 0.5},${cy - s * 0.2} L${cx},${cy - s} L${cx + s * 0.5},${cy - s * 0.2} L${cx + s * 1.4},${cy - s * 0.5} L${cx + s * 0.5},${cy + s * 0.9} L${cx - s * 0.5},${cy + s * 0.9} Z`} fill="#c09300" />;
  }),
  Yemen: h(["#ce1126", W, K]),
  // Papua New Guinea (v-20261202-12): red over black split on the diagonal, the Southern Cross in white on the black,
  // a yellow bird of paradise on the red (simplified)
  "Papua New Guinea": both(h(["#ce1126"]), ({ x, y, w, h: hh }) => (
    <g>
      <polygon points={`${x},${y} ${x + w},${y + hh} ${x},${y + hh}`} fill={K} />
      {([[0.22, 0.42, 0.06], [0.12, 0.6, 0.055], [0.32, 0.6, 0.055], [0.22, 0.84, 0.06], [0.27, 0.7, 0.035]] as const).map(([sx, sy, r], i) => star(x + w * sx, y + hh * sy, hh * r, W, i))}
      <ellipse cx={x + w * 0.66} cy={y + hh * 0.3} rx={w * 0.09} ry={hh * 0.07} fill="#fcd116" transform={`rotate(-25 ${x + w * 0.66} ${y + hh * 0.3})`} />
      <path d={`M${x + w * 0.58},${y + hh * 0.36} q${w * 0.06},${hh * 0.18} ${w * 0.2},${hh * 0.2} q${-w * 0.1},${-hh * 0.08} ${-w * 0.12},${-hh * 0.22} Z`} fill="#fcd116" />
      <circle cx={x + w * 0.75} cy={y + hh * 0.22} r={hh * 0.035} fill="#fcd116" />
    </g>
  )),
  // Morocco (v-20261202-12): red with a green star
  Morocco: both(h(["#c1272d"]), ({ x, y, w, h: hh }) => star(x + w / 2, y + hh / 2, hh * 0.22, "#006233")),
  // Kuwait (v-20261201-11): green, white, red stripes, a black trapezoid at the hoist
  Qatar: ({ x, y, w, h: hh }) => <g><rect x={x} y={y} width={w} height={hh} fill="#8a1538" /><polygon points={`${x},${y} ${x + w * 0.27},${y} ${Array.from({ length: 9 }, (_, i) => `${x + w * 0.37},${y + ((i + 0.5) * hh) / 9} ${x + w * 0.27},${y + ((i + 1) * hh) / 9}`).join(" ")} ${x},${y + hh}`} fill={W} /></g>,
  Ghana: both(h(["#ce1126", "#fcd116", "#006b3f"]), ({ x, y, w, h: hh }) => <polygon points={Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = hh * (i % 2 ? 0.07 : 0.17); return `${x + w / 2 + Math.cos(a) * r},${y + hh / 2 + Math.sin(a) * r}`; }).join(" ")} fill={K} />),
  Palau: disc("#4aadd6", "#ffde00", 0.05),
  Tonga: ({ x, y, w, h: hh }) => <g><rect x={x} y={y} width={w} height={hh} fill="#c10000" /><rect x={x} y={y} width={w * 0.42} height={hh * 0.5} fill={W} /><rect x={x + w * 0.18} y={y + hh * 0.09} width={w * 0.06} height={hh * 0.32} fill="#c10000" /><rect x={x + w * 0.103} y={y + hh * 0.205} width={w * 0.214} height={hh * 0.09} fill="#c10000" /></g>,
  Albania: ({ x, y, w, h: hh }) => {
    // the black double-headed eagle, simplified: two heads, two feathered wings, legs and tail
    const s = hh / 100, half = "0,-26 -5,-31 -9,-36 -17,-36 -21,-32 -14,-31 -12,-27 -8,-20 -12,-17 -20,-24 -31,-28 -27,-21 -33,-19 -27,-14 -32,-10 -25,-7 -29,-1 -21,-1 -24,6 -16,4 -12,8 -21,16 -14,16 -13,22 -6,15 -7,26 0,36";
    return <g><rect x={x} y={y} width={w} height={hh} fill="#e41e20" />{[1, -1].map((d) => <polygon key={d} points={half} transform={`translate(${x + w / 2} ${y + hh / 2}) scale(${s * d} ${s})`} fill={K} />)}</g>;
  },
  Kuwait: both(h(["#007a3d", W, "#ce1126"]), ({ x, y, w, h: hh }) => <polygon points={`${x},${y} ${x + w * 0.25},${y + hh / 3} ${x + w * 0.25},${y + hh * 2 / 3} ${x},${y + hh}`} fill={K} />),
  Sudan: both(h(["#d21034", W, K]), ({ x, y, w, h: hh }) => <polygon points={`${x},${y} ${x + w * 0.33},${y + hh / 2} ${x},${y + hh}`} fill="#007229" />),
  Chad: v(["#002664", "#fecb00", "#c60c30"]),
  // Cameroon, Croatia, Greece, Jordan, Djibouti, Bosnia and Herzegovina (v-20261211-11): simplified, emblems left out
  Cameroon: both(v(["#007a5e", "#ce1126", "#fcd116"]), ({ x, y, w, h: hh }) => star(x + w / 2, y + hh / 2, hh * 0.2, "#fcd116")),
  Croatia: both(h(["#ff0000", W, "#171796"]), ({ x, y, w, h: hh }) => {
    const s = hh * 0.075, x0 = x + w / 2 - s * 2.5, y0 = y + hh * 0.3;
    return <g>{Array.from({ length: 25 }, (_, i) => <rect key={i} x={x0 + (i % 5) * s} y={y0 + Math.floor(i / 5) * s} width={s + 0.3} height={s + 0.3} fill={(i % 5 + Math.floor(i / 5)) % 2 ? W : "#ff0000"} />)}
      <rect x={x0} y={y0} width={s * 5} height={s * 5} fill="none" stroke="#171796" strokeWidth={hh * 0.012} /></g>;
  }),
  Greece: both(h(["#0d5eaf", W, "#0d5eaf", W, "#0d5eaf", W, "#0d5eaf", W, "#0d5eaf"]), ({ x, y, h: hh }) => {
    const c = (hh * 5) / 9, t = hh / 9;
    return <g><rect x={x} y={y} width={c} height={c} fill="#0d5eaf" /><rect x={x} y={y + c / 2 - t / 2} width={c} height={t} fill={W} /><rect x={x + c / 2 - t / 2} y={y} width={t} height={c} fill={W} /></g>;
  }),
  Jordan: both(h([K, W, "#007a3d"]), ({ x, y, w, h: hh }) => (
    <g><polygon points={`${x},${y} ${x + w * 0.5},${y + hh / 2} ${x},${y + hh}`} fill="#ce1126" />{star(x + w * 0.17, y + hh / 2, hh * 0.08, W)}</g>
  )),
  // added for v-20261215-11 (the fifteen former Soviet republics), simplified:
  // Belarus: red over green with the white hoist band and its red pattern
  Belarus: both(h(["#c8313e", "#4aa657"], [2, 1]), ({ x, y, w, h: hh }) => (
    <g><rect x={x} y={y} width={w * 0.11} height={hh} fill={W} />
      {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${x + w * 0.055},${y + (hh * (i + 0.1)) / 6} l${w * 0.04},${hh / 12} l${-w * 0.04},${hh / 12} l${-w * 0.04},${-hh / 12} Z`} fill="#c8313e" />)}</g>
  )),
  // Moldova: blue, yellow, red with the eagle's shield in the middle (a brown eagle shape on the yellow)
  Moldova: both(v(["#0046ae", "#ffd200", "#cc092f"]), ({ x, y, w, h: hh }) => (
    <g><path d={`M${x + w / 2},${y + hh * 0.3} l${w * 0.07},${hh * 0.08} l${-w * 0.02},${hh * 0.26} l${-w * 0.05},${hh * 0.07} l${-w * 0.05},${-hh * 0.07} l${-w * 0.02},${-hh * 0.26} Z`} fill="#9b6b2f" />
      <rect x={x + w * 0.47} y={y + hh * 0.44} width={w * 0.06} height={hh * 0.14} fill="#cc092f" /></g>
  )),
  // Georgia: white with a red St George's cross and four small red crosses
  Georgia: both(h([W]), ({ x, y, w, h: hh }) => {
    const t = hh * 0.2, cx = x + w / 2, cy = y + hh / 2;
    const small = (sx: number, sy: number, i: number) => <g key={i}><rect x={sx - hh * 0.07} y={sy - hh * 0.02} width={hh * 0.14} height={hh * 0.04} fill={R} /><rect x={sx - hh * 0.02} y={sy - hh * 0.07} width={hh * 0.04} height={hh * 0.14} fill={R} /></g>;
    return <g><rect x={x} y={cy - t / 2} width={w} height={t} fill={R} /><rect x={cx - t / 2} y={y} width={t} height={hh} fill={R} />
      {[[0.25, 0.22], [0.75, 0.22], [0.25, 0.78], [0.75, 0.78]].map(([a, b], i) => small(x + w * a!, y + hh * b!, i))}</g>;
  }),
  // added for v-20261215-12: Jamaica (a gold saltire, green top and bottom, black at the hoist and fly) and Malta
  // (white and red halves, the George Cross in the canton, simplified)
  Jamaica: ({ x, y, w, h: hh }) => (
    <g><rect x={x} y={y} width={w} height={hh} fill="#009b3a" />
      <polygon points={`${x},${y} ${x + w / 2},${y + hh / 2} ${x},${y + hh}`} fill={K} />
      <polygon points={`${x + w},${y} ${x + w / 2},${y + hh / 2} ${x + w},${y + hh}`} fill={K} />
      <path d={`M${x},${y} L${x + w},${y + hh} M${x + w},${y} L${x},${y + hh}`} stroke="#fed100" strokeWidth={hh * 0.13} /></g>
  ),
  Malta: both(v([W, "#cf142b"]), ({ x, y, w, h: hh }) => (
    <g><rect x={x + w * 0.07} y={y + hh * 0.08} width={w * 0.14} height={hh * 0.2} fill="#b5b5b5" stroke="#cf142b" strokeWidth={hh * 0.015} />
      <rect x={x + w * 0.125} y={y + hh * 0.1} width={w * 0.03} height={hh * 0.16} fill="#8a8a8a" /><rect x={x + w * 0.09} y={y + hh * 0.165} width={w * 0.1} height={hh * 0.03} fill="#8a8a8a" /></g>
  )),
  Djibouti: both(h(["#6ab2e7", "#12ad2b"]), ({ x, y, w, h: hh }) => (
    <g><polygon points={`${x},${y} ${x + w * 0.43},${y + hh / 2} ${x},${y + hh}`} fill={W} />{star(x + w * 0.14, y + hh / 2, hh * 0.1, "#d7141a")}</g>
  )),
  "Bosnia and Herz.": both(h(["#002395"]), ({ x, y, w, h: hh }) => (
    <g><polygon points={`${x + w * 0.27},${y} ${x + w * 0.73},${y} ${x + w * 0.73},${y + hh}`} fill="#fecb00" />
      {Array.from({ length: 7 }, (_, i) => star(x + w * (0.2 + i * 0.075), y + hh * (-0.04 + i * 0.16), hh * 0.055, W, i))}</g>
  )),
  Mali: v(["#14b53a", "#fcd116", "#ce1126"]),
  Niger: both(h([O, W, G]), ({ x, y, w, h: hh }) => <circle cx={x + w / 2} cy={y + hh / 2} r={hh * 0.12} fill={O} />),
  Nigeria: v([G, W, G]),
  "Côte d'Ivoire": v([O, W, "#009e60"]),
  Guinea: v(["#ce1126", "#fcd116", "#009460"]),
  // Guinea-Bissau (v-20261217-11): a red band at the hoist with a black star, yellow over green to the fly
  "Guinea-Bissau": both(h(["#fcd116", "#009e49"]), ({ x, y, w, h: hh }) => (
    <g>
      <rect x={x} y={y} width={w / 3} height={hh} fill="#ce1126" />
      {star(x + w / 6, y + hh / 2, hh * 0.17, K)}
    </g>
  )),
  // Equatorial Guinea (v-20261217-11): green, white, red stripes, a blue triangle at the hoist (the arms left out)
  "Eq. Guinea": both(h(["#3e9a00", W, "#e32118"]), ({ x, y, w, h: hh }) => <polygon points={`${x},${y} ${x + w * 0.2},${y + hh / 2} ${x},${y + hh}`} fill="#0073ce" />),
  Senegal: both(v(["#00853f", "#fdef42", "#e31b23"]), ({ x, y, w, h: hh }) => star(x + w / 2, y + hh / 2, hh * 0.16, "#00853f")),
  Gambia: h(["#ce1126", W, "#0c1c8c", W, "#3a7728"], [6, 1, 4, 1, 6]),
  "Sierra Leone": h(["#1eb53a", W, "#0072c6"]),
  Gabon: h(["#009e60", "#fcd116", "#3a75c4"]),
  Mauritius: h(["#ea2839", "#1a206d", "#ffd500", "#00a551"]),
  Indonesia: h(["#ce1126", W]),
  Monaco: h(["#ce1126", W]),
  // Vatican (v-20261218-12): yellow at the hoist, white at the fly (a square flag drawn at 3:2), the crossed keys under the
  // tiara in the white half, simplified to two keys and a tiara shape
  Vatican: both(v(["#ffe000", W]), ({ x, y, w, h: hh }) => {
    const cx = x + w * 0.75, cy = y + hh * 0.56, r = hh * 0.2;
    return (
      <g>
        <line x1={cx - r} y1={cy + r} x2={cx + r} y2={cy - r * 0.6} stroke="#d4a017" strokeWidth={r * 0.22} strokeLinecap="round" />
        <line x1={cx + r} y1={cy + r} x2={cx - r} y2={cy - r * 0.6} stroke="#9ea3a8" strokeWidth={r * 0.22} strokeLinecap="round" />
        <path d={`M${cx - r * 0.45},${cy - r * 0.75} Q${cx},${cy - r * 2.2} ${cx + r * 0.45},${cy - r * 0.75} Z`} fill="#d4a017" stroke="#9a7410" strokeWidth={r * 0.06} />
      </g>
    );
  }),
  // Singapore (v-20261217-12): red over white, a white crescent and five white stars in the upper hoist
  Singapore: both(h(["#ef3340", W]), ({ x, y, w, h: hh }) => {
    const cx = x + w * 0.2, cy = y + hh * 0.25, r = hh * 0.17;
    return (
      <g>
        <circle cx={cx} cy={cy} r={r} fill={W} />
        <circle cx={cx + r * 0.35} cy={cy} r={r * 0.88} fill="#ef3340" />
        {[0, 1, 2, 3, 4].map((i) => star(cx + r * 0.9 + Math.cos(-Math.PI / 2 + (i * 2 * Math.PI) / 5) * r * 0.55, cy + Math.sin(-Math.PI / 2 + (i * 2 * Math.PI) / 5) * r * 0.55, r * 0.2, W, i))}
      </g>
    );
  }),
  // Malaysia (L-20261218-11): fourteen red and white stripes, a blue canton with a yellow crescent and a fourteen-point
  // star; the Federation of Malaya's flag (1957-1963) is the same with eleven stripes and an eleven-point star
  Malaysia: jalur(14),
  "Federation of Malaya": jalur(11),
  Thailand: h(["#a51931", W, "#2d2a4a", W, "#a51931"], [1, 1, 2, 1, 1]),
  Colombia: h(["#fcd116", "#003893", "#ce1126"], [2, 1, 1]),
  Armenia: h(["#d90012", "#0033a0", "#f2a800"]),
  Bolivia: h(["#d52b1e", "#f9e300", "#007934"]),
  Peru: v(["#d91023", W, "#d91023"]),
  Romania: v(["#002b7f", "#fcd116", "#ce1126"]),
  Bulgaria: h([W, "#00966e", "#d62612"]),
  Brazil: ({ x, y, w, h: hh }) => (
    <g>
      <rect x={x} y={y} width={w} height={hh} fill="#009c3b" />
      <polygon points={`${x + w * 0.08},${y + hh / 2} ${x + w / 2},${y + hh * 0.1} ${x + w * 0.92},${y + hh / 2} ${x + w / 2},${y + hh * 0.9}`} fill="#ffdf00" />
      <circle cx={x + w / 2} cy={y + hh / 2} r={hh * 0.21} fill="#002776" />
    </g>
  ),
  Turkey: both(h(["#e30a17"]), ({ x, y, h: hh }) => (
    <g>
      <circle cx={x + hh * 0.5} cy={y + hh / 2} r={hh * 0.25} fill={W} />
      <circle cx={x + hh * 0.56} cy={y + hh / 2} r={hh * 0.2} fill="#e30a17" />
      {star(x + hh * 0.85, y + hh / 2, hh * 0.12, W)}
    </g>
  )),
  // Iran, Azerbaijan and Turkmenistan (for v-20261214-11, the Caspian's shores), simplified like the rest:
  // Iran's emblem as a red tulip mark, Turkmenistan's carpet stripe as a row of rhombi
  Iran: both(h(["#239f40", W, "#da0000"]), ({ x, y, w, h: hh }) => (
    <g>
      <path d={`M${x + w / 2},${y + hh * 0.38} q${-hh * 0.1},${hh * 0.06} ${-hh * 0.06},${hh * 0.24} M${x + w / 2},${y + hh * 0.38} q${hh * 0.1},${hh * 0.06} ${hh * 0.06},${hh * 0.24} M${x + w / 2},${y + hh * 0.36} v${hh * 0.28}`}
        fill="none" stroke="#da0000" strokeWidth={hh * 0.035} strokeLinecap="round" />
      {[0, 1].map((r) => <rect key={r} x={x} y={y + (r ? hh * 0.655 : hh * 0.315)} width={w} height={hh * 0.03} fill={r ? "#da0000" : "#239f40"} opacity={0.5} />)}
    </g>
  )),
  Azerbaijan: both(h(["#0092bc", "#e4002b", "#00af66"]), ({ x, y, w, h: hh }) => (
    <g>
      <circle cx={x + w * 0.47} cy={y + hh / 2} r={hh * 0.12} fill={W} />
      <circle cx={x + w * 0.49} cy={y + hh / 2} r={hh * 0.1} fill="#e4002b" />
      {star(x + w * 0.56, y + hh / 2, hh * 0.06, W)}
    </g>
  )),
  Turkmenistan: both(h(["#00843d"]), ({ x, y, w, h: hh }) => (
    <g>
      <rect x={x + w * 0.12} y={y} width={w * 0.14} height={hh} fill="#d22630" />
      {[0.12, 0.31, 0.5, 0.69, 0.88].map((u) => <rect key={u} x={x + w * 0.19 - hh * 0.04} y={y + hh * u - hh * 0.04} width={hh * 0.08} height={hh * 0.08} fill="#f2b84b" transform={`rotate(45 ${x + w * 0.19} ${y + hh * u})`} />)}
      <circle cx={x + w * 0.38} cy={y + hh * 0.27} r={hh * 0.11} fill={W} />
      <circle cx={x + w * 0.4} cy={y + hh * 0.25} r={hh * 0.1} fill="#00843d" />
      {[0, 1, 2, 3, 4].map((i) => star(x + w * (0.44 + 0.035 * (i % 2)), y + hh * (0.15 + 0.05 * i), hh * 0.025, W, `t${i}`))}
    </g>
  )),
  // Libya and Algeria (for v-20261203-14, the Sahara's neighbours), simplified like the rest
  Libya: both(h(["#e70013", K, "#239e46"], [1, 2, 1]), ({ x, y, w, h: hh }) => (
    <g>
      <circle cx={x + w * 0.49} cy={y + hh / 2} r={hh * 0.17} fill={W} />
      <circle cx={x + w * 0.515} cy={y + hh / 2} r={hh * 0.135} fill={K} />
      {star(x + w * 0.58, y + hh / 2, hh * 0.08, W)}
    </g>
  )),
  Algeria: both(v(["#006233", W]), ({ x, y, w, h: hh }) => {
    const id = `dz${Math.round(x)}${Math.round(y)}${Math.round(w)}`, cx = x + w * 0.5, cy = y + hh / 2;
    return (
      <g>
        <defs><mask id={id} maskUnits="userSpaceOnUse" x={x} y={y} width={w} height={hh}>
          <rect x={x} y={y} width={w} height={hh} fill="#fff" />
          <circle cx={cx + hh * 0.06} cy={cy} r={hh * 0.2} fill="#000" />
        </mask></defs>
        <circle cx={cx} cy={cy} r={hh * 0.25} fill="#d21034" mask={`url(#${id})`} />
        {star(cx + hh * 0.12, cy, hh * 0.1, "#d21034")}
      </g>
    );
  }),
  Pakistan: both(v([W, "#01411c"], [1, 3]), ({ x, y, w, h: hh }) => (
    <g>
      <circle cx={x + w * 0.62} cy={y + hh / 2} r={hh * 0.27} fill={W} />
      <circle cx={x + w * 0.66} cy={y + hh * 0.46} r={hh * 0.23} fill="#01411c" />
      {star(x + w * 0.72, y + hh * 0.36, hh * 0.08, W)}
    </g>
  )),
  // added for v-20261208-12: blue, thin white, wide red, thin white, blue; a white disc with a red star toward the hoist
  "North Korea": both(h(["#024fa2", W, "#ed1c27", W, "#024fa2"], [6, 1, 17, 1, 6]), ({ x, y, w, h: hh }) => (
    <g>
      <circle cx={x + w * 0.35} cy={y + hh / 2} r={hh * 0.21} fill={W} />
      {star(x + w * 0.35, y + hh / 2, hh * 0.2, "#ed1c27")}
    </g>
  )),
  "South Korea": both(h([W]), ({ x, y, w, h: hh }) => {
    const r = hh * 0.25, cx = x + w / 2, cy = y + hh / 2;
    return (
      <g>
        <path d={`M${cx - r},${cy} A${r},${r} 0 0 1 ${cx + r},${cy} Z`} fill="#cd2e3a" />
        <path d={`M${cx - r},${cy} A${r},${r} 0 0 0 ${cx + r},${cy} Z`} fill="#0047a0" />
        {/* the four trigrams, three bars each, on the diagonals */}
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => {
          const d = hh * 0.36, bx = cx + sx! * d * 1.2, by = cy + sy! * d * 0.8, ang = (Math.atan2(sy!, sx! * 1.5) * 180) / Math.PI + 90;
          return (
            <g key={i} transform={`translate(${bx} ${by}) rotate(${ang})`}>
              {[-1, 0, 1].map((k) => <rect key={k} x={-hh * 0.12} y={k * hh * 0.045 - hh * 0.015} width={hh * 0.24} height={hh * 0.03} fill={K} />)}
            </g>
          );
        })}
      </g>
    );
  }),
  Australia: both(h(["#012169"]), ({ x, y, w, h: hh }) => union({ x, y, w: w / 2, h: hh / 2 }), ({ x, y, w, h: hh }) => (
    <g>
      {star(x + w * 0.25, y + hh * 0.75, hh * 0.13, W)}
      {star(x + w * 0.75, y + hh * 0.25, hh * 0.06, W)}
      {star(x + w * 0.65, y + hh * 0.5, hh * 0.06, W)}
      {star(x + w * 0.85, y + hh * 0.45, hh * 0.06, W)}
      {star(x + w * 0.75, y + hh * 0.8, hh * 0.06, W)}
    </g>
  )),
  // the European Union (for v-20261207-12): twelve gold stars in a ring on blue
  "European Union": both(h(["#003399"]), ({ x, y, w, h: hh }) => (
    <g>{Array.from({ length: 12 }, (_, i) => star(x + w / 2 + Math.sin((i * Math.PI) / 6) * hh / 3, y + hh / 2 - Math.cos((i * Math.PI) / 6) * hh / 3, hh / 18, "#ffcc00", i))}</g>
  )),
  // New Zealand (for v-20261128-11): the blue ensign with the Union Jack canton and four red stars edged white
  "New Zealand": both(h(["#012169"]), ({ x, y, w, h: hh }) => union({ x, y, w: w / 2, h: hh / 2 }), ({ x, y, w, h: hh }) => (
    <g>
      {([[0.75, 0.22, 0.075], [0.65, 0.48, 0.065], [0.87, 0.42, 0.065], [0.75, 0.8, 0.08]] as [number, number, number][]).map(([sx, sy, r], i) => (
        <g key={i}>
          {star(x + w * sx, y + hh * sy, hh * r * 1.35, W, `w${i}`)}
          {star(x + w * sx, y + hh * sy, hh * r, R, `r${i}`)}
        </g>
      ))}
    </g>
  )),
  // the Soviet Union (for v-20261128-11, a 1959 signer): red field, the gold star and a simplified hammer and sickle
  "Soviet Union": both(h(["#cc0000"]), ({ x, y, w, h: hh }) => (
    <g>
      {star(x + w * 0.17, y + hh * 0.13, hh * 0.07, "#ffd700", "s")}
      <path d={`M ${x + w * 0.1} ${y + hh * 0.42} L ${x + w * 0.24} ${y + hh * 0.26}`} stroke="#ffd700" strokeWidth={hh * 0.05} strokeLinecap="round" />
      <path d={`M ${x + w * 0.11} ${y + hh * 0.3} A ${hh * 0.12} ${hh * 0.12} 0 1 0 ${x + w * 0.25} ${y + hh * 0.36}`} fill="none" stroke="#ffd700" strokeWidth={hh * 0.045} strokeLinecap="round" />
    </g>
  )),
  // Zimbabwe (v-20261225-12): seven stripes, the white hoist triangle with its red star
  Zimbabwe: both(h(["#319208", "#ffd200", "#de2010", "#000000", "#de2010", "#ffd200", "#319208"]), ({ x, y, w: _w, h: hh }) => {
    const cx = x + hh * 0.2, cy = y + hh / 2, R = hh * 0.13;
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? R * 0.42 : R;
      return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`;
    }).join(" ");
    return (
      <g>
        <path d={`M${x},${y} L${x + hh * 0.58},${y + hh / 2} L${x},${y + hh} Z`} fill={W} stroke={K} strokeWidth={hh * 0.02} />
        <polygon points={pts} fill="#de2010" />
      </g>
    );
  }),
  Mexico: both(v(["#006847", W, "#ce1126"]), ({ x, y, w, h: hh }) => <circle cx={x + w / 2} cy={y + hh / 2} r={hh * 0.1} fill="#8c5a2b" />),
  Argentina: both(h(["#74acdf", W, "#74acdf"]), ({ x, y, w, h: hh }) => <circle cx={x + w / 2} cy={y + hh / 2} r={hh * 0.09} fill="#f6b40e" />),
  // South Africa (for v-20261124-11): red over blue, the white-edged green Y from the hoist, the yellow-edged
  // black triangle in its fork; drawn on a 9:6 grid inside a nested svg, which clips the arms to the box
  "South Africa": ({ x, y, w, h: hh }) => (
    <svg x={x} y={y} width={w} height={hh} viewBox="0 0 9 6" preserveAspectRatio="none">
      <rect x={0} y={0} width={9} height={3} fill="#e03c31" />
      <rect x={0} y={3} width={9} height={3} fill="#001489" />
      <path d="M0,0 L4.5,3 L0,6 M4.5,3 H9" fill="none" stroke={W} strokeWidth={2} />
      <path d="M0,0 L4.5,3 L0,6 M4.5,3 H9" fill="none" stroke="#007749" strokeWidth={1.2} />
      <path d="M0,0.72 L3.41,3 L0,5.28 Z" fill="#ffb81c" />
      <path d="M0,1.5 L2.25,3 L0,4.5 Z" fill={K} />
    </svg>
  ),
  // Lesotho: blue, white and green bands (3:4:3) with the black mokorotlo hat in the middle
  Lesotho: both(h(["#00209f", W, "#009543"], [3, 4, 3]), ({ x, y, w, h: hh }) => {
    const cx = x + w / 2, cy = y + hh / 2, s = hh * 0.3;
    return (
      <g fill={K}>
        <path d={`M${cx - s * 0.62},${cy + s * 0.42} Q${cx},${cy + s * 0.62} ${cx + s * 0.62},${cy + s * 0.42} L${cx + s * 0.12},${cy - s * 0.38} L${cx - s * 0.12},${cy - s * 0.38} Z`} />
        <rect x={cx - s * 0.08} y={cy - s * 0.6} width={s * 0.16} height={s * 0.26} />
        <circle cx={cx} cy={cy - s * 0.62} r={s * 0.1} />
      </g>
    );
  }),
  // Panama (for v-20261124-12): quartered, white with a blue star, red; blue, white with a red star
  // Central America (for v-20261210-62), simplified like the rest: the emblems as a small disc in the arms' colour
  Guatemala: both(v(["#4997d0", W, "#4997d0"]), ({ x, y, w, h: hh }) => <circle cx={x + w / 2} cy={y + hh / 2} r={hh * 0.11} fill="#6c9a3e" />),
  Honduras: both(h(["#0073cf", W, "#0073cf"]), ({ x, y, w, h: hh }) => (
    <g>{[[-0.12, -0.05], [0.12, -0.05], [0, 0], [-0.12, 0.05], [0.12, 0.05]].map(([dx, dy], i) => <g key={i}>{star(x + w / 2 + w * dx!, y + hh / 2 + hh * dy!, hh * 0.05, "#0073cf")}</g>)}</g>
  )),
  "El Salvador": both(h(["#0f47af", W, "#0f47af"]), ({ x, y, w, h: hh }) => <circle cx={x + w / 2} cy={y + hh / 2} r={hh * 0.1} fill="#d9b638" />),
  Nicaragua: both(h(["#0067c6", W, "#0067c6"]), ({ x, y, w, h: hh }) => <path d={`M ${x + w / 2} ${y + hh * 0.4} L ${x + w / 2 + hh * 0.1} ${y + hh * 0.58} L ${x + w / 2 - hh * 0.1} ${y + hh * 0.58} Z`} fill="#d9b638" />),
  "Costa Rica": h(["#002b7f", W, "#ce1126", W, "#002b7f"], [1, 1, 2, 1, 1]),
  Belize: both(h(["#ce1126", "#003f87", "#003f87", "#003f87", "#ce1126"], [0.12, 1, 1, 1, 0.12]), ({ x, y, w, h: hh }) => <circle cx={x + w / 2} cy={y + hh / 2} r={hh * 0.28} fill={W} stroke="#2d6a2d" strokeWidth={hh * 0.04} />),
  Panama: ({ x, y, w, h: hh }) => (
    <g>
      <rect x={x} y={y} width={w} height={hh} fill={W} />
      <rect x={x + w / 2} y={y} width={w / 2} height={hh / 2} fill="#da121a" />
      <rect x={x} y={y + hh / 2} width={w / 2} height={hh / 2} fill="#072357" />
      {star(x + w / 4, y + hh / 4, hh * 0.13, "#072357")}
      {star(x + (w * 3) / 4, y + (hh * 3) / 4, hh * 0.13, "#da121a")}
    </g>
  ),
  // Ethiopia (for v-20261125-12): green, yellow, red, the blue disc with a yellow star in the middle
  Ethiopia: both(h(["#078930", "#fcdd09", "#da121a"]), ({ x, y, w, h: hh }) => (
    <g>
      <circle cx={x + w / 2} cy={y + hh / 2} r={hh * 0.26} fill="#0f47af" />
      {star(x + w / 2, y + hh / 2, hh * 0.17, "#fcdd09")}
    </g>
  )),
  // Somalia: light blue with a white star
  Somalia: ({ x, y, w, h: hh }) => (
    <g>
      <rect x={x} y={y} width={w} height={hh} fill="#4189dd" />
      {star(x + w / 2, y + hh / 2, hh * 0.24, W)}
    </g>
  ),
  // Kenya: black, red, green with white edges and a red-and-black shield (simplified)
  Kenya: both(h([K, W, "#bb0000", W, "#006600"], [6, 1, 6, 1, 6]), ({ x, y, w, h: hh }) => (
    <g>
      <ellipse cx={x + w / 2} cy={y + hh / 2} rx={hh * 0.13} ry={hh * 0.36} fill="#bb0000" stroke={K} strokeWidth={Math.max(1, hh * 0.03)} />
      <ellipse cx={x + w / 2} cy={y + hh / 2} rx={hh * 0.04} ry={hh * 0.2} fill={W} />
    </g>
  )),
  // DR Congo ("Dem. Rep. Congo" in Natural Earth): sky blue, a yellow-edged red band from bottom-left to top-right, a
  // yellow star in the top-left (simplified; added for v-20261209-63)
  "Dem. Rep. Congo": ({ x, y, w, h: hh }) => {
    const d = hh * 0.22;
    return (
      <g>
        <rect x={x} y={y} width={w} height={hh} fill="#007fff" />
        <polygon points={`${x},${y + hh - d * 1.3} ${x + w - d * 1.3},${y} ${x + w},${y} ${x + w},${y + d * 1.3} ${x + d * 1.3},${y + hh} ${x},${y + hh}`} fill="#f7d618" />
        <polygon points={`${x},${y + hh - d * 0.8} ${x + w - d * 0.8},${y} ${x + w},${y} ${x + w},${y + d * 0.8} ${x + d * 0.8},${y + hh} ${x},${y + hh}`} fill="#ce1021" />
        {star(x + w * 0.17, y + hh * 0.25, hh * 0.15, "#f7d618")}
      </g>
    );
  },
  // Tanzania: green over blue split by a yellow-edged black band from bottom-left to top-right
  Tanzania: ({ x, y, w, h: hh }) => (
    <g>
      <polygon points={`${x},${y} ${x + w},${y} ${x},${y + hh}`} fill="#1eb53a" />
      <polygon points={`${x + w},${y} ${x + w},${y + hh} ${x},${y + hh}`} fill="#00a3dd" />
      <line x1={x} y1={y + hh} x2={x + w} y2={y} stroke="#fcd116" strokeWidth={hh * 0.42} />
      <line x1={x} y1={y + hh} x2={x + w} y2={y} stroke={K} strokeWidth={hh * 0.3} />
    </g>
  ),
  // the Alps (v-20261129-13)
  Slovenia: both(h([W, "#0000ff", "#ff0000"]), ({ x, y, w, h: hh }) => {
    const cx = x + w * 0.3, top = y + hh * 0.2, s = hh * 0.36;
    return (
      <g>
        <path d={`M${cx - s * 0.45},${top} L${cx + s * 0.45},${top} L${cx + s * 0.45},${top + s * 0.55} Q${cx},${top + s * 1.05} ${cx - s * 0.45},${top + s * 0.55} Z`} fill="#0000ff" stroke="#ff0000" strokeWidth={Math.max(1, s * 0.08)} />
        <path d={`M${cx - s * 0.35},${top + s * 0.6} L${cx - s * 0.12},${top + s * 0.25} L${cx},${top + s * 0.42} L${cx + s * 0.12},${top + s * 0.25} L${cx + s * 0.35},${top + s * 0.6} Z`} fill={W} />
      </g>
    );
  }),
  // the Mekong (v-20261129-12)
  Laos: both(h(["#ce1126", "#002868", "#ce1126"], [1, 2, 1]), ({ x, y, w, h: hh }) => <circle cx={x + w / 2} cy={y + hh / 2} r={hh * 0.2} fill={W} />),
  Cambodia: both(h(["#032ea1", "#e00025", "#032ea1"], [1, 2, 1]), ({ x, y, w, h: hh }) => {
    const cx = x + w / 2, by = y + hh * 0.66, s = hh * 0.16;
    return (
      <g fill={W} stroke={K} strokeWidth={Math.max(0.5, s * 0.06)}>
        <rect x={cx - s * 1.9} y={by - s * 0.5} width={s * 3.8} height={s * 0.5} />
        <path d={`M${cx - s * 1.5},${by - s * 0.5} L${cx - s * 1.3},${by - s * 1.4} L${cx - s * 1.1},${by - s * 0.5} Z`} />
        <path d={`M${cx - s * 0.4},${by - s * 0.5} L${cx},${by - s * 2.1} L${cx + s * 0.4},${by - s * 0.5} Z`} />
        <path d={`M${cx + s * 1.1},${by - s * 0.5} L${cx + s * 1.3},${by - s * 1.4} L${cx + s * 1.5},${by - s * 0.5} Z`} />
      </g>
    );
  }),
  // Central Asia and the Alps (v-20261129-11, the doubly landlocked countries)
  Mongolia: both(v(["#c4272f", "#015197", "#c4272f"]), ({ x, y, w, h: hh }) => (
    <g fill="#f9cf02">
      <circle cx={x + w / 6} cy={y + hh * 0.3} r={hh * 0.07} />
      <rect x={x + w / 6 - hh * 0.09} y={y + hh * 0.42} width={hh * 0.18} height={hh * 0.32} />
    </g>
  )),
  Liechtenstein: both(h(["#002b7f", "#ce1126"]), ({ x, y, w, h: hh }) => {
    const cx = x + w * 0.25, cy = y + hh * 0.25, s = hh * 0.14;
    return (
      <g fill="#ffd83d" stroke="#1d1a2b" strokeWidth={Math.max(1, s * 0.08)} strokeLinejoin="round">
        <path d={`M${cx - s * 1.1},${cy + s * 0.6} L${cx - s * 1.2},${cy - s * 0.5} L${cx - s * 0.55},${cy} L${cx},${cy - s * 0.85} L${cx + s * 0.55},${cy} L${cx + s * 1.2},${cy - s * 0.5} L${cx + s * 1.1},${cy + s * 0.6} Z`} />
        <circle cx={cx} cy={cy - s * 1.05} r={s * 0.22} />
      </g>
    );
  }),
  Uzbekistan: both(h(["#0099b5", "#ce1126", W, "#ce1126", "#1eb53a"], [10, 0.6, 8.8, 0.6, 10]), ({ x, y, w, h: hh }) => {
    const cx = x + w * 0.15, cy = y + hh * 0.17, r = hh * 0.12;
    return (
      <g>
        <circle cx={cx} cy={cy} r={r} fill={W} />
        <circle cx={cx + r * 0.38} cy={cy} r={r * 0.85} fill="#0099b5" />
        {Array.from({ length: 6 }, (_, i) => star(x + w * (0.28 + (i % 3) * 0.07), y + hh * (0.09 + Math.floor(i / 3) * 0.12), hh * 0.035, W, i))}
      </g>
    );
  }),
  Kazakhstan: both(h(["#00afca"]), ({ x, y, w, h: hh }) => (
    <g>
      <circle cx={x + w / 2} cy={y + hh * 0.45} r={hh * 0.17} fill="#fec50c" />
      <rect x={x + w * 0.05} y={y} width={w * 0.05} height={hh} fill="#fec50c" opacity={0.85} />
    </g>
  )),
  Kyrgyzstan: both(h(["#e8112d"]), ({ x, y, w, h: hh }) => (
    <g>
      <circle cx={x + w / 2} cy={y + hh / 2} r={hh * 0.3} fill="#ffef00" />
      <circle cx={x + w / 2} cy={y + hh / 2} r={hh * 0.16} fill="#e8112d" />
    </g>
  )),
  Tajikistan: both(h(["#cc0000", W, "#006600"], [2, 3, 2]), ({ x, y, w, h: hh }) => (
    <path d={`M${x + w * 0.44},${y + hh * 0.56} L${x + w * 0.44},${y + hh * 0.46} L${x + w * 0.47},${y + hh * 0.5} L${x + w * 0.5},${y + hh * 0.43} L${x + w * 0.53},${y + hh * 0.5} L${x + w * 0.56},${y + hh * 0.46} L${x + w * 0.56},${y + hh * 0.56} Z`} fill="#f8c300" />
  )),
  // Kiribati (v-20261203-12): red sky with the rising sun and a gold frigatebird, blue sea with white waves
  Kiribati: ({ x, y, w, h: hh }) => {
    const sy = y + hh * 0.5, sx = x + w / 2, r = hh * 0.2;
    const id = `ki${Math.round(x)}${Math.round(y)}${Math.round(w)}`;
    return (
      <g>
        <defs><clipPath id={id}><rect x={x} y={y} width={w} height={hh} /></clipPath></defs>
        <g clipPath={`url(#${id})`}>
          <rect x={x} y={y} width={w} height={hh} fill="#ce1126" />
          {Array.from({ length: 9 }).map((_, i) => {
            const a = Math.PI + (Math.PI * (i + 0.5)) / 9;
            return <path key={i} d={`M${sx},${sy} L${sx + Math.cos(a - 0.08) * r * 2},${sy + Math.sin(a - 0.08) * r * 2} L${sx + Math.cos(a + 0.08) * r * 2},${sy + Math.sin(a + 0.08) * r * 2} Z`} fill="#fcd116" />;
          })}
          <circle cx={sx} cy={sy} r={r} fill="#fcd116" />
          <path d={`M${sx - w * 0.2},${y + hh * 0.2} Q${sx - w * 0.08},${y + hh * 0.08} ${sx},${y + hh * 0.2} Q${sx + w * 0.08},${y + hh * 0.08} ${sx + w * 0.2},${y + hh * 0.2} Q${sx},${y + hh * 0.16} ${sx - w * 0.2},${y + hh * 0.2} Z`} fill="#fcd116" />
          <rect x={x} y={sy} width={w} height={hh / 2} fill="#003f87" />
          {[0.6, 0.75, 0.9].map((u) => <path key={u} d={`M${x},${y + hh * u} q${w / 12},${-hh * 0.05} ${w / 6},0 t${w / 6},0 t${w / 6},0 t${w / 6},0 t${w / 6},0 t${w / 6},0`} fill="none" stroke={W} strokeWidth={hh * 0.045} />)}
        </g>
      </g>
    );
  },
  Chile: ({ x, y, w, h: hh }) => (
    <g>
      <rect x={x} y={y} width={w} height={hh / 2} fill={W} />
      <rect x={x} y={y + hh / 2} width={w} height={hh / 2} fill="#d52b1e" />
      <rect x={x} y={y} width={w / 3} height={hh / 2} fill="#0039a6" />
      {star(x + w / 6, y + hh / 4, hh * 0.13, W)}
    </g>
  ),
  // Seychelles, Maldives, Nauru, St. Kitts and Nevis, Suriname (v-20261221-11): simplified, emblems left out
  // Seychelles: five bands fanning out from the lower hoist (blue, yellow, red, white, green)
  Seychelles: ({ x, y, w, h: hh }) => {
    const ox = x, oy = y + hh;
    return (
      <g>
        <rect x={x} y={y} width={w} height={hh} fill="#007a3d" />
        <polygon points={`${ox},${oy} ${x},${y} ${x + w / 3},${y}`} fill="#003f87" />
        <polygon points={`${ox},${oy} ${x + w / 3},${y} ${x + (2 * w) / 3},${y}`} fill="#fcd856" />
        <polygon points={`${ox},${oy} ${x + (2 * w) / 3},${y} ${x + w},${y} ${x + w},${y + hh / 3}`} fill="#d62828" />
        <polygon points={`${ox},${oy} ${x + w},${y + hh / 3} ${x + w},${y + (2 * hh) / 3}`} fill={W} />
      </g>
    );
  },
  // Maldives: red field, a green panel with a white crescent
  Maldives: ({ x, y, w, h: hh }) => {
    const cx = x + w / 2, cy = y + hh / 2, r = hh * 0.22;
    return (
      <g>
        <rect x={x} y={y} width={w} height={hh} fill="#d21034" />
        <rect x={x + w / 4} y={y + hh / 4} width={w / 2} height={hh / 2} fill="#007e3a" />
        <circle cx={cx + r * 0.1} cy={cy} r={r} fill={W} />
        <circle cx={cx + r * 0.45} cy={cy} r={r * 0.85} fill="#007e3a" />
      </g>
    );
  },
  // Nauru: blue field, a thin yellow line across the middle (the Equator), a white star below it at the hoist
  Nauru: ({ x, y, w, h: hh }) => {
    const sx = x + w * 0.22, sy = y + hh * 0.72, r = hh * 0.13;
    const pts = Array.from({ length: 24 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 12;
      const rr = i % 2 ? r * 0.5 : r;
      return `${(sx + rr * Math.cos(a)).toFixed(1)},${(sy + rr * Math.sin(a)).toFixed(1)}`;
    }).join(" ");
    return (
      <g>
        <rect x={x} y={y} width={w} height={hh} fill="#002b7f" />
        <rect x={x} y={y + hh * 0.46} width={w} height={hh * 0.08} fill="#ffc61e" />
        <polygon points={pts} fill={W} />
      </g>
    );
  },
  // St. Kitts and Nevis: green and red triangles split by a yellow-edged black diagonal band with two white stars
  "St. Kitts and Nevis": ({ x, y, w, h: hh }) => {
    const id = `kn${Math.round(x)}${Math.round(y)}${Math.round(w)}`;
    const t = hh * 0.36;
    return (
      <g>
        <defs><clipPath id={id}><rect x={x} y={y} width={w} height={hh} /></clipPath></defs>
        <g clipPath={`url(#${id})`}>
          <polygon points={`${x},${y} ${x + w},${y} ${x},${y + hh}`} fill="#009e49" />
          <polygon points={`${x + w},${y} ${x + w},${y + hh} ${x},${y + hh}`} fill="#ce1126" />
          <line x1={x - w * 0.05} y1={y + hh * 1.05} x2={x + w * 1.05} y2={y - hh * 0.05} stroke="#fcd116" strokeWidth={t * 1.45} />
          <line x1={x - w * 0.05} y1={y + hh * 1.05} x2={x + w * 1.05} y2={y - hh * 0.05} stroke={K} strokeWidth={t} />
          {star(x + w * 0.36, y + hh * 0.6, hh * 0.1, W)}
          {star(x + w * 0.64, y + hh * 0.4, hh * 0.1, W)}
        </g>
      </g>
    );
  },
  // Suriname: green, white, red (wide), white, green stripes, a yellow star in the red
  Suriname: both(h(["#377e3f", W, "#b40a2d", W, "#377e3f"], [2, 1, 4, 1, 2]), ({ x, y, w, h: hh }) => star(x + w / 2, y + hh / 2, hh * 0.17, "#ecc81d")),
  // added for L-20261225-11 (the island countries and Cuba)
  Cuba: both(h(["#002a8f", W, "#002a8f", W, "#002a8f"]), ({ x, y, w, h: hh }) => (
    <g><polygon points={`${x},${y} ${x + hh * 0.866},${y + hh / 2} ${x},${y + hh}`} fill="#cf142b" />{star(x + hh * 0.29, y + hh / 2, hh * 0.17, W)}</g>
  )),
  "Sri Lanka": ({ x, y, w, h: hh }) => (
    <g><rect x={x} y={y} width={w} height={hh} fill="#ffbe29" /><rect x={x + w * 0.05} y={y + hh * 0.08} width={w * 0.13} height={hh * 0.84} fill="#00534e" /><rect x={x + w * 0.18} y={y + hh * 0.08} width={w * 0.13} height={hh * 0.84} fill="#eb7400" />
      <rect x={x + w * 0.37} y={y + hh * 0.08} width={w * 0.58} height={hh * 0.84} fill="#8d153a" />
      <g fill="#ffbe29"><ellipse cx={x + w * 0.68} cy={y + hh * 0.52} rx={w * 0.13} ry={hh * 0.1} /><circle cx={x + w * 0.55} cy={y + hh * 0.38} r={hh * 0.11} />{[0.58, 0.64, 0.74, 0.79].map((q) => <rect key={q} x={x + w * q} y={y + hh * 0.55} width={w * 0.025} height={hh * 0.22} />)}<rect x={x + w * 0.46} y={y + hh * 0.22} width={w * 0.018} height={hh * 0.5} />
        <path d={`M${x + w * 0.8},${y + hh * 0.5} q${w * 0.09},${-hh * 0.1} ${w * 0.03},${-hh * 0.24}`} fill="none" stroke="#ffbe29" strokeWidth={hh * 0.04} /></g></g>
  ),
  Madagascar: ({ x, y, w, h: hh }) => (
    <g><rect x={x} y={y} width={w} height={hh} fill={W} /><rect x={x + w / 3} y={y} width={(w * 2) / 3} height={hh / 2} fill="#fc3d32" /><rect x={x + w / 3} y={y + hh / 2} width={(w * 2) / 3} height={hh / 2} fill="#007e3a" /></g>
  ),
  Barbados: both(v(["#00267f", "#ffc726", "#00267f"]), ({ x, y, w, h: hh }) => (
    <path d={`M${x + w / 2},${y + hh * 0.75} V${y + hh * 0.26} M${x + w * 0.41},${y + hh * 0.3} Q${x + w * 0.42},${y + hh * 0.56} ${x + w / 2},${y + hh * 0.56} Q${x + w * 0.58},${y + hh * 0.56} ${x + w * 0.59},${y + hh * 0.3}`} fill="none" stroke={K} strokeWidth={hh * 0.06} />
  )),
  Bahamas: both(h(["#00778b", "#ffc72c", "#00778b"]), ({ x, y, h: hh }) => <polygon points={`${x},${y} ${x + hh * 0.866},${y + hh / 2} ${x},${y + hh}`} fill={K} />),
  Haiti: both(h(["#00209f", "#d21034"]), ({ x, y, w, h: hh }) => (
    <g><rect x={x + w * 0.4} y={y + hh * 0.34} width={w * 0.2} height={hh * 0.32} fill={W} /><rect x={x + w * 0.49} y={y + hh * 0.44} width={w * 0.02} height={hh * 0.18} fill="#7a5130" /><ellipse cx={x + w / 2} cy={y + hh * 0.43} rx={w * 0.055} ry={hh * 0.05} fill="#016a16" /></g>
  )),
  "Dominican Rep.": ({ x, y, w, h: hh }) => (
    <g><rect x={x} y={y} width={w} height={hh} fill={W} />{[[0, 0, "#002d62"], [0.58, 0, "#ce1126"], [0, 0.62, "#ce1126"], [0.58, 0.62, "#002d62"]].map(([a, b, c]) => <rect key={`${a}${b}`} x={x + w * Number(a)} y={y + hh * Number(b)} width={w * 0.42} height={hh * 0.38} fill={String(c)} />)}<circle cx={x + w / 2} cy={y + hh / 2} r={hh * 0.07} fill="#016a16" /></g>
  ),
  Fiji: ({ x, y, w, h: hh }) => (
    <g><rect x={x} y={y} width={w} height={hh} fill="#68bfe5" />{union({ x, y, w: w / 2, h: hh / 2 })}<path d={`M${x + w * 0.65},${y + hh * 0.3} h${w * 0.2} v${hh * 0.28} q0,${hh * 0.12} ${-w * 0.1},${hh * 0.18} q${-w * 0.1},${-hh * 0.06} ${-w * 0.1},${-hh * 0.18} Z`} fill={W} stroke="#ce1126" strokeWidth={hh * 0.02} /><rect x={x + w * 0.65} y={y + hh * 0.3} width={w * 0.2} height={hh * 0.09} fill="#ce1126" /><rect x={x + w * 0.738} y={y + hh * 0.39} width={w * 0.024} height={hh * 0.33} fill="#ce1126" /><rect x={x + w * 0.65} y={y + hh * 0.51} width={w * 0.2} height={hh * 0.04} fill="#ce1126" /></g>
  ),
  Ecuador: both(h(["#ffdd00", "#034ea2", "#ed1c24"], [2, 1, 1]), ({ x, y, w, h: hh }) => <ellipse cx={x + w / 2} cy={y + hh * 0.47} rx={w * 0.09} ry={hh * 0.17} fill="#8fb9d6" stroke="#7a5130" strokeWidth={hh * 0.03} />),
  Philippines: both(h(["#0038a8", "#ce1126"]), ({ x, y, h: hh }) => (
    <g><polygon points={`${x},${y} ${x + hh * 0.866},${y + hh / 2} ${x},${y + hh}`} fill={W} /><circle cx={x + hh * 0.29} cy={y + hh / 2} r={hh * 0.1} fill="#fcd116" /></g>
  )),
};

/** Whether the table can draw this country's flag. */
export const hasFlag = (name: string): boolean => !!FLAGS[name];

/** A country's flag filling a box (stretched to it). Nothing for a country the table doesn't have.
 * `wave` (default on for a flag 120 px wide or more, never with `cover`): the cloth ripples gently from the hoist (left)
 * edge, which stays put, to the fly edge (at most 2.5 px, light and shade running along it), so a flag on a pole, a
 * sign or a hand is never a dead rectangle. `k` (0..1) unfurls it from the hoist side, rippling harder as it opens. */
export const FlagArt: React.FC<{ name: string; x?: number; y?: number; w: number; h: number; opacity?: number; cover?: boolean; wave?: boolean; k?: number }> = ({ name, x = 0, y = 0, w, h: hh, opacity = 1, cover = false, wave, k }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { t, fps } = useClock();
  const d = FLAGS[name];
  if (!d) return null;
  if (!cover) {
    const u = k === undefined ? 1 : Math.max(0, Math.min(1, k));
    if (u <= 0) return null;
    const unfurl = u < 1 ? `translate(${x} ${y + hh / 2}) scale(${u} ${0.85 + 0.15 * u}) translate(${-x} ${-(y + hh / 2)})` : undefined;
    const art = d({ x, y, w, h: hh });
    if (!(wave ?? w >= 120)) return <g opacity={opacity} transform={unfurl}>{art}</g>;
    // the cloth in vertical strips, each lifted on a travelling sine that grows from the hoist to the fly
    const N = Math.max(8, Math.min(16, Math.round(w / 14)));
    const A = Math.min(2.5, hh * 0.025) * (1 + (1 - u) * 2);
    let hs = 0;
    for (const ch of name) hs = (hs * 31 + ch.charCodeAt(0)) % 997;
    const ph = (hs / 997) * Math.PI * 2;
    const om = (Math.PI * 2 * t) / (fps * 1.8);
    const strips = Array.from({ length: N }, (_, i) => {
      const f = (i + 0.5) / N;
      const a = om - f * 3.2 + ph;
      const off = A * f * Math.sin(a);
      const lit = Math.cos(a) * f;
      const sx = x + (w * i) / N, sw = w / N + 0.6;
      return (
        <g key={i}>
          <clipPath id={`fw${uid}${i}`}><rect x={sx} y={y - 12} width={sw} height={hh + 24} /></clipPath>
          <g clipPath={`url(#fw${uid}${i})`}>
            <g transform={`translate(0 ${off.toFixed(2)})`}>{art}</g>
            <rect x={sx} y={y + off} width={sw} height={hh} fill={lit > 0 ? "#ffffff" : "#000000"} opacity={Math.abs(lit) * 0.1} />
          </g>
        </g>
      );
    });
    return <g opacity={opacity} transform={unfurl}>{strips}</g>;
  }
  // cover a box (a country's outline) at the flag's own 3:2 shape, centred, never stretched. A tall, thin
  // country (Chile) gets the flag turned a quarter so its long side runs along the country, as map videos
  // do; otherwise only one stripe would show
  const tall = w / hh < 0.6;
  const [bw, bh] = tall ? [hh, w] : [w, hh];
  // a very long country (Chile, Gambia) takes the flag stretched along it, so every stripe shows; others keep 3:2
  const long = bw / bh > 3;
  const fw = long ? bw : bw / bh > RATIO ? bw : bh * RATIO, fh = long ? bh : fw / RATIO;
  const cx = x + w / 2, cy = y + hh / 2;
  return (
    <g opacity={opacity} transform={tall ? `rotate(-90 ${cx} ${cy})` : undefined}>
      {d({ x: cx - fw / 2, y: cy - fh / 2, w: fw, h: fh })}
    </g>
  );
};

/** Flags are drawn 3:2 (most national flags are 3:2 or near it). */
export const RATIO = 1.5;

/** Every country the table can draw. */
export const FLAG_NAMES: string[] = Object.keys(FLAGS);

/** Flags of states that no longer exist, so not on the Natural Earth map (shown on a signer, a treaty, a
 * history beat; never a map fill). The flag test checks every other name against the map. */
export const HISTORIC_FLAGS: string[] = ["Soviet Union", "Federation of Malaya"];

/** Flags of unions and organisations, not countries, so not on the Natural Earth map (a planted flag, a lift, a
 * map fill standing in for a country that joins one, as in v-20261207-12). The flag test checks every other name
 * against the map. */
export const UNION_FLAGS: string[] = ["European Union"];

/** Flags of nations inside a country (Wales and Scotland, for v-20261223-12), so not countries on the Natural Earth
 * map: a sign, a sticker, a flag on a ship; never a map fill. The flag test checks every other name against the map. */
export const NATION_FLAGS: string[] = ["Wales", "Scotland"];
