// Shared pieces for "What if every country's sea zone became land, even Kiribati's?" (device: flood or grow). The
// channel's vintage map centred on the Pacific; each country's sea zone (simplified: a belt round its coast, rings
// round its islands, as the description says) that fills in as new land, with the country's flag; signs for the
// figures; atolls, palms, fish, an oil rig and a dredger on their spots. No disputed sea zone is drawn.
import React from "react";
import { Ball, Block, Glow, INK, Limb, STROKE, Txt } from "../../flat/kit";
import { useCurrentFrame } from "remotion";
import { WorldMap, countries, country, useAt, useMap, type Fill } from "../../flat/map";
import { FlagArt } from "../../flat/flags";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const SEA = "#5f9fae";
export const SAND = "#efd9a0";
/** a sea zone's reach, in degrees of latitude (200 nautical miles, about 370 km) */
export const ZONE_DEG = 3.33;

/** Kiribati's three island groups (atoll positions, simplified) */
export const GILBERT: LL[] = [[172.98, 1.42], [172.95, 3.0], [173.3, 0.2], [174.0, -0.6], [174.8, -1.3], [175.9, -1.9], [176.5, -2.6]];
export const PHOENIX: LL[] = [[-171.7, -3.7], [-174.5, -4.5], [-170.7, -2.8], [-172.2, -4.7]];
export const LINE: LL[] = [[-157.4, 1.9], [-159.4, 3.9], [-160.4, 4.7], [-155.9, -5.6], [-150.2, -10.0], [-151.8, -11.4], [-155.0, -4.0]];
export const KIRIBATI_GROUPS: { id: string; pts: LL[]; label: string; at: LL }[] = [
  { id: "gil", pts: GILBERT, label: "GILBERT", at: [174.5, 6.4] },
  { id: "pho", pts: PHOENIX, label: "PHOENIX", at: [-172.3, -9.2] },
  { id: "lin", pts: LINE, label: "LINE", at: [-149.5, 3.5] },
];
export const TARAWA: LL = [172.98, 1.42];

/** France's far islands (no disputed one is drawn) */
export const FR_CARIB: LL[] = [[-61.0, 14.6], [-61.5, 16.2], [-53.0, 5.2], [-62.8, 17.9]];
export const FR_INDIAN: LL[] = [[55.5, -21.1], [69.5, -49.3], [51.5, -46.4], [77.5, -38.0]];
export const FR_PACIFIC: LL[] = [[-149.4, -17.6], [-140.0, -9.0], [-135.0, -23.1], [-145.0, -15.0], [-151.5, -16.6], [-147.5, -22.4], [165.5, -21.5], [163.8, -20.2], [-176.2, -13.3], [-109.2, 10.3]];
export const FR_ALL: LL[] = [...FR_CARIB, ...FR_INDIAN, ...FR_PACIFIC];

export const WORLD_PAC: Frame = { center: [-175, 0], scale: 190 };
export const WORLD_ATL: Frame = { center: [10, 5], scale: 175 };
export const KIRI: Frame = { center: [-168.5, -1.5], scale: 1250 };

export const mix = (a: Frame, b: Frame, k: number): Frame => {
  let dl = b.center[0] - a.center[0];
  if (dl > 180) dl -= 360;
  if (dl < -180) dl += 360;
  let lon = a.center[0] + dl * k;
  if (lon > 180) lon -= 360;
  if (lon < -180) lon += 360;
  return { center: [lon, a.center[1] + (b.center[1] - a.center[1]) * k], scale: a.scale * Math.pow(b.scale / a.scale, k) };
};

/** The map, centred on the Pacific (`lon0` keeps the date line whole). */
export const Map: React.FC<{ f: Frame; colors?: Record<string, Fill>; lon0?: number; detail?: "110m" | "50m"; children?: React.ReactNode }> = ({ f, colors = {}, lon0 = 180, detail = "110m", children }) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind="flat" lon0={lon0} look="vintage" political={0.35} detail={detail} colors={colors}>
    <SeaTexture />
    {children}
  </WorldMap>
);

