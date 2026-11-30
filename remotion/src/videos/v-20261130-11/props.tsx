// Shared pieces for "Why was Italy once seven countries?" (device: timeline). The channel's vintage map of Italy,
// the seven states of 1859 drawn as simplified regions clipped to Italy's outline (Piedmont-Sardinia, Austria's
// Lombardy-Venetia, Parma, Modena, Tuscany, the Papal States, the Two Sicilies), which turn Piedmont blue in the
// order they joined, Italy's flag that fills the boot, a year sign, and small figures on their spots.
import React from "react";
import { Ball, Block, Glow, INK, Limb, STROKE, Txt } from "../../flat/kit";
import { WorldMap, country, useAt, useMap, type Fill } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { Char } from "../../flat/cast";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const SEA = "#5f9fae";
export const BLUE = "#3f6fb5";
export const RED = "#c8102e";

export const TURIN: LL = [7.69, 45.07];
export const MILAN: LL = [9.19, 45.46];
export const VENICE: LL = [12.33, 45.44];
export const PARMA: LL = [10.33, 44.8];
export const MODENA: LL = [10.93, 44.65];
export const FLORENCE: LL = [11.25, 43.77];
export const BOLOGNA: LL = [11.34, 44.49];
export const ROME: LL = [12.5, 41.9];
export const NAPLES: LL = [14.27, 40.85];
export const MARSALA: LL = [12.44, 37.8];
export const TEANO: LL = [14.07, 41.25];
export const SAN_MARINO: LL = [12.45, 43.94];
export const CAGLIARI: LL = [9.11, 39.22];

export type StateId = "piedmont" | "sardinia" | "austria" | "parma" | "modena" | "tuscany" | "romagna" | "papal" | "south";

/** The states of 1859, simplified (maps simplified, as the description says), each a ring that runs out into the
 * sea and is clipped to Italy's outline. Romagna is the Pope's northern lands (they voted to join in 1860). */
export const STATES: Record<StateId, { ring: LL[]; color: string; label: string; at: LL }> = {
  piedmont: { ring: [[5.5, 47.5], [8.6, 47.5], [8.6, 46.0], [8.75, 45.6], [9.05, 45.2], [9.25, 45.05], [9.3, 44.7], [9.5, 44.5], [9.85, 44.15], [9.9, 43.3], [5.5, 43.3]], color: BLUE, label: "PIEDMONT", at: [7.9, 44.75] },
  sardinia: { ring: [[7.6, 38.6], [10.3, 38.6], [10.3, 41.45], [7.6, 41.45]], color: BLUE, label: "SARDINIA", at: [9.1, 40.6] },
  austria: { ring: [[8.6, 47.5], [14.5, 47.5], [14.5, 44.95], [12.55, 44.95], [11.3, 45.0], [10.5, 45.02], [10.0, 45.07], [9.25, 45.05], [9.05, 45.2], [8.75, 45.6], [8.6, 46.0]], color: "#e9c46a", label: "AUSTRIA", at: [10.9, 45.75] },
  parma: { ring: [[9.25, 45.05], [10.0, 45.07], [10.5, 45.02], [10.45, 44.5], [10.1, 44.3], [9.85, 44.15], [9.5, 44.5], [9.3, 44.7]], color: "#a66aa8", label: "PARMA", at: [9.95, 44.72] },
  modena: { ring: [[10.5, 45.02], [11.3, 45.0], [11.25, 44.4], [11.0, 44.12], [10.6, 44.05], [10.25, 44.12], [10.1, 44.3], [10.45, 44.5]], color: "#5aa37a", label: "MODENA", at: [10.85, 44.55] },
  tuscany: { ring: [[9.85, 44.15], [10.1, 44.3], [10.25, 44.12], [10.6, 44.05], [11.0, 44.12], [11.5, 44.1], [12.2, 43.75], [12.0, 43.2], [11.9, 42.8], [11.6, 42.4], [11.45, 42.0], [9.0, 42.0], [9.0, 43.9]], color: "#e0884a", label: "TUSCANY", at: [11.1, 43.35] },
  romagna: { ring: [[11.3, 45.0], [12.55, 44.95], [13.2, 44.7], [12.5, 43.85], [12.2, 43.75], [11.5, 44.1], [11.0, 44.12], [11.25, 44.4]], color: "#efd98f", label: "ROMAGNA", at: [11.9, 44.45] },
  papal: { ring: [[12.2, 43.75], [12.5, 43.85], [13.2, 44.7], [14.6, 43.6], [14.4, 42.9], [13.9, 42.88], [13.4, 42.5], [13.3, 42.1], [13.65, 41.8], [13.2, 41.3], [12.5, 40.8], [11.45, 42.0], [11.6, 42.4], [11.9, 42.8], [12.0, 43.2]], color: "#efd98f", label: "THE POPE", at: [12.75, 42.55] },
  south: { ring: [[13.9, 42.88], [14.4, 42.9], [19.5, 41.5], [19.5, 35.9], [11.0, 35.9], [11.0, 38.4], [12.5, 40.8], [13.2, 41.3], [13.65, 41.8], [13.3, 42.1], [13.4, 42.5]], color: "#c7524a", label: "TWO SICILIES", at: [15.6, 40.0] },
};
export const ORDER: StateId[] = ["piedmont", "sardinia", "austria", "parma", "modena", "tuscany", "romagna", "papal", "south"];
/** Venetia (the part of Austria's land Italy took last but one): east of the Mincio. */
export const VENETIA: LL[] = [[10.7, 47.5], [14.5, 47.5], [14.5, 44.95], [12.55, 44.95], [11.3, 45.0], [10.7, 45.1]];
/** Lazio, the Pope's last land around Rome (1860-1870). */
export const LAZIO: LL[] = [[11.45, 42.0], [11.6, 42.4], [11.95, 42.75], [12.6, 42.6], [13.05, 42.55], [13.4, 42.5], [13.3, 42.1], [13.65, 41.8], [13.2, 41.3], [12.5, 40.8]];

