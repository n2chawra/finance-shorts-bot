// Canada growing, shared by every beat of v-20261222-11: one north-pole (equal-area) map of North America with today's
// Canada in red, every piece that joined after Confederation under a pale ghost until its beat uncovers it. The pieces
// are simplified (Maps simplified, said in the description): Rupert's Land and the North-Western Territory (everything
// north and west of the Confederation provinces), British Columbia, Prince Edward Island, the Arctic islands and
// Newfoundland with Labrador. Rings are [lon, lat]; the islands are kit regions (`REGIONS` in flat/map.tsx).
import React from "react";
import { WorldMap, useAt } from "../../flat/map";
import { Realm } from "../../flat/history";
import { FlagArt } from "../../flat/flags";
import { Alive, INK, Ticker } from "../../flat/kit";

export type LL = [number, number];
export type Cam = { center: LL; scale: number };
export const SEA = "#5aa7cf";
export const CA = "Canada";
export const RED = "#d80621";
export const GLOW = "#ffe066";
export const GHOST = "#d8d1c0";
export const ORANGE = "#ff8a2a";
const NEAR = [CA, "United States of America", "Greenland", "Alaska", "Iceland", "Russia"];

// the northern edge of the Confederation provinces (simplified): Lake Superior's west end, along the height of land
// to the Quebec north shore at Blanc-Sablon
export const EDGE1867: LL[] = [[-89.6, 48.0], [-90.0, 50.2], [-86, 50.6], [-81, 49.6], [-79.5, 49.8], [-75, 50.6], [-70, 51.8], [-64, 52.0], [-57.1, 51.45]];
export type Piece = "rupert" | "bc" | "pei" | "arctic" | "nfld";
export const RING: Partial<Record<Piece, LL[]>> = {
  rupert: [[-89.6, 47.0], [-141, 47.0], [-141, 85], [-50, 85], [-50, 51.45], ...[...EDGE1867].reverse()],
  bc: [[-140, 60], [-120, 60], [-120, 53.8], [-114.05, 49.0], [-114.05, 47.5], [-140, 47.5]],
  nfld: [[-57.1, 51.45], [-63.8, 52.0], [-67.0, 52.8], [-67.8, 54.5], [-66.5, 55.0], [-64.5, 57], [-64.6, 60.4], [-50, 60.4], [-50, 46.0],
    [-59.5, 47.3], [-60.2, 48.5], [-58.3, 50.4]],
};
/** Rupert's Land alone (the Hudson Bay drainage the company was granted), simplified: for the beats about the bay */
export const RUPERT_ONLY: LL[] = [[-95.2, 49.0], [-114, 49.0], [-113, 53.5], [-110, 56.5], [-104, 59.5], [-97, 62.5], [-90, 66.5], [-82, 68.5],
  [-74, 64.5], [-66, 60.5], [-64.5, 57.5], [-66, 54.5], [-70, 51.8], [-75, 50.6], [-79.5, 49.8], [-81, 49.6], [-86, 50.6], [-90.0, 50.2]];
/** the kit region a piece is drawn from, when it is a whole island group rather than a cut of Canada */
export const REGION: Partial<Record<Piece, string>> = { arctic: "canadian arctic islands", pei: "prince edward island" };
/** the Confederation provinces as a ring, for ghosting them before 1867 */
export const EAST: LL[] = [[-89.6, 40], [-89.6, 48.0], ...EDGE1867.slice(1), [-52, 51.45], [-52, 40]];
export const ORDER: Piece[] = ["rupert", "bc", "pei", "arctic", "nfld"];
export const MID: Record<Piece | "east", LL> = {
  east: [-73, 46.8], rupert: [-100, 60], bc: [-125, 54.5], pei: [-63.2, 46.4], arctic: [-90, 74], nfld: [-60, 53],
};
/** where the bay's water is, for things floating on it, and York Factory, the company's fort on its shore */
export const BAY: LL = [-86, 59.5];
export const FORT: LL = [-92.4, 57.0];

export const MAIN: Cam = { center: [-96, 63], scale: 1150 };
export const camMix = (a: Cam, b: Cam, k: number): Cam => ({
  center: [a.center[0] + (b.center[0] - a.center[0]) * k, a.center[1] + (b.center[1] - a.center[1]) * k],
  scale: a.scale * Math.pow(b.scale / a.scale, k),
});

/** One piece of Canada as a Realm: a ring cut of today's Canada or a whole kit region. */
export const Piece: React.FC<{ p: Piece; fill: string; opacity?: number; k?: number; from?: LL; edge?: string; lift?: number; hit?: number; out?: number }> = ({ p, ...rest }) => (
  REGION[p] ? <Realm names={[REGION[p]!]} {...rest} /> : <Realm names={[CA]} within={RING[p]} {...rest} />
);

