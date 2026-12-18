// Shared pieces for v-20261218-12 ("The Pope's country once crossed Italy. What shrank it?", device: paint and wrap). A flat
// vintage map of Italy; the Papal States (simplified, as before 1860), the patch round Rome left in 1860, Vatican City's
// border, the Tiber; small soldiers, the Pope, a treaty paper and the Vatican's walls.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Glow, INK } from "../../flat/kit";
import { WorldMap, useAt, type Fill } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { Char } from "../../flat/cast";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const SEA = "#6aa5b3";
export const RED = "#e8453c";
export const GOLD = "#ffd84a";

export const mix = (a: Frame, b: Frame, k: number): Frame => {
  const q0 = Math.max(0, Math.min(1, k));
  const q = q0 * q0 * (3 - 2 * q0);
  return {
    center: [a.center[0] + (b.center[0] - a.center[0]) * q, a.center[1] + (b.center[1] - a.center[1]) * q],
    scale: a.scale * Math.pow(b.scale / a.scale, q),
  };
};

/** Wave crests drifting on the sea. */
export const SeaMarks: React.FC<{ o?: number }> = ({ o = 0.3 }) => {
  const t = useCurrentFrame();
  const marks: React.ReactNode[] = [];
  for (let r = 0; r < 34; r++) for (let c = 0; c < 18; c++) {
    const x = c * 66 + (r % 2) * 33 + ((t * 0.4) % 66) - 50, y = r * 62 - 40 + Math.sin((t + c * 13 + r * 7) / 18) * 3;
    marks.push(<path key={`${r}-${c}`} d={`M${x - 14},${y} q7,-7 14,0 t14,0`} />);
  }
  return <g fill="none" stroke="#e8f4f2" strokeWidth={6} strokeLinecap="round" opacity={o}>{marks}</g>;
};

/** The vintage flat map framed at `f`. */
export const Map: React.FC<{ f: Frame; colors?: Record<string, Fill>; marks?: number; children?: React.ReactNode }> = ({ f, colors = {}, marks = 0.3, children }) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind="flat" look="vintage" political={0.35} sea={SEA}
    detail={f.scale > 1400 ? "50m" : "110m"} colors={colors}>
    {marks > 0 ? <SeaMarks o={marks} /> : null}
    {children}
  </WorldMap>
);

/** China (and others) in their flags. */
export const flagged = (name: string, fill: string, o: Partial<Fill> = {}): Record<string, Fill> => ({ [name]: { fill, k: 1, flag: name, ...o } });

/** Renders `draw(x, y)` at a [lon, lat]. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

const pathOf = (xy: [number, number][]) => xy.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

/** Screen points of a [lon, lat] line, and the point `k` of the way along it. */
export const useLine = (via: LL[]): { xy: [number, number][]; at: (k: number) => [number, number]; d: string } => {
  const at = useAt();
  const xy = via.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  const seg = xy.slice(1).map((p, i) => Math.hypot(p[0] - xy[i]![0], p[1] - xy[i]![1]));
  const len = seg.reduce((a, b) => a + b, 0);
  const point = (k: number): [number, number] => {
    if (xy.length === 0) return [540, 960];
    let rest = Math.max(0, Math.min(1, k)) * len;
    for (let i = 0; i < seg.length; i++) {
      const l = seg[i]!;
      if (rest <= l) { const q = l > 0 ? rest / l : 0; return [xy[i]![0] + (xy[i + 1]![0] - xy[i]![0]) * q, xy[i]![1] + (xy[i + 1]![1] - xy[i]![1]) * q]; }
      rest -= l;
    }
    return xy[xy.length - 1]!;
  };
  return { xy, at: point, d: xy.length > 1 ? pathOf(xy) : "" };
};

