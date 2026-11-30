// Shared pieces for "Who owns an island that didn't exist yesterday? Iceland found out" (Surtsey; device: flood or
// grow). The channel's vintage map of Iceland's south coast, the Westman Islands drawn small, the new island as a black
// blob that grows and shrinks on its real spot, Iceland's sea as a pale band, and the things on and around it.
import React from "react";
import { Ball, Block, Glow, INK, Limb, Txt } from "../../flat/kit";
import { WorldMap, country, useAt, useMap, type Fill } from "../../flat/map";
import { FlagArt } from "../../flat/flags";
import { Char } from "../../flat/cast";

export type LL = [number, number];
export type Frame = { center: LL; scale: number };

export const SURTSEY: LL = [-20.605, 63.303];
export const HEIMAEY: LL = [-20.27, 63.43];
export const ROCK = "#2e2a30";

export const ICE: Frame = { center: [-19.0, 64.2], scale: 5000 };
export const BASE: Frame = { center: [-20.45, 63.40], scale: 45000 };
export const CLOSE: Frame = { center: [-20.5, 63.345], scale: 60000 };
export const COAST = BASE;
export const SPOT = CLOSE;

/** the Westman Islands, drawn small (simplified): Heimaey and three skerries */
const WESTMAN: { at: LL; r: number }[] = [{ at: HEIMAEY, r: 1 }, { at: [-20.42, 63.4], r: 0.35 }, { at: [-20.17, 63.48], r: 0.3 }, { at: [-20.52, 63.37], r: 0.25 }];

export const mix = (a: Frame, b: Frame, k: number): Frame => ({
  center: [a.center[0] + (b.center[0] - a.center[0]) * k, a.center[1] + (b.center[1] - a.center[1]) * k],
  scale: a.scale * Math.pow(b.scale / a.scale, k),
});

/** the km a pixel is at this map's scale, near Surtsey */
export const useKm = (): number => {
  const at = useAt();
  const a = at(SURTSEY), b = at([SURTSEY[0] + 1, SURTSEY[1]]);
  return a && b ? (b[0] - a[0]) / 49.9 : 1;
};

export const Map: React.FC<{ f: Frame; colors?: Record<string, Fill>; children?: React.ReactNode }> = ({ f, colors = {}, children }) => (
  <WorldMap w={1080} h={1920} center={f.center} scale={f.scale} kind="flat" look="vintage" political={0.35} detail="50m" only={["Iceland", "Greenland", "Faeroe Is."]} colors={colors}>
    {children}
  </WorldMap>
);

/** Renders `draw(x, y)` at a [lon, lat]. */
export const On: React.FC<{ at: LL; draw: (x: number, y: number) => React.ReactNode }> = ({ at, draw }) => {
  const xy = useAt()(at);
  return xy ? <>{draw(xy[0], xy[1])}</> : null;
};

/** The Westman Islands (each a small inked blob, about `km` across scaled by the map). */
export const Westman: React.FC = () => {
  const at = useAt();
  const km = useKm();
  return (
    <g>
      {WESTMAN.map((w, i) => {
        const p = at(w.at);
        if (!p) return null;
        const r = Math.max(6, 2.6 * km * w.r);
        return <ellipse key={i} cx={p[0]} cy={p[1]} rx={r * 1.25} ry={r} fill="#c9b98a" stroke="#4a3218" strokeWidth={Math.max(2, r * 0.12)} />;
      })}
    </g>
  );
};

/** Wave crests drifting over the open sea in the lower part of the frame (screen space), so the sea is never a flat sheet. */
export const SeaTexture: React.FC<{ t: number; top?: number }> = ({ t, top = 700 }) => (
  <g opacity={0.55}>
    {Array.from({ length: 40 }).map((_, i) => {
      const col = i % 5, row = Math.floor(i / 5);
      const x = 40 + col * 230 + (row % 2) * 115 + Math.sin(t / 25 + i) * 18, y = top + row * 160 + ((i * 37) % 50);
      return <path key={i} d={`M${x - 40},${y} q20,-16 40,0 q20,16 40,0`} fill="none" stroke="#e7f3f5" strokeWidth={6} strokeLinecap="round" />;
    })}
  </g>
);

