// Shared pieces for "What if Russia's borders followed its forest instead?" (device: erase and redraw). The channel's
// vintage map with biomes painted over the land (simplified outlines of the taiga, the Sahara and the Amazon rainforest,
// masked to the land; their edges are gradual in reality, as the description says), the eraser and paint roller that
// redraw it, made-up flags for the new forest, desert and jungle countries, signs for the figures.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Ball, Block, Glow, INK, Limb, Txt } from "../../flat/kit";
import { WorldMap, countries, country, useAt, useMap, type Fill } from "../../flat/map";
import { FlagArt } from "../../flat/flags";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const FOREST = "#2f6b3a";
export const SAND = "#efc46a";
export const JUNGLE = "#4fb04a";

export const TAIGA_EU: LL[] = [[5, 60], [12, 58], [25, 57], [35, 56], [45, 56], [55, 55], [65, 56], [75, 55], [90, 52], [105, 50], [120, 50], [135, 48], [142, 50], [160, 55], [179, 62],
  [179, 70], [150, 71], [120, 72], [100, 72], [80, 70], [65, 68], [50, 67], [35, 69], [25, 70], [15, 69], [5, 63]];
export const TAIGA_NA: LL[] = [[-164, 62], [-160, 65], [-150, 67], [-140, 68], [-125, 68], [-110, 65], [-95, 60], [-85, 57], [-75, 58], [-65, 58], [-58, 53], [-60, 48], [-70, 47],
  [-80, 47], [-90, 49], [-100, 53], [-115, 54], [-125, 56], [-135, 58], [-150, 60]];
export const SAHARA: LL[] = [[-16, 20], [-14, 26], [-9, 29], [-2, 31], [5, 31], [11, 30], [18, 30.5], [25, 30.5], [32, 29], [34, 24], [37, 19], [33, 16], [25, 15], [16, 16], [8, 16],
  [0, 16], [-8, 16], [-14, 17]];
export const AMAZON: LL[] = [[-79, 0], [-77, 3], [-72, 4], [-67, 3], [-62, 4], [-57, 3], [-52, 2], [-50, -1], [-48, -3], [-47, -7], [-52, -11], [-58, -12], [-63, -13], [-67, -12],
  [-72, -11], [-75, -8], [-77, -4]];
export const NILE: LL[] = [[31.2, 30.6], [31.3, 27.5], [32.6, 25.7], [32.9, 24.0], [31.5, 21.8], [32.5, 19.0], [33.0, 16.5]];

export const NORTH: Frame = { center: [100, 62], scale: 330 };
export const RUSSIA_F: Frame = { center: [95, 62], scale: 420 };
export const WORLD: Frame = { center: [20, 25], scale: 210 };
export const AFRICA: Frame = { center: [12, 22], scale: 620 };
export const AMERICA_S: Frame = { center: [-62, -5], scale: 640 };

export const mix = (a: Frame, b: Frame, k: number): Frame => {
  const kk = Math.max(0, Math.min(1, k));
  let dl = b.center[0] - a.center[0];
  if (dl > 180) dl -= 360;
  if (dl < -180) dl += 360;
  return { center: [a.center[0] + dl * kk, a.center[1] + (b.center[1] - a.center[1]) * kk], scale: a.scale * Math.pow(b.scale / a.scale, kk) };
};

/** The map (`lon0` its central meridian: 140 keeps the northern forest whole from Norway to Canada). */
export const Map: React.FC<{ f: Frame; lon0?: number; colors?: Record<string, Fill>; political?: number; detail?: "110m" | "50m"; borders?: number; children?: React.ReactNode }> = ({ f, lon0 = 140, colors = {}, political = 0.35, detail = "110m", borders = 1, children }) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind="flat" lon0={lon0} look="vintage" political={political} detail={detail} colors={colors} hide={["Morocco", "W. Sahara"]} border={`rgba(74,50,24,${Math.max(0, Math.min(1, borders)).toFixed(3)})`}>
    <SeaTexture />
    <MoroccoWhole detail={detail} borders={borders} />
    {children}
  </WorldMap>
);

const useLand = (): string => {
  const { path } = useMap();
  return countries("110m").map((c) => path(c as never) ?? "").join(" ");
};

/** Morocco drawn whole as its own official map shows it (Western Sahara inside it, no line between them; the channel
 * profile: a disputed border follows the official map of a country the video shows, or is left out). */