/** the river Po, west to east (simplified) */
export const PO: LL[] = [[7.09, 44.67], [7.69, 45.07], [8.6, 45.1], [9.7, 45.05], [10.7, 45.0], [11.6, 44.9], [12.5, 44.95]];
export const BOLOGNA_PIN: LL = [11.34, 44.49];

export const BOOT: Frame = { center: [12.6, 40.4], scale: 4000 };
export const NORTH: Frame = { center: [10.2, 44.95], scale: 9000 };
export const MIDDLE: Frame = { center: [11.3, 43.6], scale: 8000 };
export const SOUTH: Frame = { center: [14.2, 39.3], scale: 5600 };
export const ROMEF: Frame = { center: [12.5, 41.75], scale: 13000 };
export const VENICEF: Frame = { center: [11.9, 45.35], scale: 11000 };

const NEAR = ["Italy", "France", "Switzerland", "Austria", "Slovenia", "Croatia", "San Marino", "Vatican", "Germany", "Monaco", "Bosnia and Herz.",
  "Montenegro", "Albania", "Tunisia", "Algeria", "Greece", "Hungary", "Liechtenstein", "Serbia", "Macedonia", "Kosovo"];

export const mix = (a: Frame, b: Frame, k: number): Frame => ({
  center: [a.center[0] + (b.center[0] - a.center[0]) * k, a.center[1] + (b.center[1] - a.center[1]) * k],
  scale: a.scale * Math.pow(b.scale / a.scale, k),
});

export const Map: React.FC<{ f: Frame; colors?: Record<string, Fill>; children?: React.ReactNode }> = ({ f, colors = {}, children }) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind="flat" look="vintage" political={0.35} detail="50m" only={NEAR} colors={colors}>
    {children}
  </WorldMap>
);

/** Renders `draw(x, y)` at a [lon, lat]. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const blend = (a: string, b: string, k: number): string => {
  const x = hex(a), y = hex(b), q = Math.max(0, Math.min(1, k));
  return "#" + x.map((v, i) => Math.round(v + (y[i]! - v) * q).toString(16).padStart(2, "0")).join("");
};

const ringPath = (at: (p: LL) => [number, number] | null, via: LL[]) => {
  const xy = via.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  return xy.length < 3 ? "" : xy.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + " Z";
};

/** Italy's outline as a path on the current map. */
const useItaly = (): string => {
  const { path } = useMap();
  const c = country("Italy", "50m");
  return c ? path(c as never) ?? "" : "";
};