/**
 * The map: today's Canada in red, every piece not yet held under a pale ghost drawn on top. `held` (0..1 per piece)
 * uncovers it; `glow` (0..1 per piece, or "east" for the Confederation provinces) lights it gold under the ghosts;
 * `children` draw over everything.
 */
export const GrowMap: React.FC<{ w: number; h: number; cam: Cam; held: Partial<Record<Piece, number>>; glow?: Partial<Record<Piece | "east", number>>; trace?: number; children?: React.ReactNode; under?: React.ReactNode; colors?: Record<string, { fill: string; flag?: string; k?: number; trace?: number }> }> = ({
  w, h, cam, held, glow = {}, trace, children, under, colors = {},
}) => (
  <WorldMap w={w} h={h} kind="arctic" lon0={-95} clip={60} center={cam.center} scale={cam.scale} only={NEAR} detail="50m" political={0.45} sea={SEA}
    colors={{ [CA]: { fill: RED, ...(trace !== undefined ? { trace } : {}) }, ...colors }}>
    {under}
    {(Object.keys(glow) as (Piece | "east")[]).map((p) => (glow[p] ?? 0) > 0 ? (
      p === "east"
        ? <Realm key="geast" names={[CA]} within={[[-89.6, 40], [-89.6, 48.0], ...EDGE1867.slice(1), [-52, 51.45], [-52, 40]]} fill={GLOW} opacity={0.8 * Math.min(1, glow[p] ?? 0)} />
        : <Piece key={`g${p}`} p={p} fill={GLOW} opacity={0.8 * Math.min(1, glow[p] ?? 0)} from={MID[p]} k={Math.min(1, (glow[p] ?? 0) * 1.6)} />
    ) : null)}
    {ORDER.map((p) => (held[p] ?? 0) < 1 ? (
      <Piece key={p} p={p} fill={GHOST} opacity={1 - (held[p] ?? 0)} edge="#9a927f" />
    ) : null)}
    {children}
  </WorldMap>
);

/** A flag on a pole planted at a [lon, lat]: `flag` flies until `swap`, then it turns over to `to`. */
export const FlagPole: React.FC<{ at: LL; flag: string; to?: string; k: number; swap?: number; t: number; s?: number; hit?: number }> = ({ at, flag: from, to = "Canada", k, swap, t, s = 1, hit }) => {
  const xy = useAt()(at);
  if (!xy || k <= 0) return null;
  const [x, y] = xy;
  const turn = swap === undefined ? 0 : Math.max(0, Math.min(1, (t - swap) / 8));
  const sx = Math.abs(Math.cos(turn * Math.PI));
  const name = turn < 0.5 ? from : to;
  return (
    <Alive x={x} y={y} k={k} hit={hit ?? swap} idle={0.5} seed={`fp${from}${at.join()}`} shadow={50 * s}>
      <line x1={x} y1={y} x2={x} y2={y - 150 * s} stroke={INK} strokeWidth={8 * s} strokeLinecap="round" />
      <g transform={`translate(${x} ${y - 150 * s}) scale(${Math.max(0.05, sx)} 1)`}>
        <rect x={-3} y={-3} width={126 * s} height={84 * s} fill={INK} />
        <FlagArt name={name} x={0} y={0} w={120 * s} h={78 * s} />
      </g>
    </Alive>
  );
};

/** A thing standing at a [lon, lat] on the map: `children(x, y)` draws it there. */
export const At: React.FC<{ at: LL; children: (x: number, y: number) => React.ReactNode }> = ({ at, children }) => {
  const xy = useAt()(at);
  return xy ? <>{children(xy[0], xy[1])}</> : null;
};

/** The company's price tag on a string, hanging at (x, y): `swing` degrees, the words inside from the beat. */
export const PriceTag: React.FC<{ x: number; y: number; s?: number; swing?: number; text?: string; k?: number; hit?: number; out?: number; flip?: number }> = ({ x, y, s = 1, swing = 0, text, k = 1, hit, out, flip = 0 }) => {
  const sx = Math.abs(Math.cos(Math.min(1, Math.max(0, flip)) * Math.PI));
  return (
    <Alive x={x} y={y} k={k} hit={hit} out={out} idle={0.4} seed={`tag${x}${y}`} shadow={0}>
      <g transform={`translate(${x} ${y}) rotate(${swing}) scale(${s})`}>
        <line x1={0} y1={-160} x2={0} y2={-40} stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={-160} r={10} fill={INK} />
        <g transform={`scale(${Math.max(0.05, sx)} 1)`}>
          <path d="M-190,-40 L130,-40 L200,60 L130,160 L-190,160 Z" fill="#ffd84a" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
          <path d="M-190,130 L130,130 L180,60" fill="none" stroke="#e0a91d" strokeWidth={10} opacity={0.8} />
          <circle cx={135} cy={60} r={18} fill={SEA} stroke={INK} strokeWidth={6} />
          {text ? <text x={-30} y={88} fontFamily="Poppins" fontWeight={900} fontSize={text.length > 6 ? 62 : 86} textAnchor="middle" fill={INK}>{text}</text> : null}
        </g>
      </g>
    </Alive>
  );
};