const MoroccoWhole: React.FC<{ detail: "110m" | "50m"; borders: number }> = ({ detail, borders }) => {
  const { path } = useMap();
  const d = ["Morocco", "W. Sahara"].map((n) => { const c = country(n, detail); return c ? path(c as never) ?? "" : ""; }).join(" ");
  if (!d) return null;
  const ink = `rgba(74,50,24,${Math.max(0, Math.min(1, borders)).toFixed(3)})`;
  return (
    <g>
      <path d={d} fill="#e2c995" stroke={ink} strokeWidth={5} strokeLinejoin="round" />
      <path d={d} fill="#e2c995" stroke="#e2c995" strokeWidth={1.5} />
    </g>
  );
};

/** Wave crests drifting over the open sea (masked off the land). */
const SeaTexture: React.FC = () => {
  const t = useCurrentFrame();
  const land = useLand();
  const marks: React.ReactNode[] = [];
  for (let r = 0; r < 32; r++) {
    for (let c = 0; c < 17; c++) {
      const x = c * 66 + (r % 2) * 33 + ((t * 0.4) % 66) - 33, y = r * 62 + 10 + Math.sin((t + c * 13 + r * 7) / 18) * 3;
      marks.push(<path key={`${r}-${c}`} d={`M${x - 14},${y} q7,-7 14,0 t14,0`} />);
    }
  }
  return (
    <g>
      <defs><mask id="sea-tex14" maskUnits="userSpaceOnUse" x={-200} y={-200} width={1480} height={2320}>
        <rect x={-200} y={-200} width={1480} height={2320} fill="#fff" />
        <path d={land} fill="#000" stroke="#000" strokeWidth={10} />
      </mask></defs>
      <g mask="url(#sea-tex14)" fill="none" stroke="#e8f4f2" strokeWidth={6} strokeLinecap="round" opacity={0.55}>{marks}</g>
    </g>
  );
};

/** A biome painted over the land: `ring` ([lon, lat]) masked to land, brushed in from `from` as `k` goes 0..1; `glow`
 * lights its edge; `texture` draws its marks (pines, dunes, leaves) over it. */
export const Biome: React.FC<{ id: string; ring: LL[]; color: string; k: number; from?: LL; glow?: number; texture?: "pine" | "dune" | "leaf"; t?: number; lift?: number }> = ({ id, ring, color, k, from, glow = 0, texture, t = 0, lift = 0 }) => {
  const at = useAt();
  const land = useLand();
  if (k <= 0) return null;
  const pts = ring.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  if (pts.length < 3) return null;
  const d = `M${pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L")} Z`;
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const c = from ? at(from) : null;
  const cx = c ? c[0] : (x0 + x1) / 2, cy = c ? c[1] : (y0 + y1) / 2;
  const R = Math.hypot(Math.max(cx - x0, x1 - cx), Math.max(cy - y0, y1 - cy)) * 1.1 * Math.min(1, k);
  const marks: React.ReactNode[] = [];
  if (texture) {
    const step = 46;
    for (let y = y0 + 20; y < y1; y += step) {
      for (let x = x0 + ((y / step) % 2) * 23; x < x1; x += step) {
        const sw = Math.sin(t / 14 + x * 0.05) * 2;
        if (texture === "pine") marks.push(<path key={`${x}-${y}`} d={`M${x + sw},${y - 16} L${x + 9},${y + 6} L${x - 9},${y + 6} Z`} fill="#1f4f2a" />);
        else if (texture === "dune") marks.push(<path key={`${x}-${y}`} d={`M${x - 16},${y} q8,-8 16,0 t16,0`} stroke="#d39a3a" strokeWidth={4} fill="none" />);
        else marks.push(<ellipse key={`${x}-${y}`} cx={x} cy={y} rx={9} ry={5} fill="#2f8a33" transform={`rotate(${30 + sw * 10} ${x} ${y})`} />);
      }
    }
  }
  return (
    <g transform={lift ? `translate(0,${-14 * lift})` : undefined}>
      <defs>
        <clipPath id={`b-${id}`}><path d={d} /></clipPath>
        <clipPath id={`br-${id}`}><circle cx={cx} cy={cy} r={R} /></clipPath>
        <mask id={`bl-${id}`} maskUnits="userSpaceOnUse" x={-400} y={-400} width={1880} height={2720}><path d={land} fill="#fff" /></mask>
      </defs>
      {lift > 0 && <path d={d} fill="#000" opacity={0.25 * lift} transform="translate(10,22)" mask={`url(#bl-${id})`} />}
      <g mask={`url(#bl-${id})`}>
        <g clipPath={`url(#br-${id})`}>
          <g clipPath={`url(#b-${id})`}>
            <rect x={x0 - 10} y={y0 - 10} width={x1 - x0 + 20} height={y1 - y0 + 20} fill={color} />
            {marks}
          </g>
        </g>
      </g>
      {glow > 0 && <path d={d} fill="none" stroke="#fff3b0" strokeWidth={8} opacity={glow} mask={`url(#bl-${id})`} />}
    </g>
  );
};