/** A border line on the map through `via`, drawn up to `k` (from `from`), with a glowing head while it draws. */
export const Line: React.FC<{ via: LL[]; k?: number; from?: number; color?: string; width?: number; glow?: number; head?: boolean; dash?: string; o?: number }> = ({
  via, k = 1, from = 0, color = RED, width = 12, glow = 0, head = false, dash, o = 1,
}) => {
  const L = useLine(via);
  if (k <= from || o <= 0 || !L.d) return null;
  const kk = Math.min(1, k), a = Math.max(0, from);
  const arr = `0 ${a} ${kk - a} 2`;
  const [hx, hy] = L.at(kk);
  return (
    <g opacity={o}>
      {glow > 0 ? <path d={L.d} fill="none" stroke="#ffd0c0" strokeWidth={width * 3.2} opacity={0.45 * glow} pathLength={1} strokeDasharray={arr} strokeLinecap="round" strokeLinejoin="round" /> : null}
      <path d={L.d} fill="none" stroke={INK} strokeWidth={width + 7} pathLength={1} strokeDasharray={arr} strokeLinecap="round" strokeLinejoin="round" />
      <path d={L.d} fill="none" stroke={color} strokeWidth={width} pathLength={dash ? undefined : 1} strokeDasharray={dash ?? arr} strokeLinecap="round" strokeLinejoin="round" />
      {head && kk < 1 ? <g><Glow x={hx} y={hy} r={width * 3.4} color="#ffe2b0" o={0.9} /><circle cx={hx} cy={hy} r={width * 0.9} fill="#ffffff" stroke={INK} strokeWidth={3} /></g> : null}
    </g>
  );
};

/** A question mark dropping onto (x, y). */
export const QMark: React.FC<{ x: number; y: number; k: number; t: number; size?: number }> = ({ x, y, k, t, size = 200 }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -300;
  return (
    <g transform={`translate(0 ${drop + Math.sin(t / 9) * 8})`} opacity={Math.min(1, k * 2)}>
      <text x={x + 7} y={y + 9} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill="#1b1b2a" opacity={0.35}>?</text>
      <text x={x} y={y} fontFamily="Poppins" fontWeight={900} fontSize={size} textAnchor="middle" fill={GOLD} stroke="#1b1b2a" strokeWidth={8}>?</text>
    </g>
  );
};

