// Then Greece, Spain and Portugal: each paints in gold and cools to blue on its name, FREE tags pop on "fresh", and on
// "dictators" a padlocked chain over each of the three snaps in the middle, its two halves swinging apart and falling
// off the map as the camera pulls out over the south.
import React from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion, INK } from "../../flat/kit";
import { Alive } from "../../flat/life";
import { Char } from "../../flat/cast";
import { EraScene, On } from "./Atlas";
import { LOOKS } from "./props";

type M = ReturnType<typeof motion>;

/** A short iron chain with a padlock that snaps on `hit`: the halves swing apart on arcs, drop and fade. */
const Chain: React.FC<{ x: number; y: number; m: M; hit: number; show: number; seed: number }> = ({ x, y, m, hit, show, seed }) => {
  const k = m.pop(show);
  if (k <= 0) return null;
  const q = m.lerp([hit, hit + 26], [0, 1], (u) => u * u);
  const o = 1 - m.lerp([hit + 18, hit + 30], [0, 1]);
  if (o <= 0) return null;
  const link = (lx: number, i: number) => <ellipse key={i} cx={lx} cy={0} rx={17} ry={10} fill="none" stroke="#5b5f6b" strokeWidth={7} />;
  const half = (side: -1 | 1) => (
    <g transform={`translate(${side * q * 70} ${q * 150}) rotate(${side * q * (50 + seed * 8)} ${side * 12} 0)`}>
      <g stroke={INK}>{[1, 2, 3].map((i) => link(side * i * 26, i))}</g>
    </g>
  );
  const lock = (
    <g transform={`translate(0 ${q * 190}) rotate(${q * 70})`}>
      <path d="M-11,-12 v-10 a11,11 0 0 1 22,0 v10" fill="none" stroke="#5b5f6b" strokeWidth={6} />
      <rect x={-17} y={-14} width={34} height={28} rx={5} fill="#c8a43a" stroke={INK} strokeWidth={4} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${1.45 * k})`} opacity={o}>
      {half(-1)}{half(1)}{lock}
    </g>
  );
};

const PLACES: [number, number][] = [[22.6, 40.6], [-4.2, 41.3], [-8.1, 40.4]];

const South: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const w = m.at("fresh", 12), d = m.at("dictator", w + 20);
  const lift = m.lerp([w - 2, w + 10], [0, 1]);
  const shows = [m.at("greece", 6), m.at("spain", 20), m.at("portugal", 30)];
  const chains = PLACES.map((ll, i) => (
    <On key={i} ll={ll} draw={(x, y) => <Chain x={x} y={y - 40} m={m} hit={d + i * 2} show={shows[i]! + 4} seed={i} />} />
  ));
  const who = (
    <On ll={[3.2, 44.6]} draw={(x, y) => (
      <Alive x={x} y={y} k={m.pop(0, 6)} hit={w} seed="south" shadow={50}>
        <Char x={x} y={y + m.wave(64, 3)} s={105} outfit="shirt" face={m.t >= w ? "happy" : "neutral"} armR={[150 * (0.35 + 0.65 * lift), 120]} />
      </Alive>
    )} />
  );
  void who;
  return <EraScene p={p} look={LOOKS.today} extra={<g>{chains}</g>} />;
};
export default South;