/** The fixed scenery: the Westman Islands with Heimaey's town and its name, and Iceland's flag on the mainland coast. */
export const Scenery: React.FC<{ t: number; label?: number; sea?: number }> = ({ t, label = 1, sea = 760 }) => {
  const at = useAt();
  const h = at(HEIMAEY), c = at([-20.15, 63.6]);
  const km = useKm();
  return (
    <g>
      {sea > 0 ? <SeaTexture t={t} top={sea} /> : null}
      <Westman />
      {h ? (
        <g>
          {[[-0.6, -0.2], [-0.1, -0.5], [0.4, -0.1], [0.1, 0.3]].map(([dx, dy], i) => {
            const x = h[0] + dx! * 2.4 * km, y = h[1] + dy! * 2 * km, s = Math.max(14, km * 0.9);
            return <g key={i}><rect x={x - s / 2} y={y - s * 0.6} width={s} height={s * 0.6} fill="#efe4cf" stroke={INK} strokeWidth={2} /><path d={`M${x - s * 0.6},${y - s * 0.55} L${x},${y - s} L${x + s * 0.6},${y - s * 0.55} Z`} fill="#b5452f" stroke={INK} strokeWidth={2} /></g>;
          })}
          {label > 0 ? <text x={h[0]} y={h[1] + 3.6 * km + 30} textAnchor="middle" fontFamily="Poppins" fontWeight={800} fontSize={46} fill="#ffffff" stroke={INK} strokeWidth={7} paintOrder="stroke" opacity={label}>HEIMAEY</text> : null}
        </g>
      ) : null}
      {c ? <Pole x={c[0]} y={c[1]} flag="Iceland" k={1} t={t} s={0.9} /> : null}
    </g>
  );
};

/** Iceland's own sea: a pale band round the coast and the Westman Islands, `km` wide, drawn in with `k`. */
export const OwnSea: React.FC<{ k: number; kmWide?: number }> = ({ k, kmWide = 45 }) => {
  const { path } = useMap();
  const at = useAt();
  const km = useKm();
  const c = country("Iceland", "50m");
  if (!c || k <= 0) return null;
  const d = path(c as never) ?? "";
  const w = 2 * kmWide * km * Math.min(1, k);
  return (
    <g opacity={0.75}>
      <path d={d} fill="#a9dbe8" stroke="#a9dbe8" strokeWidth={w} strokeLinejoin="round" />
      {WESTMAN.map((m, i) => {
        const p = at(m.at);
        return p ? <circle key={i} cx={p[0]} cy={p[1]} r={kmWide * km * Math.min(1, k)} fill="#a9dbe8" /> : null;
      })}
    </g>
  );
};

/** A wobbly island outline of radius r (pixels) at (x, y); `seed` shapes it. */
export const blob = (x: number, y: number, r: number, seed = 1, n = 14): string =>
  Array.from({ length: n }).map((_, i) => {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + 0.16 * Math.sin(i * 2.3 + seed) + 0.1 * Math.cos(i * 3.7 + seed * 2));
    return `${i ? "L" : "M"}${(x + Math.cos(a) * rr * 1.15).toFixed(1)},${(y + Math.sin(a) * rr * 0.9).toFixed(1)}`;
  }).join(" ") + " Z";

/** The new island: a black blob of radius r with a grey ash rim, a crater, steam (`steam`) and a traced coast (`trace`). */
export const Isle: React.FC<{ x: number; y: number; r: number; t: number; steam?: number; trace?: number; lava?: number; flash?: number }> = ({ x, y, r, t, steam = 0, trace = 0, lava = 0, flash = 0 }) => {
  if (r <= 0.5) return null;
  const d = blob(x, y, r, 1.3);
  return (
    <g>
      {[1.35, 1.18].map((f, i) => <path key={f} d={blob(x, y, r * f * (1 + 0.02 * Math.sin(t / 9 + i)), 1.3)} fill="none" stroke="#eaf6f8" strokeWidth={Math.max(3, r * 0.08)} opacity={0.5 + i * 0.2} />)}
      <path d={blob(x, y, r * 1.08, 1.3)} fill="#8a8390" />
      <path d={d} fill={ROCK} stroke={INK} strokeWidth={Math.max(3, r * 0.06)} strokeLinejoin="round" />
      <circle cx={x - r * 0.05} cy={y - r * 0.05} r={r * 0.32} fill="#4a4248" stroke={INK} strokeWidth={Math.max(2, r * 0.04)} />
      {lava > 0 ? <circle cx={x - r * 0.05} cy={y - r * 0.05} r={r * 0.2 * Math.min(1, lava)} fill="#ff6a2a" /> : null}
      {lava > 0 ? <Glow x={x} y={y} r={r * 0.9} color="#ff7a3a" o={0.45 * Math.min(1, lava)} /> : null}
      {flash > 0 ? <path d={d} fill="#fff6c8" opacity={0.5 * flash} /> : null}
      {trace > 0 ? <path d={d} fill="none" stroke="#ffe08a" strokeWidth={Math.max(5, r * 0.07)} pathLength={1} strokeDasharray={`${Math.min(1, trace)} 1`} strokeLinejoin="round" strokeLinecap="round" /> : null}
      {steam > 0 ? [0, 1, 2, 3].map((i) => {
        const cy = y - r * 0.3 - ((t * 2.2 + i * 40) % 160) * (r / 60) - i * r * 0.3;
        return <circle key={i} cx={x + Math.sin(t / 9 + i) * r * 0.3} cy={cy} r={(r * 0.35 + i * r * 0.12) * Math.min(1, steam)} fill={i % 2 ? "#6a6470" : "#d9d5dc"} stroke={INK} strokeWidth={3} opacity={0.85 - i * 0.12} />;
      }) : null}
    </g>
  );
};