export type StateLook = { k?: number; join?: number; lift?: number; trace?: number; glow?: number; color?: string };

/** The old states. `st` gives each its look: `k` shows it, `join` turns it Piedmont blue, `lift` raises it, `trace`
 * runs a bright line round it, `glow` lights it. `seam` draws the old borders as ink lines; `apart` pulls the
 * pieces away from the middle of the boot (the hook's crack). */
export const Old: React.FC<{ st: Partial<Record<StateId, StateLook>>; seam?: number; apart?: number; only?: StateId[]; lines?: boolean }> = ({ st, seam = 1, apart = 0, only, lines }) => {
  const at = useAt();
  const italy = useItaly();
  const mid = at([12.4, 42.3]);
  if (!italy || !mid) return null;
  const ids = (only ?? ORDER).filter((id) => (st[id]?.k ?? 0) > 0);
  return (
    <g>
      <defs><clipPath id="it-clip"><path d={italy} /></clipPath></defs>
      {ids.map((id) => {
        const s = st[id]!, S = STATES[id];
        const c = at(S.at);
        const dx = c ? (c[0] - mid[0]) * 0.12 * apart : 0, dy = c ? (c[1] - mid[1]) * 0.12 * apart : 0;
        const lift = (s.lift ?? 0) * 14;
        const d = ringPath(at, S.ring);
        const fill = blend(s.color ?? S.color, BLUE, s.join ?? 0);
        return (
          <g key={id} transform={`translate(${dx},${dy - lift})`} opacity={Math.min(1, s.k ?? 0)}>
            {lift > 0 ? <g clipPath="url(#it-clip)" transform={`translate(0,${lift + 6})`}><path d={d} fill="#000" opacity={0.25} /></g> : null}
            <g clipPath="url(#it-clip)">
              {lines ? null : <path d={d} fill={fill} />}
              {s.glow ? <path d={d} fill="#fff6c8" opacity={0.35 * s.glow} /> : null}
              <path d={d} fill="none" stroke={INK} strokeWidth={5 * seam} strokeLinejoin="round" opacity={seam} />
              {s.trace ? <path d={d} fill="none" stroke="#ffe08a" strokeWidth={12} pathLength={1} strokeDasharray={`${Math.min(1, s.trace)} 1`} strokeLinejoin="round" strokeLinecap="round" /> : null}
            </g>
          </g>
        );
      })}
      <path d={italy} fill="none" stroke={INK} strokeWidth={STROKE * 0.8} strokeLinejoin="round" opacity={apart > 0.05 || lines ? 0 : 1} />
    </g>
  );
};

/** Italy's flag filling the boot at `k`, with holes cut for the states in `holes` (drawn on top again by the caller). */
export const ItalyFlag: React.FC<{ k: number; trace?: number; screen?: boolean }> = ({ k, trace = 0, screen }) => {
  const { path } = useMap();
  const c = country("Italy", "50m");
  if (!c || k <= 0) return null;
  const d = path(c as never) ?? "";
  const [[x0, y0], [x1, y1]] = path.bounds(c as never);
  const fh = y1 - y0, fw = Math.max(x1 - x0, fh * 1.5);
  return (
    <g>
      <defs><clipPath id="it-flag"><path d={d} /></clipPath></defs>
      <g clipPath="url(#it-flag)" opacity={Math.min(1, k)}>
        {screen ? <FlagArt name="Italy" x={-60} y={-200} w={1200} h={2320} /> : <FlagArt name="Italy" x={(x0 + x1) / 2 - fw / 2} y={y0} w={fw} h={fh} />}
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth={STROKE * 0.8} strokeLinejoin="round" opacity={Math.min(1, k)} />
      {trace > 0 ? <path d={d} fill="none" stroke="#ffe08a" strokeWidth={12} pathLength={1} strokeDasharray={`${Math.min(1, trace)} 1`} strokeLinejoin="round" /> : null}
    </g>
  );
};