/** Wave crests drifting over the open sea (masked off the land), so the sea never reads as a flat sheet. */
const SeaTexture: React.FC = () => {
  const t = useCurrentFrame();
  const { path } = useMap();
  const land = countries("110m").map((c) => path(c as never) ?? "").join(" ");
  const marks: React.ReactNode[] = [];
  for (let r = 0; r < 32; r++) {
    for (let c = 0; c < 17; c++) {
      const x = c * 66 + (r % 2) * 33 + ((t * 0.4) % 66) - 33, y = r * 62 + 10 + Math.sin((t + c * 13 + r * 7) / 18) * 3;
      marks.push(<path key={`${r}-${c}`} d={`M${x - 14},${y} q7,-7 14,0 t14,0`} />);
    }
  }
  return (
    <g>
      <defs><mask id="sea-tex" maskUnits="userSpaceOnUse" x={-200} y={-200} width={1480} height={2320}>
        <rect x={-200} y={-200} width={1480} height={2320} fill="#fff" />
        <path d={land} fill="#000" stroke="#000" strokeWidth={10} />
      </mask></defs>
      <g mask="url(#sea-tex)" fill="none" stroke="#e8f4f2" strokeWidth={6} strokeLinecap="round" opacity={0.55}>{marks}</g>
    </g>
  );
};

/** Renders `draw(x, y)` at a [lon, lat]. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** the zone's reach in pixels at a [lon, lat] */
const useReach = () => {
  const at = useAt();
  return (p: LL) => {
    const a = at(p), b = at([p[0], Math.max(-80, Math.min(80, p[1] + ZONE_DEG))]);
    return a && b ? Math.abs(a[1] - b[1]) : 0;
  };
};

const useCountryPath = (name: string, detail: "110m" | "50m" = "110m"): string => {
  const { path } = useMap();
  const c = country(name, detail);
  return c ? path(c as never) ?? "" : "";
};

export type ZoneLook = { k?: number; dots?: number; land?: number; flag?: string; flagK?: number; lift?: number; glow?: number };

/** All land on the current map as one path (the belts stay off other countries' land). */
const useLand = (): string => {
  const { path } = useMap();
  return countries("110m").map((c) => path(c as never) ?? "").join(" ");
};

/** A country's sea zone as a belt round its coast: `dots` shows the belt as light sea (0..1), `land` fills it as new
 * land (0..1, swelling from the coast out), `flag` + `flagK` lays the country's flag over the country and its new land.
 * The belt never covers another country's land. */
export const Belt: React.FC<{ name: string; look: ZoneLook; at: LL; detail?: "110m" | "50m" }> = ({ name, look, at, detail = "110m" }) => {
  const d = useCountryPath(name, detail);
  const all = useLand();
  const reach = useReach()(at);
  const id = `belt-${name.replace(/[^a-zA-Z]/g, "")}`;
  if (!d || !reach || (look.k ?? 1) <= 0) return null;
  const land = Math.max(0, Math.min(1, look.land ?? 0)), dots = Math.max(0, Math.min(1, look.dots ?? 0));
  const w = reach * 2 * (0.12 + 0.88 * land);
  return (
    <g opacity={Math.min(1, look.k ?? 1)}>
      <defs><mask id={`m-${id}`} maskUnits="userSpaceOnUse" x={-3000} y={-3000} width={9000} height={9000}>
        <rect x={-3000} y={-3000} width={9000} height={9000} fill="#fff" />
        <path d={all} fill="#000" />
        <path d={d} fill="#fff" />
      </mask></defs>
      <g mask={`url(#m-${id})`}>
        {dots > 0 && land < 1 ? <path d={d} fill="none" stroke="#e8f6ff" strokeWidth={reach * 2} strokeLinejoin="round" opacity={0.35 * dots * (1 - land)} /> : null}
        {land > 0 ? (
          <g opacity={Math.min(1, land * 3)}>
            <path d={d} fill="none" stroke={INK} strokeWidth={w + 8} strokeLinejoin="round" />
            <path d={d} fill={SAND} stroke={SAND} strokeWidth={w} strokeLinejoin="round" />
          </g>
        ) : null}
        {look.flag && (look.flagK ?? 0) > 0 ? <FlagOver d={d} width={Math.max(w, 2)} flag={look.flag} k={look.flagK ?? 0} id={id} /> : null}
        {look.glow ? <path d={d} fill="none" stroke="#fff6c8" strokeWidth={Math.max(w, reach)} strokeLinejoin="round" opacity={0.3 * look.glow} /> : null}
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth={STROKE * 0.5} strokeLinejoin="round" opacity={land > 0 ? 0.6 : 0} />
    </g>
  );
};