/** A column of black smoke rising from the sea, `k` 0..1 how tall. */
export const Smoke: React.FC<{ x: number; y: number; s: number; k: number; t: number }> = ({ x, y, s, k, t }) => {
  if (k <= 0) return null;
  return (
    <g>
      {Array.from({ length: 7 }).map((_, i) => {
        const f = i / 6;
        if (f > k) return null;
        return <circle key={i} cx={x + Math.sin(t / 12 + i) * s * 0.15 + f * s * 0.3} cy={y - f * s * 2.2} r={s * (0.28 + f * 0.35)} fill={i % 2 ? "#3a3640" : "#55505a"} stroke={INK} strokeWidth={4} opacity={0.92 - f * 0.25} />;
      })}
    </g>
  );
};

/** A red glow spreading under the water with bubbles boiling up. */
export const Under: React.FC<{ x: number; y: number; r: number; k: number; t: number; boil?: number }> = ({ x, y, r, k, t, boil = 0 }) => {
  if (k <= 0) return null;
  return (
    <g>
      <Glow x={x} y={y} r={r * Math.min(1, k)} color="#ff4a2a" o={0.7} />
      {boil > 0 ? Array.from({ length: 9 }).map((_, i) => {
        const ph = ((t * 1.6 + i * 23) % 60) / 60;
        return <circle key={i} cx={x + Math.cos(i * 2.1) * r * 0.5} cy={y + Math.sin(i * 1.7) * r * 0.35 - ph * 20} r={(6 + (i % 3) * 5) * (1 - ph) * Math.min(1, boil)} fill="none" stroke="#f4fbfc" strokeWidth={4} />;
      }) : null}
    </g>
  );
};

/** A fishing boat seen from the side, rocking. */
export const Boat: React.FC<{ x: number; y: number; s: number; t: number; crew?: number; label?: string }> = ({ x, y, s, t, crew = 0, label }) => (
  <g transform={`translate(${x},${y + Math.sin(t / 9) * 4}) rotate(${Math.sin(t / 11) * 3})`}>
    <path d={`M${-s * 0.6},${-s * 0.15} L${s * 0.62},${-s * 0.2} L${s * 0.45},${s * 0.15} L${-s * 0.5},${s * 0.15} Z`} fill="#2f5d8a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <Block x={-s * 0.3} y={-s * 0.5} w={s * 0.32} h={s * 0.32} fill="#f4ecd8" r={4} sw={3} />
    <Limb a={[s * 0.25, -s * 0.2]} b={[s * 0.25, -s * 0.85]} w={5} color="#4a3218" sw={2} />
    {label ? <Txt x={s * 0.15} y={-s * 0.02} size={Math.max(44, s * 0.16)} fill="#fff" weight={900}>{label}</Txt> : null}
    {crew > 0 ? [0, 1].map((i) => <Char key={i} x={s * (0.1 + i * 0.2)} y={-s * 0.2} s={s * 0.13 * Math.min(1, crew)} top="#f2b134" hat="#c8102e" hair="cap" armR={[150, 20]} face="shock" />) : null}
  </g>
);

