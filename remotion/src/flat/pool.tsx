// The in-ground pool (How Your House Works, 2026-12-26, first used by v-20261226-92): a concrete pool shell cut open in
// its hole, the water in it, the one-way relief valve in its deep-end floor, and the hole it leaves in the soil when it
// lifts. Pure functions of their props and `t`; no figures here.
//
//   poolGeo     the shell's outline (outer and inner), the floor valve's point, the coping ends
//   PoolHole    the cavity in the soil the shell sits in (drawn under the shell, after the soil): dark, with
//               groundwater in it to `water` (a y in px)
//   PoolCut     the shell itself: concrete walls with a bevel, tile line, coping, a ladder, the water inside to `water`
//               0..1, the valve (`valve` 0..1 open, bubbles coming in), lifted by `lift` px and tilted `tilt` degrees;
//               `plaster` the inside colour, `crack` 0..1 a crack running up the shell from the deep end's floor (the cut
//               concrete shows its stones, the plaster is shaded, the water darkens with depth); `children` drawn on the shell (they rise and tilt with it)
//   Rowboat     a small rowboat on a lake, bobbing (the comparison in the floating line)
import React, { useId, useMemo } from "react";
import { Block, INK, Limb, STROKE, rng, shade } from "./kit";
import { Bubbles, WATER, WATER_DEEP, specks } from "./house";

type Pt = [number, number];
const pts = (a: Pt[]) => a.map((p) => p.join(",")).join(" ");

/** (x, y) is the shell's left top corner at the lawn's surface, `w` its length, `ds`/`dd` its shallow and deep depths. */
export function poolGeo(x: number, y: number, w: number, ds = 260, dd = 440, th = 34) {
  const outer: Pt[] = [[x, y], [x, y + ds], [x + w * 0.45, y + ds], [x + w * 0.72, y + dd], [x + w, y + dd], [x + w, y]];
  const inner: Pt[] = [[x + th, y], [x + th, y + ds - th], [x + w * 0.45 - th * 0.3, y + ds - th], [x + w * 0.72 - th * 0.4, y + dd - th], [x + w - th, y + dd - th], [x + w - th, y]];
  return { outer, inner, valve: [x + w * 0.86, y + dd - th] as Pt, deep: [x + w * 0.86, y + dd] as Pt, ds, dd, th, x, y, w };
}

/** The cavity in the soil the shell sits in, with groundwater in it from the y `water` down. */
export const PoolHole: React.FC<{ x: number; y: number; w: number; ds?: number; dd?: number; water?: number; t: number }> = ({ x, y, w, ds, dd, water, t }) => {
  const g = poolGeo(x, y, w, ds, dd);
  const id = `phole-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <g>
      <defs><clipPath id={id}><polygon points={pts(g.outer)} /></clipPath></defs>
      <polygon points={pts(g.outer)} fill="#3e2c1e" stroke={INK} strokeWidth={STROKE} />
      {water !== undefined ? (
        <g clipPath={`url(#${id})`}>
          <rect x={x - 10} y={water + Math.sin(t / 8) * 4} width={w + 20} height={g.dd + 40} fill={WATER} opacity={0.75} />
          <rect x={x - 10} y={water + Math.sin(t / 8) * 4} width={w + 20} height={8} fill="#bfe6ff" />
        </g>
      ) : null}
    </g>
  );
};

/**
 * The pool shell cut open. `water` 0..1 how full (to the tile line at 1), `lift` px it has risen, `tilt` degrees it has
 * rocked, `valve` 0..1 how open the floor valve's flap is (`inflow` 0..1 bubbles of groundwater coming through it),
 * `stuck` draws the valve jammed shut (dark, crusted). `crack` 0..1 runs a crack through the floor and up the slope.
 */