/** A flag laid over a belt (the belt drawn as a mask from the coast's path). */
const FlagOver: React.FC<{ d: string; width: number; flag: string; k: number; id: string }> = ({ d, width, flag, k, id }) => {
  const nums = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const xs = nums.filter((_, i) => i % 2 === 0), ys = nums.filter((_, i) => i % 2 === 1);
  if (!xs.length) return null;
  const x0 = Math.min(...xs) - width, x1 = Math.max(...xs) + width, y0 = Math.min(...ys) - width, y1 = Math.max(...ys) + width;
  const fw = Math.max(x1 - x0, (y1 - y0) * 1.5), fh = fw / 1.5;
  return (
    <g opacity={Math.min(1, k)}>
      <defs><mask id={id} maskUnits="userSpaceOnUse" x={x0 - 50} y={y0 - 50} width={x1 - x0 + 100} height={y1 - y0 + 100}>
        <path d={d} fill="#fff" stroke="#fff" strokeWidth={width} strokeLinejoin="round" />
      </mask></defs>
      <g mask={`url(#${id})`}><FlagArt name={flag} x={(x0 + x1) / 2 - fw / 2} y={(y0 + y1) / 2 - fh / 2} w={fw} h={fh} /></g>
    </g>
  );
};

/** Zones round islands as rings that merge: `dots` draws dotted rings, `land` fills them with new land growing from
 * each island, `flag` + `flagK` lays the flag over them, `lift` raises the new land with a shadow. */
export const Rings: React.FC<{ pts: LL[]; look: ZoneLook; id: string; showIslands?: boolean }> = ({ pts, look, id, showIslands = true }) => {
  const at = useAt();
  const reach = useReach();
  const xy = pts.map((p) => ({ p: at(p), r: reach(p) })).filter((q): q is { p: [number, number]; r: number } => !!q.p && q.r > 0);
  if (!xy.length) return null;
  const land = Math.max(0, Math.min(1, look.land ?? 0)), dots = Math.max(0, Math.min(1, look.dots ?? 0));
  const lift = (look.lift ?? 0) * 14;
  const x0 = Math.min(...xy.map((q) => q.p[0] - q.r)), x1 = Math.max(...xy.map((q) => q.p[0] + q.r));
  const y0 = Math.min(...xy.map((q) => q.p[1] - q.r)), y1 = Math.max(...xy.map((q) => q.p[1] + q.r));
  const grow = 0.08 + 0.92 * land;
  return (
    <g opacity={Math.min(1, look.k ?? 1)}>
      {dots > 0 ? xy.map((q, i) => <circle key={`d${i}`} cx={q.p[0]} cy={q.p[1]} r={q.r} fill="#e8f6ff" opacity={0.5 * dots * (1 - land)} />) : null}
      {dots > 0 ? xy.map((q, i) => <circle key={`o${i}`} cx={q.p[0]} cy={q.p[1]} r={q.r} fill="none" stroke="#ffffff" strokeWidth={6} strokeDasharray="4 3" pathLength={100} opacity={dots * (1 - land)} />) : null}
      {land > 0 ? (
        <g transform={`translate(0,${-lift})`}>
          {lift > 0 ? xy.map((q, i) => <circle key={`s${i}`} cx={q.p[0]} cy={q.p[1] + lift + 6} r={q.r * grow} fill="#000" opacity={0.2} />) : null}
          {xy.map((q, i) => <circle key={`i${i}`} cx={q.p[0]} cy={q.p[1]} r={q.r * grow + 4} fill={INK} />)}
          {xy.map((q, i) => <circle key={`l${i}`} cx={q.p[0]} cy={q.p[1]} r={q.r * grow} fill={SAND} />)}
          {look.flag && (look.flagK ?? 0) > 0 ? (() => {
            const fk = Math.min(1, look.flagK ?? 0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, fwid = Math.min(170, Math.max(90, (x1 - x0) * 0.55)) * fk;
            return (
              <g>
                <Limb a={[cx - fwid / 2, cy + fwid * 0.45]} b={[cx - fwid / 2, cy - fwid * 0.75]} w={6} color="#6b4a2a" sw={2} />
                <FlagArt name={look.flag} x={cx - fwid / 2 + 3} y={cy - fwid * 0.75} w={fwid} h={fwid / 1.5} />
                <rect x={cx - fwid / 2 + 3} y={cy - fwid * 0.75} width={fwid} height={fwid / 1.5} fill="none" stroke={INK} strokeWidth={4} />
              </g>
            );
          })() : null}
          {look.glow ? xy.map((q, i) => <circle key={`g${i}`} cx={q.p[0]} cy={q.p[1]} r={q.r * grow} fill="#fff6c8" opacity={0.3 * look.glow!} />) : null}
        </g>
      ) : null}
      {showIslands ? xy.map((q, i) => <circle key={`a${i}`} cx={q.p[0]} cy={q.p[1] - lift * (land > 0 ? 1 : 0)} r={Math.max(4, q.r * 0.06)} fill="#f4ecd8" stroke={INK} strokeWidth={2} />) : null}
    </g>
  );
};

/** A sign on a post in screen space: a label and a big figure, dropping in with `k`, stamping with `pulse`. */
export const Sign: React.FC<{ x: number; y: number; label: string; value: string; k: number; pulse?: number; w?: number }> = ({ x, y, label, value, k, pulse = 0, w = 420 }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k) * (1 + 0.08 * pulse);
  return (
    <g transform={`translate(${x},${y - (1 - Math.min(1, k)) * 60}) scale(${q})`} opacity={Math.min(1, k * 2)}>
      <Limb a={[-w * 0.3, -150]} b={[-w * 0.3, -230]} w={6} color="#6b4a2a" sw={2} />
      <Limb a={[w * 0.3, -150]} b={[w * 0.3, -230]} w={6} color="#6b4a2a" sw={2} />
      <Block x={-w / 2} y={-150} w={w} h={190} fill="#f4e6c4" r={16} />
      <Txt x={0} y={-100} size={44} fill="#7a5a32" weight={800}>{label}</Txt>
      <Txt x={0} y={5} size={96} fill="#3a2a1a" weight={900}>{value}</Txt>
    </g>
  );
};