/** A wooden signpost with a label and a big figure. */
export const Sign: React.FC<{ x: number; y: number; label: string; value: string; k: number; flip?: number; w?: number }> = ({ x, y, label, value, k, flip = 0, w = 380 }) => {
  if (k <= 0) return null;
  const sy = Math.abs(Math.cos(flip * Math.PI));
  return (
    <g transform={`translate(${x},${y}) scale(${Math.min(1, k)})`}>
      <Limb a={[0, 0]} b={[0, 170]} w={14} color="#6b4a2a" sw={3} />
      <g transform={`scale(1,${Math.max(0.05, sy)})`}>
        <Block x={-w / 2} y={-190} w={w} h={200} fill="#f4e6c4" r={16} />
        <Txt x={0} y={-140} size={44} fill="#7a5a32" weight={800}>{label}</Txt>
        <Txt x={0} y={-48} size={104} fill="#3a2a1a" weight={900}>{value}</Txt>
      </g>
    </g>
  );
};

/** A flag on a pole, waving with `t`; `lower` pulls it down. */
export const Pole: React.FC<{ x: number; y: number; flag: string; k: number; t: number; s?: number; lower?: number }> = ({ x, y, flag, k, t, s = 1, lower = 0 }) => {
  if (k <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${Math.min(1, k) * s})`}>
      <Limb a={[0, 0]} b={[0, -170]} w={7} color="#6b4a2a" sw={2} />
      <g transform={`translate(4,${-160 + 100 * lower}) skewY(${3 * Math.sin(t / 7)})`}>
        <FlagArt name={flag} x={0} y={0} w={105} h={70} />
      </g>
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

/** Rings of foam breaking round a point. */
export const Foam: React.FC<{ x: number; y: number; r: number; t: number; k?: number }> = ({ x, y, r, t, k = 1 }) => {
  if (k <= 0) return null;
  return (
    <g opacity={Math.min(1, k)}>
      {[0, 1, 2].map((i) => {
        const ph = ((t + i * 20) % 60) / 60;
        return <ellipse key={i} cx={x} cy={y} rx={r * (0.6 + ph)} ry={r * 0.8 * (0.6 + ph)} fill="none" stroke="#f4fbfc" strokeWidth={6} opacity={1 - ph} />;
      })}
    </g>
  );
};

/** Waves on the sea, rocking. */
export const Waves: React.FC<{ x: number; y: number; t: number; n?: number; gap?: number; k?: number; big?: number }> = ({ x, y, t, n = 6, gap = 90, k = 1, big = 1 }) => {
  if (k <= 0) return null;
  return (
    <g opacity={0.9 * Math.min(1, k)}>
      {Array.from({ length: n }).map((_, i) => {
        const dx = (i % 3) * gap - gap + Math.sin(t / 14 + i) * 14, dy = Math.floor(i / 3) * 70 + ((i * 37) % 30);
        const s = 36 * big;
        return <path key={i} d={`M${x + dx - s},${y + dy} q${s / 2},${-s * 0.45} ${s},0 q${s / 2},${s * 0.45} ${s},0`} fill="none" stroke="#e7f3f5" strokeWidth={6 * Math.sqrt(big)} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** A reporter: a small figure, a camera in hand. */
export const Reporter: React.FC<{ x: number; y: number; s: number; coat: string; cam?: number; armR?: [number, number] }> = ({ x, y, s, coat, cam = 0, armR = [60, 60] }) => (
  <g>
    <Char x={x} y={y} s={s} top={coat} pants="#2a2a3a" outfit="suit" hair="side" face="grin" armR={armR}
      holdR={(h) => <g transform={`translate(${h[0]},${h[1]})`}><Block x={-s * 0.16} y={-s * 0.12} w={s * 0.32} h={s * 0.22} fill="#2a2a2a" r={3} sw={2} shadow={false} /></g>} />
    {cam > 0 ? <Glow x={x + s * 0.4} y={y - s * 1.7} r={s * 1.2} color="#ffffff" o={0.9 * cam} /> : null}
  </g>
);

/** A small seabird in flight. */
export const Bird: React.FC<{ x: number; y: number; s: number; flap: number }> = ({ x, y, s, flap }) => (
  <path d={`M${x - s},${y + Math.sin(flap) * s * 0.4} Q${x - s * 0.4},${y - s * 0.4} ${x},${y} Q${x + s * 0.4},${y - s * 0.4} ${x + s},${y + Math.sin(flap) * s * 0.4}`} fill="none" stroke="#f4fbfc" strokeWidth={6} strokeLinecap="round" />
);

const props = { SURTSEY };
export default props;