/** A ring of [lon, lat] filled (a hole in the flag, Austria's flag over Venetia), clipped to Italy. */
export const Patch: React.FC<{ ring: LL[]; fill?: string; k?: number; flag?: string; flagK?: number; trace?: number; id: string }> = ({ ring, fill = "#e8d4a2", k = 1, flag, flagK = 0, trace = 0, id }) => {
  const at = useAt();
  const italy = useItaly();
  const d = ringPath(at, ring);
  if (!d || !italy || (k <= 0 && flagK <= 0)) return null;
  const xs = ring.map((p) => at(p)).filter((p): p is [number, number] => !!p);
  const x0 = Math.min(...xs.map((p) => p[0])), x1 = Math.max(...xs.map((p) => p[0])), y0 = Math.min(...xs.map((p) => p[1])), y1 = Math.max(...xs.map((p) => p[1]));
  const fw = Math.max(x1 - x0, (y1 - y0) * 1.5), fh = fw / 1.5;
  return (
    <g>
      <defs><clipPath id={`${id}-it`}><path d={italy} /></clipPath><clipPath id={`${id}-r`}><path d={d} /></clipPath></defs>
      <g clipPath={`url(#${id}-it)`}>
        <path d={d} fill={fill} opacity={Math.min(1, k)} />
        {flag && flagK > 0 ? <g clipPath={`url(#${id}-r)`} opacity={Math.min(1, flagK)}><FlagArt name={flag} x={(x0 + x1) / 2 - fw / 2} y={(y0 + y1) / 2 - fh / 2} w={fw} h={fh} /></g> : null}
        <path d={d} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" opacity={Math.min(1, Math.max(k, flagK))} />
        {trace > 0 ? <path d={d} fill="none" stroke="#ffe08a" strokeWidth={12} pathLength={1} strokeDasharray={`${Math.min(1, trace)} 1`} strokeLinejoin="round" /> : null}
      </g>
    </g>
  );
};

/** The year sign hanging at the top of the frame (outside the camera), flipping on `flip`. */
export const YearSign: React.FC<{ text: string; k?: number; flip?: number; label?: string }> = ({ text, k = 1, flip = 0, label = "YEAR" }) => {
  if (k <= 0) return null;
  const x = 620, y = 250, w = 300, h = 170;
  const sy = Math.abs(Math.cos(flip * Math.PI));
  return (
    <g transform={`translate(${x + w / 2},${y - 40 + 40 * Math.min(1, k)})`} opacity={Math.min(1, k)}>
      <Limb a={[-w * 0.3, -70]} b={[-w * 0.3, 0]} w={6} color="#6b4a2a" sw={2} />
      <Limb a={[w * 0.3, -70]} b={[w * 0.3, 0]} w={6} color="#6b4a2a" sw={2} />
      <g transform={`scale(1,${Math.max(0.05, sy)})`}>
        <Block x={-w / 2} y={0} w={w} h={h} fill="#f4e6c4" r={14} />
        <Txt x={0} y={42} size={30} fill="#7a5a32" weight={800} deco>{label}</Txt>
        <Txt x={0} y={110} size={84} fill="#3a2a1a" weight={900}>{text}</Txt>
      </g>
    </g>
  );
};