/** A speech bubble with a few dots at (x, y), popping with `k`. */
export const Bubble: React.FC<{ x: number; y: number; k?: number; s?: number; t?: number }> = ({ x, y, k = 1, s = 1, t = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1.08, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * q})`}>
      <path d="M-110,-70 h220 a30,30 0 0 1 30,30 v80 a30,30 0 0 1 -30,30 h-140 l-40,40 l6,-40 h-46 a30,30 0 0 1 -30,-30 v-80 a30,30 0 0 1 30,-30 z" fill="#ffffff" stroke={INK} strokeWidth={6} />
      {[-60, 0, 60].map((cx, i) => <circle key={cx} cx={cx} cy={-Math.max(0, Math.sin(t / 4 - i * 0.9)) * 14} r={16} fill="#1b1b2a" />)}
    </g>
  );
};


export const PAPAL_Y = "#ffe000";
/** The Papal States before 1860 (simplified): Romagna, the Marche, Umbria and Lazio. */
export const PAPAL: LL[] = [[11.45, 44.9], [12.3, 44.95], [12.4, 44.5], [12.7, 44.05], [13.6, 43.6], [13.9, 42.9], [13.4, 42.6], [13.15, 42.25],
  [13.6, 41.8], [13.35, 41.3], [12.9, 41.4], [12.3, 41.7], [11.8, 42.05], [11.45, 42.4], [11.85, 42.8], [12.05, 43.3], [12.25, 43.6], [11.7, 44.1], [11.2, 44.25]];
// the band's two edges with Italy: its north-west edge (Tuscany side) and its south-east edge (Naples side), sea to sea
export const EDGE_N: LL[] = [PAPAL[1]!, PAPAL[0]!, ...PAPAL.slice(13).reverse()];
export const EDGE_S: LL[] = PAPAL.slice(5, 10);
/** What the Pope kept after 1860: Rome and the land round it (Lazio, simplified). */
export const LAZIO: LL[] = [[11.45, 42.4], [11.8, 42.8], [12.1, 42.65], [12.6, 42.6], [13.2, 42.3], [13.6, 41.8], [13.35, 41.3], [12.9, 41.4], [12.3, 41.7], [11.8, 42.05]];
/** Vatican City's border (simplified). */
export const VATICAN: LL[] = [[12.4458, 41.9025], [12.4472, 41.9052], [12.4495, 41.9068], [12.4535, 41.9072], [12.4560, 41.9050], [12.4581, 41.9019],
  [12.4542, 41.9002], [12.4500, 41.9008], [12.4458, 41.9025]];
export const ROME: LL = [12.4964, 41.9028];
export const BOLOGNA: LL = [11.34, 44.49];
export const TURIN: LL = [7.69, 45.07];
export const PORTA_PIA: LL = [12.5009, 41.9097];
export const STPETER: LL = [12.4534, 41.9022];
export const TIBER: LL[] = [[12.49, 41.96], [12.475, 41.93], [12.468, 41.915], [12.463, 41.905], [12.466, 41.897], [12.473, 41.89], [12.478, 41.885], [12.472, 41.875], [12.465, 41.86]];

/** A filled area on the map (a ring of [lon, lat]), painted in by `k`, with an ink edge. */
export const Area: React.FC<{ ring: LL[]; fill: string; k?: number; o?: number; stroke?: string; sw?: number; glow?: number }> = ({ ring, fill, k = 1, o = 1, stroke = INK, sw = 5, glow = 0 }) => {
  const L = useLine(ring);
  if (k <= 0 || o <= 0 || !L.d) return null;
  const xs = L.xy.map((p) => p[0]), ys = L.xy.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const q = Math.min(1, k);
  return (
    <g opacity={o} transform={`translate(${cx} ${cy}) scale(${0.85 + 0.15 * q}) translate(${-cx} ${-cy})`}>
      {glow > 0 ? <path d={L.d + " Z"} fill="none" stroke="#fff6c8" strokeWidth={sw * 5} opacity={0.5 * glow} strokeLinejoin="round" /> : null}
      <path d={L.d + " Z"} fill={fill} opacity={q} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
    </g>
  );
};

/** The Papal flag on a pole planted at (x, y). */
export const PapalFlag: React.FC<{ x: number; y: number; k?: number; s?: number; t: number; name?: string }> = ({ x, y, k = 1, s = 1, t, name = "Vatican" }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -180;
  const pole = 200 * s, fw = 130 * s, fh = 88 * s, wav = Math.sin(t / 6) * 3;
  return (
    <g transform={`translate(0 ${drop})`} opacity={Math.min(1, k * 2)}>
      <ellipse cx={x} cy={y + 4} rx={22 * s} ry={7 * s} fill={INK} opacity={0.3} />
      <line x1={x} y1={y} x2={x} y2={y - pole} stroke={INK} strokeWidth={10 * s} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x} y2={y - pole} stroke="#8a5a2b" strokeWidth={5 * s} strokeLinecap="round" />
      <g transform={`translate(${x + 3} ${y - pole + wav}) skewY(${wav})`}>
        <rect x={-2} y={-2} width={fw + 4} height={fh + 4} fill={INK} />
        <FlagArt name={name} x={0} y={0} w={fw} h={fh} />
      </g>
    </g>
  );
};

/** A row of small soldiers in `coat`, marching by `walk` (0..1 along from x0 to x1). */
export const Troop: React.FC<{ x0: number; x1: number; y: number; n?: number; walk: number; coat: string; t: number; s?: number; k?: number }> = ({ x0, x1, y, n = 5, walk, coat, t, s = 70, k = 1 }) => {
  if (k <= 0) return null;
  return (
    <g opacity={Math.min(1, k * 2)}>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + (x1 - x0) * walk + i * s * 0.75 * Math.sign(x1 - x0 || 1) * -1;
        const step = Math.sin(t / 4 + i) * 18;
        return <Char key={i} x={x} y={y + Math.abs(Math.sin(t / 4 + i)) * -4} s={s} top={coat} pants="#2c3550" hair="cap" hat={coat} face="neutral" armL={[200 + step, -70]} armR={[-20 - step, -70]} />;
      })}
    </g>
  );
};

/** The Pope as a small figure in white with a white skullcap. */
export const Pope: React.FC<{ x: number; y: number; s?: number; k?: number; back?: boolean; face?: "neutral" | "sad" | "happy" | "worried"; armR?: [number, number] }> = ({ x, y, s = 150, k = 1, back = false, face = "neutral", armR }) => {
  if (k <= 0) return null;
  return <g opacity={Math.min(1, k * 2)}><Char x={x} y={y} s={s * Math.min(1, 0.6 + 0.4 * k)} top="#f4f1e8" pants="#f4f1e8" outfit="kurta" hair="cap" hat="#f4f1e8" face={face} back={back} armR={armR} /></g>;
};

/** A treaty paper with a seal and a signature written on by `sign` 0..1; `year` from params. */
export const Treaty: React.FC<{ x: number; y: number; k?: number; sign?: number; year: string; s?: number }> = ({ x, y, k = 1, sign = 0, year, s = 1 }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -240;
  return (
    <g transform={`translate(${x} ${y + drop}) scale(${s}) rotate(-4)`} opacity={Math.min(1, k * 2)}>
      <rect x={-180} y={-230} width={360} height={460} rx={10} fill="#f6ecd2" stroke={INK} strokeWidth={6} />
      <text x={0} y={-150} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={58} fill={INK}>TREATY</text>
      <text x={0} y={-90} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={56} fill="#a33a2a">{year}</text>
      {[-30, 0, 30, 60].map((yy) => <line key={yy} x1={-130} y1={yy} x2={130} y2={yy} stroke="#b8a888" strokeWidth={5} />)}
      <path d="M-120,150 c20,-30 40,20 60,-10 s30,20 50,-5 s30,15 60,-10" fill="none" stroke="#1b2a6b" strokeWidth={6} pathLength={1} strokeDasharray={`${Math.min(1, sign)} 1`} strokeLinecap="round" />
      <circle cx={120} cy={170} r={32} fill="#b0302a" stroke={INK} strokeWidth={4} opacity={sign > 0.9 ? 1 : 0} />
    </g>
  );
};

/** St Peter's dome rising by `k` at (x, y) ground. */
export const Dome: React.FC<{ x: number; y: number; s?: number; k?: number }> = ({ x, y, s = 1, k = 1 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * q})`}>
      <rect x={-130} y={-70} width={260} height={70} fill="#e8dcc0" stroke={INK} strokeWidth={5} />
      {[-100, -60, -20, 20, 60, 100].map((cx) => <rect key={cx} x={cx - 8} y={-64} width={16} height={60} fill="#cdbf9e" />)}
      <rect x={-70} y={-110} width={140} height={42} fill="#e8dcc0" stroke={INK} strokeWidth={5} />
      <path d="M-70,-110 Q-70,-210 0,-215 Q70,-210 70,-110 Z" fill="#9db7c4" stroke={INK} strokeWidth={5} />
      <rect x={-10} y={-245} width={20} height={32} fill="#e8dcc0" stroke={INK} strokeWidth={4} />
      <line x1={0} y1={-245} x2={0} y2={-268} stroke={INK} strokeWidth={5} /><line x1={-9} y1={-258} x2={9} y2={-258} stroke={INK} strokeWidth={5} />
    </g>
  );
};