/** A coral atoll: a ring of sand and palms round a turquoise lagoon, popping up with `k`. */
export const Atoll: React.FC<{ x: number; y: number; s: number; k: number; t: number }> = ({ x, y, s, k, t }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x},${y}) scale(${q})`}>
      <ellipse cx={0} cy={0} rx={s} ry={s * 0.55} fill="#f2e2b0" stroke={INK} strokeWidth={5} />
      <ellipse cx={0} cy={0} rx={s * 0.72} ry={s * 0.36} fill="#6fd0c8" stroke={INK} strokeWidth={3} />
      <path d={`M${s * 0.55},${-s * 0.2} a${s},${s * 0.55} 0 0 1 ${s * 0.2},${s * 0.3}`} stroke={SEA} strokeWidth={s * 0.1} fill="none" />
      {[[-0.75, -0.1], [-0.3, -0.48], [0.35, -0.47], [0.8, 0.0], [0.1, 0.5]].map(([u, v], i) => (
        <g key={i} transform={`translate(${u! * s},${v! * s * 1.0})`}>
          <Limb a={[0, 0]} b={[s * 0.05, -s * 0.32]} w={s * 0.045} color="#8a6a3a" sw={2} />
          {[-50, -10, 30, 70, 110].map((a) => <path key={a} d={`M${s * 0.05},${-s * 0.32} q${Math.cos((a * Math.PI) / 180) * s * 0.12},${-s * 0.08} ${Math.cos((a * Math.PI) / 180) * s * 0.2},${s * 0.04}`} stroke="#3f8a3a" strokeWidth={s * 0.045} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(t / 12 + i) * 4})`} />)}
        </g>
      ))}
    </g>
  );
};