/** A small soldier (a dot-sized figure for the map), coat `coat`, hat `hat`, marching with `step`. */
export const Soldier: React.FC<{ x: number; y: number; s: number; coat: string; hat?: string; step?: number; face?: -1 | 1 }> = ({ x, y, s, coat, hat = INK, step = 0, face = 1 }) => {
  const sw = Math.sin(step) * s * 0.14;
  return (
    <g transform={`translate(${x},${y}) scale(${face},1)`}>
      <Limb a={[0, -s * 0.45]} b={[-sw, 0]} w={s * 0.13} color="#2a2a3a" sw={2} />
      <Limb a={[0, -s * 0.45]} b={[sw, 0]} w={s * 0.13} color="#2a2a3a" sw={2} />
      <Block x={-s * 0.2} y={-s * 1.0} w={s * 0.4} h={s * 0.6} fill={coat} r={s * 0.1} sw={3} />
      <Limb a={[s * 0.15, -s * 0.85]} b={[s * 0.3, -s * 1.45]} w={s * 0.05} color="#5a4a3a" sw={2} />
      <Ball x={0} y={-s * 1.2} r={s * 0.18} fill="#e0b48a" sw={3} shadow={false} />
      <rect x={-s * 0.18} y={-s * 1.48} width={s * 0.36} height={s * 0.2} rx={s * 0.05} fill={hat} stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** A crown, popping in with `k`. */
export const Crown: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => {
  if (k <= 0) return null;
  const q = Math.min(1.1, k);
  return (
    <g transform={`translate(${x},${y}) scale(${q})`}>
      <Glow x={0} y={-s * 0.3} r={s * 0.9} color="#ffe08a" o={0.4} />
      <path d={`M${-s * 0.5},0 L${-s * 0.5},${-s * 0.55} L${-s * 0.25},${-s * 0.3} L0,${-s * 0.7} L${s * 0.25},${-s * 0.3} L${s * 0.5},${-s * 0.55} L${s * 0.5},0 Z`} fill="#f2b134" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {[-0.5, 0, 0.5].map((u) => <circle key={u} cx={u * s} cy={u === 0 ? -s * 0.72 : -s * 0.57} r={s * 0.07} fill="#c8102e" stroke={INK} strokeWidth={2} />)}
    </g>
  );
};

/** The Pope's crossed keys, dropping in with `k`. */
export const Keys: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -80;
  const key = (rot: number, color: string) => (
    <g transform={`rotate(${rot})`}>
      <Limb a={[0, -s * 0.45]} b={[0, s * 0.4]} w={s * 0.09} color={color} sw={3} />
      <circle cx={0} cy={-s * 0.5} r={s * 0.14} fill="none" stroke={INK} strokeWidth={s * 0.12} />
      <circle cx={0} cy={-s * 0.5} r={s * 0.14} fill="none" stroke={color} strokeWidth={s * 0.07} />
      <Block x={0} y={s * 0.22} w={s * 0.2} h={s * 0.16} fill={color} r={2} sw={3} shadow={false} />
    </g>
  );
  return (
    <g transform={`translate(${x},${y + drop})`} opacity={Math.min(1, k * 2)}>
      <Glow x={0} y={0} r={s * 0.8} color="#ffe08a" o={0.35} />
      {key(-35, "#f2c94c")}{key(35, "#d9d9e0")}
    </g>
  );
};

/** A ballot box with a ballot dropping in on `drop` (0..1). */
export const Ballot: React.FC<{ x: number; y: number; s: number; k: number; drop: number }> = ({ x, y, s, k, drop }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  const by = y - s * 0.95 - (1 - Math.min(1, drop)) * s * 0.6;
  return (
    <g transform={`translate(${x},${y}) scale(${q}) translate(${-x},${-y})`}>
      {drop > 0 && drop < 1 ? <Block x={x - s * 0.18} y={by} w={s * 0.36} h={s * 0.24} fill="#ffffff" r={3} sw={3} shadow={false} /> : null}
      <Block x={x - s * 0.4} y={y - s * 0.6} w={s * 0.8} h={s * 0.6} fill="#c79a5a" r={6} sw={4} />
      <rect x={x - s * 0.22} y={y - s * 0.62} width={s * 0.44} height={s * 0.07} fill={INK} />
      <Txt x={x} y={y - s * 0.25} size={s * 0.2} fill="#3a2a1a" weight={900} deco>SÌ</Txt>
    </g>
  );
};

/** A tally board on a post: a big figure. */
export const Tally: React.FC<{ x: number; y: number; label: string; value: string; k: number; pulse?: number }> = ({ x, y, label, value, k, pulse = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k) * (1 + 0.08 * pulse);
  return (
    <g transform={`translate(${x},${y}) scale(${q})`}>
      <Limb a={[0, 0]} b={[0, 200]} w={14} color="#6b4a2a" sw={3} />
      <Block x={-190} y={-200} w={380} h={210} fill="#f4e6c4" r={16} />
      <Txt x={0} y={-150} size={44} fill="#7a5a32" weight={800}>{label}</Txt>
      <Txt x={0} y={-50} size={120} fill="#3a2a1a" weight={900}>{value}</Txt>
    </g>
  );
};

/** A small three-masted ship (side view), rocking with `rock`. */
export const Ship: React.FC<{ x: number; y: number; s: number; rock?: number }> = ({ x, y, s, rock = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rock})`}>
    <path d={`M${-s * 0.6},${-s * 0.1} L${s * 0.6},${-s * 0.1} L${s * 0.42},${s * 0.18} L${-s * 0.45},${s * 0.18} Z`} fill="#6b4a2a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {[-0.3, 0.1].map((u, i) => (
      <g key={i}>
        <Limb a={[u * s, -s * 0.1]} b={[u * s, -s * 0.85]} w={5} color="#4a3218" sw={2} />
        <path d={`M${u * s},${-s * 0.8} Q${u * s + s * 0.28},${-s * 0.55} ${u * s},${-s * 0.25} Z`} fill="#f4ecd8" stroke={INK} strokeWidth={3} />
      </g>
    ))}
  </g>
);

/** The Colosseum, standing up with `k`. */
export const Colosseum: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  const w = s, h = s * 0.5;
  return (
    <g transform={`translate(${x},${y}) scale(1,${q})`}>
      <path d={`M${-w / 2},0 L${-w / 2},${-h} Q0,${-h * 1.25} ${w / 2},${-h * 0.8} L${w / 2},0 Z`} fill="#d9c08e" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {[0, 1, 2].map((r) => Array.from({ length: 6 }).map((_, i) => (
        <path key={`${r}-${i}`} d={`M${-w / 2 + w * (0.06 + i * 0.155)},${-h * (0.12 + r * 0.3)} v${-h * 0.14} a${w * 0.04},${w * 0.04} 0 0 1 ${w * 0.08},0 v${h * 0.14} Z`} fill="#7a5a32" />
      )))}
    </g>
  );
};

/** A gold star (the capital), stamping in with `k`. */
export const Star: React.FC<{ x: number; y: number; r: number; k: number }> = ({ x, y, r, k }) => {
  if (k <= 0) return null;
  const q = k < 1 ? 1.6 - 0.6 * k : 1;
  const d = Array.from({ length: 10 }).map((_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
    return `${i ? "L" : "M"}${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`;
  }).join(" ") + " Z";
  return (
    <g transform={`translate(${x},${y}) scale(${q})`} opacity={Math.min(1, k * 2)}>
      <Glow x={0} y={0} r={r * 1.8} color="#ffe08a" o={0.5} />
      <path d={d} fill="#f2b134" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

/** A question mark sign, popping on `k`. */
export const QMark: React.FC<{ x: number; y: number; size: number; k: number; t: number }> = ({ x, y, size, k, t }) => {
  if (k <= 0) return null;
  const s = Math.min(1.1, k) * (1 + 0.04 * Math.sin(t / 6));
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <Ball x={0} y={0} r={size * 0.45} fill="#f2b134" />
      <text x={0} y={size * 0.17} fontFamily="Poppins" fontWeight={900} fontSize={size * 0.55} textAnchor="middle" fill={INK}>?</text>
    </g>
  );
};

/** A flag on a pole, waving with `t`. */
export const Pole: React.FC<{ x: number; y: number; flag: string; k: number; t: number; s?: number; lower?: number }> = ({ x, y, flag, k, t, s = 1, lower = 0 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  const fy = -150 * s + 95 * s * lower;
  return (
    <g transform={`translate(${x},${y}) scale(${q * s})`}>
      <Limb a={[0, 0]} b={[0, -160]} w={7} color="#6b4a2a" sw={2} />
      <g transform={`translate(4,${fy / s}) skewY(${3 * Math.sin(t / 7)})`}>
        <FlagArt name={flag} x={0} y={0} w={96} h={64} />
      </g>
    </g>
  );
};

/** A gondola on the lagoon, rocking. */
export const Gondola: React.FC<{ x: number; y: number; s: number; t: number; k: number }> = ({ x, y, s, t, k }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x},${y + Math.sin(t / 9) * 4}) rotate(${Math.sin(t / 11) * 3}) scale(${Math.min(1, k)})`}>
      <path d={`M${-s * 0.6},${-s * 0.12} Q0,${s * 0.14} ${s * 0.6},${-s * 0.18} L${s * 0.5},${-s * 0.05} Q0,${s * 0.2} ${-s * 0.5},${-s * 0.02} Z`} fill="#1d1a2b" stroke={INK} strokeWidth={3} />
      <Limb a={[s * 0.35, -s * 0.5]} b={[s * 0.2, s * 0.05]} w={4} color="#8a6a3a" sw={2} />
      <Soldier x={s * 0.3} y={-s * 0.08} s={s * 0.45} coat="#f4ecd8" hat="#c8102e" />
    </g>
  );
};