/** Renders `draw(x, y)` at a [lon, lat]. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** The flags of the new countries (made up for the what-if): the forest's pine, the desert's sun, the jungle's leaf. */
const NewFlag: React.FC<{ kind: "forest" | "desert" | "jungle"; x: number; y: number; w: number; h: number }> = ({ kind, x, y, w, h }) => {
  if (kind === "forest") return (
    <g><rect x={x} y={y} width={w} height={h} fill={FOREST} stroke={INK} strokeWidth={2} />
      <path d={`M${x + w / 2},${y + h * 0.12} L${x + w * 0.68},${y + h * 0.78} L${x + w * 0.32},${y + h * 0.78} Z`} fill="#bfe3a0" />
      <rect x={x + w * 0.47} y={y + h * 0.78} width={w * 0.06} height={h * 0.12} fill="#bfe3a0" /></g>
  );
  if (kind === "desert") return (
    <g><rect x={x} y={y} width={w} height={h} fill={SAND} stroke={INK} strokeWidth={2} />
      <circle cx={x + w / 2} cy={y + h * 0.42} r={h * 0.2} fill="#e8553c" />
      <path d={`M${x},${y + h * 0.8} q${w / 4},${-h * 0.18} ${w / 2},0 t${w / 2},0 L${x + w},${y + h} L${x},${y + h} Z`} fill="#d39a3a" /></g>
  );
  return (
    <g><rect x={x} y={y} width={w} height={h} fill={JUNGLE} stroke={INK} strokeWidth={2} />
      <ellipse cx={x + w / 2} cy={y + h / 2} rx={w * 0.24} ry={h * 0.2} fill="#f2d14a" transform={`rotate(-30 ${x + w / 2} ${y + h / 2})`} />
      <path d={`M${x + w * 0.32},${y + h * 0.66} L${x + w * 0.68},${y + h * 0.34}`} stroke="#2f6b3a" strokeWidth={3} /></g>
  );
};

/** A flag on a pole (a Natural Earth name, or one of the new countries), waving with `t`. */
export const Pole: React.FC<{ x: number; y: number; flag: string; k: number; t: number; s?: number }> = ({ x, y, flag, k, t, s = 1 }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${Math.min(1, k) * s})`}>
      <Limb a={[0, 0]} b={[0, -160]} w={7} color="#6b4a2a" sw={2} />
      <g transform={`translate(4,-150) skewY(${3 * Math.sin(t / 7)})`}>
        {flag === "forest" || flag === "desert" || flag === "jungle" ? <NewFlag kind={flag} x={0} y={0} w={96} h={64} /> : <FlagArt name={flag} x={0} y={0} w={96} h={64} />}
      </g>
    </g>
  );
};

/** A wooden sign on two posts with a label and a big figure. */
export const Sign: React.FC<{ x: number; y: number; label: string; value: string; k: number; pulse?: number; w?: number }> = ({ x, y, label, value, k, pulse = 0, w = 480 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k) * (1 + 0.08 * pulse);
  return (
    <g transform={`translate(${x},${y - (1 - Math.min(1, k)) * 60}) scale(${q})`} opacity={Math.min(1, k * 2)}>
      <Limb a={[-w * 0.3, -150]} b={[-w * 0.3, -230]} w={6} color="#6b4a2a" sw={2} />
      <Limb a={[w * 0.3, -150]} b={[w * 0.3, -230]} w={6} color="#6b4a2a" sw={2} />
      <Block x={-w / 2} y={-150} w={w} h={190} fill="#f4e6c4" r={16} />
      <Txt x={0} y={-100} size={44} fill="#7a5a32" weight={800}>{label}</Txt>
      <Txt x={0} y={5} size={92} fill="#3a2a1a" weight={900}>{value}</Txt>
    </g>
  );
};

/** A pink eraser, rubbing (it wobbles with `t`). */
export const Eraser: React.FC<{ x: number; y: number; s: number; k: number; t: number }> = ({ x, y, s, k, t }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x + Math.sin(t / 2) * 8},${y}) rotate(-25) scale(${Math.min(1, k) * s / 100})`}>
      <Block x={-70} y={-34} w={140} h={68} fill="#f29ab0" r={12} />
      <rect x={-70} y={-34} width={50} height={68} rx={10} fill="#5b97d6" stroke={INK} strokeWidth={4} />
      {[0, 1, 2].map((i) => <circle key={i} cx={-90 - i * 14} cy={30 + (i % 2) * 10} r={5} fill="#f29ab0" opacity={0.7} />)}
    </g>
  );
};