/** A shoal of fish swimming along with `t`. */
export const Fish: React.FC<{ x: number; y: number; s: number; k: number; t: number }> = ({ x, y, s, k, t }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x + ((t * 2) % 120) - 60},${y})`} opacity={Math.min(1, k * 2)}>
      {[[0, 0], [-1.3, 0.6], [-1.1, -0.7], [-2.4, 0.1]].map(([u, v], i) => (
        <g key={i} transform={`translate(${u! * s},${v! * s + Math.sin(t / 5 + i) * 4})`}>
          <ellipse cx={0} cy={0} rx={s * 0.5} ry={s * 0.25} fill="#f2a03a" stroke={INK} strokeWidth={3} />
          <path d={`M${-s * 0.45},0 L${-s * 0.8},${-s * 0.25} L${-s * 0.8},${s * 0.25} Z`} fill="#f2a03a" stroke={INK} strokeWidth={3} />
          <circle cx={s * 0.25} cy={-s * 0.05} r={s * 0.06} fill={INK} />
        </g>
      ))}
    </g>
  );
};

/** An oil rig standing in the sea, rising with `k`. */
export const Rig: React.FC<{ x: number; y: number; s: number; k: number; t: number }> = ({ x, y, s, k, t }) => {
  if (k <= 0) return null;
  const q = Math.min(1, k);
  return (
    <g transform={`translate(${x},${y}) scale(1,${q})`}>
      <Limb a={[-s * 0.3, 0]} b={[-s * 0.25, -s * 0.5]} w={s * 0.07} color="#7a7a8a" sw={3} />
      <Limb a={[s * 0.3, 0]} b={[s * 0.25, -s * 0.5]} w={s * 0.07} color="#7a7a8a" sw={3} />
      <Block x={-s * 0.4} y={-s * 0.62} w={s * 0.8} h={s * 0.14} fill="#c8102e" r={3} sw={3} />
      <path d={`M${-s * 0.15},${-s * 0.62} L0,${-s * 1.2} L${s * 0.15},${-s * 0.62} Z`} fill="none" stroke={INK} strokeWidth={4} />
      <Block x={s * 0.12} y={-s * 0.85} w={s * 0.25} h={s * 0.23} fill="#f4ecd8" r={2} sw={3} shadow={false} />
      <Glow x={s * 0.45} y={-s * 0.75} r={s * 0.25} color="#ffb347" o={0.5 + 0.2 * Math.sin(t / 3)} />
    </g>
  );
};

/** A dredger boat dropping a bucket to the seabed (`drop` 0..1). */
export const Dredger: React.FC<{ x: number; y: number; s: number; k: number; drop: number; t: number }> = ({ x, y, s, k, drop, t }) => {
  if (k <= 0) return null;
  const by = s * 0.1 + s * 0.6 * Math.min(1, drop);
  return (
    <g transform={`translate(${x},${y + Math.sin(t / 8) * 3}) scale(${Math.min(1, k)})`}>
      <Limb a={[s * 0.2, -s * 0.5]} b={[s * 0.2, by]} w={3} color={INK} sw={1} />
      <Block x={s * 0.08} y={by} w={s * 0.24} h={s * 0.16} fill="#7a7a8a" r={3} sw={3} />
      <path d={`M${-s * 0.6},${-s * 0.1} L${s * 0.6},${-s * 0.1} L${s * 0.45},${s * 0.12} L${-s * 0.45},${s * 0.12} Z`} fill="#3f6fb5" stroke={INK} strokeWidth={4} />
      <Block x={-s * 0.4} y={-s * 0.36} w={s * 0.35} h={s * 0.26} fill="#f4ecd8" r={3} sw={3} />
      <Limb a={[s * 0.1, -s * 0.1]} b={[s * 0.25, -s * 0.55]} w={s * 0.05} color="#f2b134" sw={3} />
    </g>
  );
};

/** A flag on a pole, waving. */
export const Pole: React.FC<{ x: number; y: number; flag: string; k: number; t: number; s?: number }> = ({ x, y, flag, k, t, s = 1 }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${Math.min(1, k) * s})`}>
      <Limb a={[0, 0]} b={[0, -160]} w={7} color="#6b4a2a" sw={2} />
      <g transform={`translate(4,-150) skewY(${3 * Math.sin(t / 7)})`}><FlagArt name={flag} x={0} y={0} w={96} h={64} /></g>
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
    </g>
  );
};

/** A question mark ball. */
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

/** A stamp with words, slamming in with `k`. */
export const Stamp: React.FC<{ x: number; y: number; text: string; k: number; rot?: number }> = ({ x, y, text, k, rot = -10 }) => {
  if (k <= 0) return null;
  const q = 1.5 - 0.5 * Math.min(1, k);
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${q})`} opacity={Math.min(1, k * 2)}>
      <Block x={-230} y={-60} w={460} h={120} fill="#f4e6c4" r={10} />
      <rect x={-216} y={-48} width={432} height={96} fill="none" stroke="#c8102e" strokeWidth={8} rx={8} />
      <Txt x={0} y={22} size={60} fill="#c8102e" weight={900}>{text}</Txt>
    </g>
  );
};

/** Waves breaking round a point (small arcs pulsing outward with `t`). */
export const Surf: React.FC<{ x: number; y: number; r: number; k: number; t: number }> = ({ x, y, r, k, t }) => {
  if (k <= 0) return null;
  const ph = (t % 40) / 40;
  return (
    <g opacity={Math.min(1, k) * (1 - ph)}>
      <circle cx={x} cy={y} r={r * (1 + 0.15 * ph)} fill="none" stroke="#ffffff" strokeWidth={4} strokeDasharray="18 14" />
    </g>
  );
};

export const useCountry = useCountryPath;
export const KZ_FADE = (k: number) => 1 - Math.max(0, Math.min(1, k));
export default Map;