const props = { SEA, CA, RING, ORDER, MID, MAIN, camMix, GrowMap, FlagPole, PriceTag };
export default props;

/** The year track across the top: a bar with notches, a knob at `u` (0..1, where the year sits on the timeline), and
 * an odometer over it showing the year from params (`steps`: each year with the frame it rolls on). */
export const Track: React.FC<{ u: number; steps?: { at: number; value: string }[]; value?: string; k?: number; hit?: number; out?: number }> = ({ u, steps, value, k = 1, hit, out }) => {
  const x0 = 200, x1 = 860, y = 380;
  const kx = x0 + (x1 - x0) * Math.max(0, Math.min(1, u));
  const v = value ?? steps?.[0]?.value;
  return (
    <Alive x={530} y={y} k={k} hit={hit} out={out} idle={0.15} seed="track">
      {v ? <Ticker x={360} y={170} w={340} h={140} value={v} steps={steps} color="#ffd84a" /> : null}
      <rect x={x0 - 22} y={y - 16} width={x1 - x0 + 44} height={32} rx={16} fill="#fff6dc" stroke={INK} strokeWidth={6} />
      <rect x={x0 - 14} y={y - 8} width={Math.max(0, kx - x0 + 14)} height={16} rx={8} fill={RED} />
      {Array.from({ length: 11 }, (_, i) => <line key={i} x1={x0 + ((x1 - x0) * i) / 10} x2={x0 + ((x1 - x0) * i) / 10} y1={y + 20} y2={y + 38} stroke={INK} strokeWidth={5} />)}
      <circle cx={kx} cy={y} r={32} fill="#ffd84a" stroke={INK} strokeWidth={7} />
    </Alive>
  );
};
/** where each year sits on the track (positions only; the years themselves come from params) */
export const U = { charter: 0.04, conf: 0.62, sale: 0.66, bc: 0.67, arctic: 0.72, nfld: 0.98, today: 1 };

/** A crown at (x, y) (its base), `s` px wide. */
export const Crown: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 120 }) => (
  <g transform={`translate(${x} ${y}) scale(${s / 120})`}>
    <path d="M-60,0 L-60,-50 L-35,-22 L-12,-62 L12,-22 L35,-62 L58,-22 L60,-50 L60,0 Z" transform="translate(0 0)" fill="#ffc62e" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-64} y={-6} width={128} height={20} rx={5} fill="#e6a514" stroke={INK} strokeWidth={6} />
    {[-35, 0, 35].map((cx) => <circle key={cx} cx={cx} cy={4} r={6} fill="#d8323c" stroke={INK} strokeWidth={3} />)}
  </g>
);

/** A rolled charter (or deed) with a red wax seal, `open` 0..1 unrolling it downwards, `w` wide. */
export const Charter: React.FC<{ x: number; y: number; w?: number; open?: number; rot?: number }> = ({ x, y, w = 260, open = 0, rot = 0 }) => {
  const hgt = 30 + 250 * Math.max(0, Math.min(1, open));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-w / 2} y={0} width={w} height={hgt} fill="#f6e7c4" stroke={INK} strokeWidth={6} />
      {open > 0.3 ? [0.25, 0.4, 0.55, 0.7].map((f) => <line key={f} x1={-w / 2 + 30} x2={w / 2 - 30} y1={hgt * f} y2={hgt * f} stroke="#b9a37a" strokeWidth={6} strokeLinecap="round" opacity={Math.min(1, (open - 0.3) * 2)} />) : null}
      <rect x={-w / 2 - 14} y={-16} width={w + 28} height={32} rx={16} fill="#e9d3a2" stroke={INK} strokeWidth={6} />
      <rect x={-w / 2 - 14} y={hgt - 16} width={w + 28} height={32} rx={16} fill="#e9d3a2" stroke={INK} strokeWidth={6} />
      <circle cx={w / 2 - 50} cy={hgt - 40} r={open > 0.5 ? 30 : 0} fill="#c0242f" stroke={INK} strokeWidth={5} />
    </g>
  );
};