/** Rome's rooftops seen from above: a pale stone ground with calm city blocks (each a ring of roofs round a courtyard),
 * seeded, kept off the river and off `avoid` rings. Low contrast so the story's things read on top of it. */
export const CityBlocks: React.FC<{ box: [number, number, number, number]; step: number; avoid?: LL[][]; o?: number; seed?: string; ground?: string }> = ({ box, step: step0, avoid = [], o = 1, seed = "rome", ground = "#e9dcc0" }) => {
  const at = useAt();
  // a fixed lattice in degrees (cells keyed by index) so blocks stay put and scale with the map while the camera moves
  const step = step0;
  const [lon0, lat0, lon1, lat1] = box;
  const polys = avoid.map((r) => r.map((q) => at(q)).filter((q): q is [number, number] => !!q));
  const inside = (x: number, y: number, poly: [number, number][]) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i]!, [xj, yj] = poly[j]!;
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi || 1e-9) + xi) c = !c;
    }
    return c;
  };
  const near = (x: number, y: number, poly: [number, number][], d: number) => inside(x, y, poly) || inside(x + d, y, poly) || inside(x - d, y, poly) || inside(x, y + d, poly) || inside(x, y - d, poly);
  let s0 = 0;
  for (const ch of seed) s0 = (s0 * 31 + ch.charCodeAt(0)) % 9973;
  let s = 0;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const out: React.ReactNode[] = [];
  const roofs = ["#dcae8e", "#d6a283", "#e2b896", "#cf9b7c", "#dfb08f"];
  const i0 = Math.floor(lat0 / step) - 1, i1 = Math.ceil(lat1 / step) + 1, j0 = Math.floor(lon0 / step) - 1, j1 = Math.ceil(lon1 / step) + 1;
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const lat = i * step, lon = j * step;
    s = Math.abs((i * 73856093) ^ (j * 19349663) ^ s0) % 233280;
    rnd(); rnd();
    const xy = at([lon + (rnd() - 0.5) * step * 0.15, lat + (rnd() - 0.5) * step * 0.15]);
    const nx = at([lon + step, lat]);
    const px = xy && nx ? Math.abs(nx[0] - xy[0]) : 120;
    const w = px * (0.62 + rnd() * 0.2), hh = px * 1.34 * (0.5 + rnd() * 0.2), c = roofs[Math.floor(rnd() * roofs.length)]!, yard = rnd();
    if (!xy || px < 6 || xy[0] < -px - 40 || xy[0] > 1120 + px || xy[1] < -px - 40 || xy[1] > 1960 + px) continue;
    if (polys.some((pl) => pl.length > 2 && near(xy[0], xy[1], pl, px * 0.4))) continue;
    out.push(
      <g key={`${i}-${j}`}>
        <rect x={xy[0] - w / 2 + 6} y={xy[1] - hh / 2 + 8} width={w} height={hh} rx={6} fill="#8a7458" opacity={0.18} />
        <rect x={xy[0] - w / 2} y={xy[1] - hh / 2} width={w} height={hh} rx={6} fill={c} stroke="#9c7a5c" strokeWidth={3} />
        {yard > 0.35 ? <rect x={xy[0] - w * 0.22} y={xy[1] - hh * 0.2} width={w * 0.44} height={hh * 0.4} rx={4} fill={ground} stroke="#b89a7a" strokeWidth={2} /> : <line x1={xy[0] - w / 2} y1={xy[1]} x2={xy[0] + w / 2} y2={xy[1]} stroke="#9c7a5c" strokeWidth={2} opacity={0.6} />}
      </g>,
    );
  }
  return <g opacity={o}><rect x={-200} y={-200} width={1480} height={2320} fill={ground} />{out}</g>;
};

/** A city-block lattice step (degrees) that puts a block about `px` pixels apart at map scale `scale`. */
export const cityStep = (scale: number, px = 150) => (px / scale) * 57.2958;

const props = { Map, On, Line, Area, PapalFlag, Troop, Pope, Treaty, Dome, QMark, Bubble, mix };
export default props;