/** A glue tube squeezing a line (0..1) between two points. */
export const Glue: React.FC<{ a: [number, number]; b: [number, number]; k: number }> = ({ a, b, k }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  const x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q;
  return (
    <g>
      <path d={`M${a[0]},${a[1]} L${x},${y}`} stroke="#fffbe8" strokeWidth={16} strokeLinecap="round" strokeDasharray="2 22" />
      <g transform={`translate(${x},${y}) rotate(-35)`}>
        <Block x={-26} y={-110} w={52} h={100} fill="#e8453c" r={10} sw={4} />
        <Block x={-12} y={-12} w={24} h={22} fill="#f4ecd8" r={3} sw={3} shadow={false} />
        <Txt x={0} y={-60} size={22} fill="#fff" weight={900} rotate={-90} deco>GLUE</Txt>
      </g>
    </g>
  );
};

/** A broken sword falling onto the map. */
export const Sword: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => {
  if (k <= 0) return null;
  const drop = (1 - Math.min(1, k)) * -120;
  return (
    <g transform={`translate(${x},${y + drop}) rotate(-30)`}>
      <Limb a={[0, -s * 0.15]} b={[0, -s * 0.6]} w={s * 0.1} color="#d9d9e0" sw={3} />
      <Limb a={[s * 0.12, -s * 0.72]} b={[s * 0.2, -s * 1.0]} w={s * 0.1} color="#d9d9e0" sw={3} />
      <Limb a={[-s * 0.2, -s * 0.12]} b={[s * 0.2, -s * 0.12]} w={s * 0.08} color="#c9a03a" sw={3} />
      <Limb a={[0, -s * 0.1]} b={[0, s * 0.15]} w={s * 0.08} color="#6b4a2a" sw={3} />
    </g>
  );
};