export const PoolCut: React.FC<{
  x: number; y: number; w: number; ds?: number; dd?: number; t: number; water?: number; lift?: number; tilt?: number; valve?: number; inflow?: number;
  stuck?: boolean; ladder?: boolean; glowValve?: number; plaster?: string; crack?: number; children?: React.ReactNode;
}> = ({ x, y, w, ds, dd, t, water = 1, lift = 0, tilt = 0, valve = 0, inflow = 0, stuck = false, ladder = true, glowValve = 0, plaster = "#e9f3f7", crack = 0, children }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const g = poolGeo(x, y, w, ds, dd);
  const id = `pcut-${uid}`;
  // stones and sand in the cut concrete, and the crack's zigzag, both seeded
  const stone = useMemo(() => ({
    dark: specks("pool-dark", 260, x, y, w, g.dd), light: specks("pool-light", 200, x, y, w, g.dd), sand: specks("pool-sand", 420, x, y, w, g.dd),
  }), [x, y, w, g.dd]);
  const crackD = useMemo(() => {
    const R = rng("pool-crack");
    const a: Pt = [x + w * 0.79, y + g.dd], b: Pt = [x + w * 0.52, y + g.ds - g.th + (g.dd - g.ds) * 0.28];
    const mid: Pt = [x + w * 0.715, y + g.dd - g.th];
    const line = (p: Pt, q: Pt, n: number) => Array.from({ length: n }, (_, i) => {
      const u = (i + 1) / n, j = i + 1 < n ? 1 : 0;
      return `L${(p[0] + (q[0] - p[0]) * u + j * (R() - 0.5) * 22).toFixed(1)},${(p[1] + (q[1] - p[1]) * u - j * R() * 16).toFixed(1)}`;
    }).join(" ");
    return `M${a[0]},${a[1]} ${line(a, mid, 3)} ${line(mid, b, 9)}`;
  }, [x, y, w, g.dd, g.ds, g.th]);
  const ck = Math.max(0, Math.min(1, crack));
  const bottom = y + g.dd - g.th;
  const top = y + 60;                                  // the water line when full (under the tiles)
  const lvl = bottom - (bottom - top) * Math.max(0, Math.min(1, water));
  const [vx, vy] = g.valve;
  const cx = x + w / 2, cy = y + g.dd / 2;
  return (
    <g transform={`translate(0 ${-lift}) rotate(${tilt} ${cx} ${cy})`}>
      <defs>
        <clipPath id={id}><polygon points={pts(g.inner)} /></clipPath>
        <clipPath id={`${id}o`}><polygon points={pts(g.outer)} /></clipPath>
        <linearGradient id={`${id}p`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(plaster, 0.35)} />
          <stop offset="1" stopColor={shade(plaster, -0.2)} />
        </linearGradient>
        <linearGradient id={`${id}w`} gradientUnits="userSpaceOnUse" x1={x} y1={top} x2={x} y2={bottom}>
          <stop offset="0" stopColor={shade(WATER, 0.22)} />
          <stop offset="0.45" stopColor={WATER} />
          <stop offset="1" stopColor={shade(WATER_DEEP, -0.2)} />
        </linearGradient>
      </defs>
      {/* concrete walls and floor */}
      <polygon points={pts(g.outer)} fill="#c7c1b6" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <g clipPath={`url(#${id}o)`}>
        <path d={stone.sand} fill="none" stroke="#a39c90" strokeWidth={4} strokeLinecap="round" />
        <path d={stone.dark} fill="none" stroke="#938b7e" strokeWidth={11} strokeLinecap="round" />
        <path d={stone.light} fill="none" stroke="#e0dacd" strokeWidth={9} strokeLinecap="round" />
      </g>
      <polygon points={pts(g.outer)} fill="none" stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
      <polygon points={pts(g.inner)} fill={`url(#${id}p)`} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {/* the plaster coat's edge catching the light, just inside the shell */}
      <g clipPath={`url(#${id})`}><polyline points={pts(g.inner)} fill="none" stroke="#ffffff" strokeWidth={16} opacity={0.6} strokeLinejoin="round" /></g>
      {/* the rebar dots in the cut concrete */}
      {g.outer.slice(0, -1).map((p, i) => {
        const q = g.outer[i + 1]!, n = Math.max(2, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 70));
        return Array.from({ length: n }, (_, j) => {
          const a = (j + 0.5) / n, ix = g.inner[i]!, iq = g.inner[i + 1]!;
          const px = (p[0] + (q[0] - p[0]) * a + ix[0] + (iq[0] - ix[0]) * a) / 2, py = (p[1] + (q[1] - p[1]) * a + ix[1] + (iq[1] - ix[1]) * a) / 2;
          return <circle key={`${i}-${j}`} cx={px} cy={py} r={4} fill="#6b6459" />;
        });
      })}
      {/* water inside */}
      <g clipPath={`url(#${id})`}>
        {water > 0.01 ? (
          <g>
            <rect x={x} y={lvl + Math.sin(t / 9) * 4} width={w} height={g.dd + 20} fill={`url(#${id}w)`} opacity={0.94} />
            <path d={`M${x},${lvl + Math.sin(t / 9) * 4} ${Array.from({ length: Math.ceil(w / 40) + 1 }, (_, i) => `L${x + i * 40},${lvl + Math.sin(t / 9) * 4 + Math.sin(t / 6 + i * 0.9) * 5}`).join(" ")}`} fill="none" stroke="#d6f0ff" strokeWidth={7} />
            {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${x + 80 + i * w * 0.18},${bottom - 30 - (i % 2) * 40} q30,-14 60,0 q30,14 60,0`} fill="none" stroke="#bfe6ff" strokeWidth={4} opacity={0.5} transform={`translate(${Math.sin(t / 30 + i) * 20} 0)`} />)}
          </g>
        ) : null}
        <Bubbles x={vx - 60} y={lvl} w={120} h={Math.max(20, vy - lvl)} k={inflow} t={t} seed="pinflow" r={10} />
      </g>
      {/* the crack: through the floor's concrete, then up the slope */}
      {ck > 0 ? (
        <g>
          <path d={crackD} pathLength={1} fill="none" stroke={INK} strokeWidth={4 + 8 * ck} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={`${ck.toFixed(3)} 2`} />
          <path d={crackD} pathLength={1} fill="none" stroke="#ffffff" strokeWidth={3} strokeLinejoin="round" strokeDasharray={`${ck.toFixed(3)} 2`} transform="translate(-6 -5)" opacity={0.5} />
        </g>
      ) : null}
      {/* tile band and coping */}
      <rect x={x + g.th} y={y} width={w - 2 * g.th} height={40} fill="#3e8fc4" opacity={0.85} />
      {Array.from({ length: Math.round((w - 2 * g.th) / 40) }, (_, i) => <line key={i} x1={x + g.th + i * 40} y1={y} x2={x + g.th + i * 40} y2={y + 40} stroke="#2a6c99" strokeWidth={3} />)}
      <Block x={x - 30} y={y - 22} w={g.th + 60} h={26} fill="#e8e1d2" shadow="bottom" sw={5} />
      <Block x={x + w - g.th - 30} y={y - 22} w={g.th + 60} h={26} fill="#e8e1d2" shadow="bottom" sw={5} />
      {/* the ladder at the deep end */}
      {ladder ? (
        <g>
          <path d={`M${x + w - g.th - 120},${y - 60} Q${x + w - g.th - 120},${y - 110} ${x + w - g.th - 70},${y - 100} L${x + w - g.th - 60},${y + 220}`} fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" />
          <path d={`M${x + w - g.th - 120},${y - 60} Q${x + w - g.th - 120},${y - 110} ${x + w - g.th - 70},${y - 100} L${x + w - g.th - 60},${y + 220}`} fill="none" stroke="#d9dde3" strokeWidth={9} strokeLinecap="round" />
          {[60, 130, 200].map((dy) => <Limb key={dy} a={[x + w - g.th - 90, y + dy]} b={[x + w - g.th - 50, y + dy]} w={8} color="#d9dde3" sw={3} />)}
        </g>
      ) : null}
      {/* the one-way valve in the deep-end floor: a grate on a short pipe, a flap hinged to open upward */}
      {glowValve > 0 ? <circle cx={vx} cy={vy - 10} r={80} fill="#fff6a8" opacity={0.35 * glowValve} /> : null}
      <rect x={vx - 26} y={vy - 4} width={52} height={g.th + 8} fill="#7d8593" stroke={INK} strokeWidth={4} />
      <g transform={`rotate(${-70 * Math.max(0, Math.min(1, valve))} ${vx - 40} ${vy - 6})`}>
        <rect x={vx - 42} y={vy - 16} width={84} height={14} rx={5} fill={stuck ? "#5b4a3a" : "#e0e4ea"} stroke={INK} strokeWidth={4} />
      </g>
      {stuck ? <rect x={vx - 46} y={vy - 22} width={92} height={10} fill="#8a6a3a" opacity={0.8} /> : null}
      {children}
    </g>
  );
};

/** A small rowboat bobbing on a strip of lake at (x, y) (the waterline), `s` its scale. */
export const Rowboat: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => {
  const bob = Math.sin(t / 12) * 6 * s;
  return (
    <g>
      <rect x={x - 260 * s} y={y} width={520 * s} height={180 * s} fill={WATER} stroke={INK} strokeWidth={5} />
      <path d={`M${x - 260 * s},${y + 4} ${Array.from({ length: 14 }, (_, i) => `L${x - 260 * s + i * 40 * s},${y + Math.sin(t / 7 + i) * 4}`).join(" ")}`} fill="none" stroke="#d6f0ff" strokeWidth={6} />
      <g transform={`translate(0 ${bob}) rotate(${Math.sin(t / 15) * 3} ${x} ${y})`}>
        <path d={`M${x - 170 * s},${y - 50 * s} L${x + 170 * s},${y - 50 * s} Q${x + 140 * s},${y + 40 * s} ${x + 60 * s},${y + 40 * s} L${x - 90 * s},${y + 40 * s} Q${x - 160 * s},${y + 30 * s} ${x - 170 * s},${y - 50 * s} Z`} fill="#c0703a" stroke={INK} strokeWidth={6} />
        <rect x={x - 170 * s} y={y - 58 * s} width={340 * s} height={16 * s} fill="#8a4a24" stroke={INK} strokeWidth={4} />
        <Limb a={[x - 40 * s, y - 50 * s]} b={[x - 160 * s, y + 60 * s]} w={10 * s} color="#d9b27a" sw={3} />
      </g>
    </g>
  );
};
