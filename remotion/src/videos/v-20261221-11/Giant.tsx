// Payoff: "No island nations, no city-states: the Seychelles fits inside it {area_ratio} times." Close on Suriname,
// still in its flag: on "island" the island chips on the shelf are struck through, on "city-states" the Vatican's
// too; on "Seychelles" one Seychelles chip drops onto Suriname at true scale, and on "fits" copies of it spill out
// row by row until they cover the country, the count computed from the two areas (params.fig) rolling up on a sign.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { INK, Stage, countText, motion } from "../../flat/kit";
import { Ring, Sign, Stamp } from "../../flat/life";
import { country, useMap } from "../../flat/map";
import { Map, SEA, SeyChip, Shelf, mix, type Frame, type LL } from "./props";

// One Seychelles (457 km², its area as a square) on the map's grid: 0.1925 degrees a side near the equator. The
// cells whose middles fall inside Suriname's real outline are the ones the chips fill, so the picture IS the fit.
const CELL = 0.1925;
const inside = (p: LL, ring: number[][]): boolean => {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!, [xj, yj] = ring[j]!;
    if ((yi! > p[1]) !== (yj! > p[1]) && p[0] < ((xj! - xi!) * (p[1] - yi!)) / (yj! - yi!) + xi!) c = !c;
  }
  return c;
};
const FIRST: LL = [-55.9, 4.1];
const CELLS: { at: LL; d: number }[] = (() => {
  const g = country("Suriname")?.geometry;
  const ring = g && g.type === "Polygon" ? (g.coordinates[0] as number[][]) : [];
  const out: { at: LL; d: number }[] = [];
  for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++) {
    const at: LL = [FIRST[0] + i * CELL, FIRST[1] + j * CELL];
    if (ring.length && inside(at, ring)) out.push({ at, d: Math.hypot(i, j) });
  }
  return out.sort((a, b) => a.d - b.d);
})();

/** The chips land cell by cell outward from the first one, each dropping in with a squash and settling, until they
 * cover Suriname's own outline. */
const ChipFill: React.FC<{ t: number; start: number; dur: number; f: Frame }> = ({ t, start, dur, f }) => {
  const { proj } = useMap();
  const px = (CELL * f.scale * Math.PI) / 180;
  const maxD = CELLS.length ? CELLS[CELLS.length - 1]!.d : 1;
  return (
    <g>
      {CELLS.map((c, i) => {
        const at = start + (c.d / maxD) * dur;
        if (t < at) return null;
        const xy = proj(c.at);
        if (!xy) return null;
        const p = Math.min(1, (t - at) / 6);
        const drop = (1 - p) * px * 1.4;
        const s = p < 1 ? 0.6 + 0.6 * p : 1 + 0.12 * Math.max(0, 1 - (t - at - 6) / 5);
        return <g key={i} transform={`translate(${xy[0]} ${xy[1] - drop}) scale(${s})`} opacity={Math.min(1, p * 2)}><SeyChip s={px * 0.94} /></g>;
      })}
    </g>
  );
};

const FROM: Frame = { center: [-55.9, 3.7], scale: 5600 };
const TO: Frame = { center: [-55.9, 4.1], scale: 8800 };
const SHELF = ["Vatican", "Nauru", "St. Kitts and Nevis", "Maldives", "Seychelles"];

const Giant: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const fig = (p.beat.params as { fig?: { ratio?: string } }).fig ?? {};
  const ha = m.at("half", 140), na = m.at("nations", 16), ti = m.at("times", 110);
  const is = m.at("island", 6), cs = m.at("citystates", 30), se = m.at("seychelles", 50), fi = m.at("fits", 62), ins = m.at("inside", 70);
  const f0 = mix(FROM, TO, m.lerp([se - 6, se + 16], [0, 1]));
  const f: Frame = { center: f0.center, scale: f0.scale * (1 - 0.12 * m.lerp([ti, ti + 16], [0, 1])) };
  const cell = (CELL * f.scale * Math.PI) / 180;            // one Seychelles (its area as a square) at the map's scale
  const fillDur = Math.max(30, ti - fi);
  const roll = m.lerp([fi, ins + 30], [0, 1]);   // the count lands as it is said; the grid keeps filling
  const strike = (i: number) => (i === 0 ? m.lerp([cs, cs + 8], [0, 1]) : m.lerp([is + i * 2, is + i * 2 + 8], [0, 1]));
  const w = 132, gap = 22, x0 = 540 - (5 * w + 4 * gap) / 2;
  return (
    <Stage p={p} bg={SEA} vignette={0.3}>
      <g transform={`translate(540 960) scale(${1.02 + m.wave(90, 0.01)}) translate(-540 -960)`}>
        <Map f={f} colors={{ Suriname: { fill: "#377e3f", k: 1, flag: "Suriname" }, Guyana: { fill: "#6aa35a", k: 0.4 }, Brazil: { fill: "#6aa35a", k: 0.4 }, "French Guiana": { fill: "#6aa35a", k: 0.25 } }}>
          {m.t >= se ? (() => {
            // the Seychelles flag from earlier drops in big, named, then shrinks to its true size on Suriname
            const k = m.pop(se), sh = m.lerp([se + 10, se + 26], [0, 1]);
            const big = 260, size = big + (cell * 0.94 - big) * sh;
            return (
              <g transform={`translate(540 ${960 - (1 - k) * 360})`}>
                <rect x={-size / 2 + 8} y={-size / 3 + 10} width={size} height={(size * 2) / 3} fill={INK} opacity={0.3 * (1 - sh)} />
                <SeyChip s={size} />
                {sh < 1 ? <text x={0} y={-size / 3 - 26} fontFamily="Poppins" fontWeight={800} fontSize={58} textAnchor="middle" fill="#ffffff" stroke={INK} strokeWidth={9} paintOrder="stroke" opacity={1 - sh}>SEYCHELLES</text> : null}
              </g>
            );
          })() : null}
          <ChipFill t={m.t} start={fi} dur={fillDur} f={f} />
          <Ring x={540} y={960} r={Math.max(40, cell * 1.4)} k={m.lerp([ha, ha + 10], [0, 1])} hit={ti} color="#ffd84a" width={8} seed="hf" />
        </Map>
      </g>
      <Shelf names={SHELF} at={[-100, -100, -100, -100, -100]} t={m.t} />
      {SHELF.map((_, i) => { const k = strike(i); return k > 0 ? <line key={i} x1={x0 + i * (w + gap) - 6} y1={250 + 96} x2={x0 + i * (w + gap) + (w + 12) * k} y2={250 - 8} stroke="#d8323c" strokeWidth={12} strokeLinecap="round" /> : null; })}
      <Stamp x={300} y={1180} text="MAINLAND" size={64} k={m.pop(na)} hit={na + 8} out={se} rot={-8} color="#2f6fb5" />
      <Sign x={760} y={600} text={countText(fig.ratio ?? "", roll)} size={84} h={130} pole={150} k={m.pop(fi - 2)} hit={ins + 8} color="#ffe46b" fg={INK} />
    </Stage>
  );
};
export default Giant;