/** Garibaldi as a small figure in his red shirt (his real head, never speaking). */
export const Garibaldi: React.FC<{ x: number; y: number; s: number; step?: number; armR?: [number, number]; flag?: boolean; t?: number }> = ({ x, y, s, step = 0, armR = [20, 10], flag, t = 0 }) => (
  <Char x={x} y={y + Math.abs(Math.sin(step)) * -4} s={s} photo="garibaldi" top="#c8102e" pants="#3a3a4a" outfit="shirt" armR={armR}
    holdR={flag ? (h) => <g transform={`translate(${h[0]},${h[1]})`}><Limb a={[0, 0]} b={[0, -s * 1.2]} w={5} color="#6b4a2a" sw={2} /><rect x={2} y={-s * 1.2} width={s * 0.8} height={s * 0.5} fill="#c8102e" stroke={INK} strokeWidth={3} transform={`skewY(${3 * Math.sin(t / 7)})`} /></g> : undefined} />
);

/** Victor Emmanuel II as a small figure in a dark blue coat (his real head, never speaking). */
export const King: React.FC<{ x: number; y: number; s: number; armL?: [number, number]; armR?: [number, number] }> = ({ x, y, s, armL, armR }) => (
  <Char x={x} y={y} s={s} photo="victor-emmanuel" top="#1f3a6b" pants="#2a2a3a" outfit="suit" armL={armL} armR={armR} />
);
export default Map;