/** A paint roller trailing `color`. */
export const Roller: React.FC<{ x: number; y: number; s: number; k: number; color: string }> = ({ x, y, s, k, color }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${Math.min(1, k) * s / 100})`}>
      <Limb a={[0, 30]} b={[40, 110]} w={10} color="#8a6a3a" sw={3} />
      <rect x={-80} y={-30} width={160} height={60} rx={28} fill={color} stroke={INK} strokeWidth={5} />
      <Limb a={[0, -30]} b={[0, 30]} w={4} color="#cfcfcf" sw={2} />
    </g>
  );
};

/** A crown, popping in with `k`. */
export const Crown: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${Math.min(1.1, k)})`}>
      <Glow x={0} y={-s * 0.3} r={s * 0.9} color="#ffe08a" o={0.4} />
      <path d={`M${-s * 0.5},0 L${-s * 0.5},${-s * 0.55} L${-s * 0.25},${-s * 0.3} L0,${-s * 0.7} L${s * 0.25},${-s * 0.3} L${s * 0.5},${-s * 0.55} L${s * 0.5},0 Z`} fill="#f2b134" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};

/** A question mark ball. */
export const QMark: React.FC<{ x: number; y: number; size: number; k: number; t: number }> = ({ x, y, size, k, t }) => {
  if (k <= 0) return null;
  const s = Math.min(1.1, k) * (1 + 0.04 * Math.sin(t / 6));
  return (
    <g transform={`translate(${x},${y + Math.sin(t / 9) * 6}) scale(${s})`}>
      <Ball x={0} y={0} r={size * 0.6} fill="#f2b134" />
      <Txt x={0} y={size * 0.2} size={size * 0.75} fill="#3a2a1a" weight={900}>?</Txt>
    </g>
  );
};

/** A pine tree popping up with `k`. */
export const Pine: React.FC<{ x: number; y: number; s: number; k: number; t: number }> = ({ x, y, s, k, t }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x},${y}) scale(${q}) rotate(${Math.sin(t / 15 + x) * 2})`}>
      <rect x={-s * 0.06} y={-s * 0.15} width={s * 0.12} height={s * 0.2} fill="#7a4a2a" stroke={INK} strokeWidth={2} />
      <path d={`M0,${-s} L${s * 0.35},${-s * 0.45} L${s * 0.2},${-s * 0.45} L${s * 0.42},${-s * 0.12} L${-s * 0.42},${-s * 0.12} L${-s * 0.2},${-s * 0.45} L${-s * 0.35},${-s * 0.45} Z`} fill="#2f6b3a" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
};

/** A little house (the viewer's new home). */
export const House: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${Math.min(1, k) * s / 100})`}>
      <Block x={-40} y={-40} w={80} h={60} fill="#f4e6c4" r={4} />
      <path d="M-52,-38 L0,-80 L52,-38 Z" fill="#c0563a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <rect x={-10} y={-10} width={20} height={30} fill="#7a4a2a" stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** A Nile sailing boat (felucca), pointing along `angle`. */
export const Felucca: React.FC<{ x: number; y: number; s: number; angle?: number }> = ({ x, y, s, angle = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s / 100})`}>
    <path d="M-40,0 L40,0 L28,16 L-30,16 Z" fill="#a8763e" stroke={INK} strokeWidth={4} transform={`rotate(${angle * 0.1})`} />
    <Limb a={[0, 0]} b={[0, -70]} w={4} color="#6b4a2a" sw={2} />
    <path d="M2,-70 L40,-10 L2,-10 Z" fill="#f4f4f4" stroke={INK} strokeWidth={3} />
  </g>
);

/** A pin with a "you are here" dot. */
export const HerePin: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -100;
  return (
    <g transform={`translate(${x},${y + drop})`}>
      <path d="M0,0 C-30,-40 -30,-80 0,-80 C30,-80 30,-40 0,0 Z" fill="#e8453c" stroke={INK} strokeWidth={4} />
      <circle cx={0} cy={-55} r={12} fill="#fff" />
    </g>
  );
};
export default Map;
