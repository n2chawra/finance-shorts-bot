// Shared views and the set for v-20261226-72 (metres in the valley's frame: the temple at the origin, its door facing
// +z down the valley toward the lane, its back wall at z = -15; the glacier up the valley at -z; Bhim Shila lodged at
// KV.shila, z = -34). Two scales of the same set: the whole valley at 0.05 stage units per metre (WIDE) and the temple
// yard at 0.25 (NEAR), so a boulder on the wall or a hand on the rock can be shot close.
import React from "react";
import { random } from "remotion";
import type { V3 } from "../../three/daylight/stage";
import {
  BACK, BhimShila, Boulder, FineRain, ImpactBurst, KT, Flood, floodAt, HOUSES, KedarnathTemple, KedarSpace, KedarValley, KS, KV, pocketHalf, TEMPLE_YAW, type Split,
} from "./props";

export const WIDE = KV.S;
/** every house the flood's two streams took (the night beats after the split) */
export const SWEPT = (i: number) => sweepAll(i);
export const NEAR = 0.25;
export const KW = KS(WIDE);
export const KN = KS(NEAR);

/** the flood's split on the rock lodged behind the temple: the dry pocket's round head just upstream of the rock's back
 * face (the rock at KV.shila, z = -34), wide enough to keep the temple dry down to the Nandi */
export const SHILA_SPLIT: Split = { at: [KV.shila[0], KV.shila[2] + 8], width: 28 };
/** before the rock: the flood piling against the temple's own back wall and parting round it */
export const WALL_SPLIT: Split = { at: [0, -12], width: 22 };
/** the flood's `front` (0..1) that puts its front at valley z */
export const frontFor = (z: number) => (z - KV.floodZ0) / (KV.floodZ1 - KV.floodZ0);

/** houses swept away: each house outside the dry pocket behind the split, its front reached, goes between frames a and
 * b (staggered), or never */
export function sweep(split: Split, a: number, b: number) {
  return (f: number) => (i: number) => {
    const H = HOUSES[i]!;
    const hw = pocketHalf(H.z - split.at[1], split.width);
    if (Math.abs(H.x - split.at[0]) < hw + 4) return 0;
    if (Math.abs(H.x) > 140 || H.z > 300) return 0;
    const near = H.z < 60 || Math.abs(H.x) < 70;
    if (!near && random(`kgone${i}`) > 0.4) return 0;
    const at = a + (b - a) * random(`kgat${i}`);
    return Math.min(1, Math.max(0, (f - at) / 26));
  };
}

/** the houses `sweep` takes between frames a and b, and the frame each starts to go (the same picks as `sweep`) */
export function sweptAt(split: Split, a: number, b: number): { i: number; at: number }[] {
  const out: { i: number; at: number }[] = [];
  HOUSES.forEach((H, i) => {
    const hw = pocketHalf(H.z - split.at[1], split.width);
    if (Math.abs(H.x - split.at[0]) < hw + 4) return;
    if (Math.abs(H.x) > 140 || H.z > 300) return;
    const near = H.z < 60 || Math.abs(H.x) < 70;
    if (!near && random(`kgone${i}`) > 0.4) return;
    out.push({ i, at: a + (b - a) * random(`kgat${i}`) });
  });
  return out;
}

const sweepAll = (i: number) => sweep(SHILA_SPLIT, -1000, -900)(0)(i);

export type SetProps = {
  f: number;
  /** stage units per metre */
  s: number;
  night?: number;
  rain?: number;
  /** the flood (null: none) */
  flood?: { front: number; split?: Split | null; level?: number; debris?: number; boulders?: number } | null;
  gone?: (i: number) => number;
  temple?: { wet?: number; lit?: number; plinthLit?: number };
  /** Bhim Shila in its place behind the temple (null: not there yet) */
  shila?: { wet?: number; today?: number; hit?: number | number[] } | null;
  rainAt?: V3;
  rainBox?: V3;
  lake?: number;
  children?: React.ReactNode;
};

/** the valley, the town, the flood, the temple and (once it is there) the rock; children in valley metres */
export const KedarSet: React.FC<SetProps> = ({ f, s, night = 1, rain = 0, flood, gone, temple = {}, shila = null, rainAt, rainBox, lake = 0.15, children }) => (
  <KedarSpace s={s}>
    {/* the valley's own rain reads as bars on screen: thin streaks round the camera instead */}
    <KedarValley t={f} night={night} rain={0} gone={gone} lake={lake} rainAt={rainAt} rainBox={rainBox} />
    {rain > 0.01 ? <FineRain t={f} k={rain} scale={s} /> : null}
    {flood ? <Flood t={f} front={flood.front} split={flood.split ?? null} level={flood.level ?? 6} debris={flood.debris ?? 1} boulders={flood.boulders ?? 1} /> : null}
    <group rotation-y={TEMPLE_YAW}>
      <KedarnathTemple wet={temple.wet ?? night} lit={temple.lit ?? 0} plinthLit={temple.plinthLit ?? 0} />
    </group>
    {shila ? (
      <group position={KV.shila}>
        <BhimShila f={f} wet={shila.wet ?? 0} today={shila.today ?? 0} hit={shila.hit} ground={false} />
      </group>
    ) : null}
    {children}
  </KedarSpace>
);

/** the water's height at (x, z) for a flood (or the ground's, if dry) */
export const waterY = (x: number, z: number, f: number, flood: { front: number; split?: Split | null; level?: number }) => {
  const w = floodAt(x, z, { t: f, front: flood.front, split: flood.split ?? null, level: flood.level ?? 6 });
  return w.y;
};

/** a boulder carried by the water from `from` to `to` (metres, x and z; it rides the surface), arriving on frame `hit`
 * after `len` frames, rolling as it goes; then it rebounds a little and sinks at the foot of what it struck; `floor` the lowest its centre rides */
export const Carried: React.FC<{ f: number; seed: string; size: number; from: [number, number]; to: [number, number]; hit: number; len?: number; flood: { front: number; split?: Split | null; level?: number }; floor?: number; back?: number }> = ({
  f, seed, size, from, to, hit, len = 40, flood, floor = -1e9, back = 2.5,
}) => {
  const u = (f - (hit - len)) / len;
  if (u < 0) return null;
  let x: number, z: number, roll: number, dy = 0;
  if (u <= 1) {
    const e = u * u * (0.4 + 0.6 * u);
    x = from[0] + (to[0] - from[0]) * e; z = from[1] + (to[1] - from[1]) * e;
    const dist = Math.hypot(to[0] - from[0], to[1] - from[1]) * e;
    roll = (dist / (size * 0.5));
    dy = 0.6 * size * Math.abs(Math.sin(u * 7));
  } else {
    // the rebound: back off the face, then settle
    const r = Math.min(1, (f - hit) / 18);
    const d = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
    const bx = -(to[0] - from[0]) / d, bz = -(to[1] - from[1]) / d;
    const bk = back * Math.sin(r * Math.PI * 0.5);
    // then the water drags it on along the face it struck and past the corner, rolling (it never just sits)
    const drag = Math.max(0, f - hit - 14);
    const side = to[0] >= from[0] ? 1 : -1;
    x = to[0] + bx * bk + side * 0.09 * drag; z = to[1] + bz * bk;
    roll = d / (size * 0.5) - 0.6 * r + (0.09 * drag) / (size * 0.5);
    dy = 1.2 * size * Math.sin(Math.min(1, r * 1.6) * Math.PI) * 0.5 - size * 0.5 * Math.max(0, (f - hit - 18) / 30);
  }
  const base = Math.max(floor, waterY(x, z, f, flood));
  const dirYaw = Math.atan2(to[0] - from[0], to[1] - from[1]);
  return (
    <group position={[x, base - size * 0.2 + dy, z]} rotation-y={dirYaw}>
      <group rotation-x={roll}>
        <Boulder seed={seed} size={size} wet={1} mud={size * 0.3} />
      </group>
    </group>
  );
};

/** the night flood at the temple before the rock: piling against the back wall and parting round the temple */
/** (no split: the shallow water fills the yard, piling deepest against the back wall and running past the platform's
 * edges below its top; the kit's split spray is sized for the whole valley and whites out a close shot) */
export const WALL_FLOOD = { front: 0.62, split: null as Split | null, level: 1.6, debris: 1, boulders: 0.6 };
/** boulders the water throws at the back wall: each hits at its frame (seed, size, x where it strikes) */
export const WALL_ROCKS = [
  { seed: "wh1", size: 2.3, x: 1.2, from: [4, -78] as [number, number] },
  { seed: "wh2", size: 1.7, x: 2.4, from: [9, -82] as [number, number] },
  { seed: "wh3", size: 2.0, x: 0.4, from: [-2, -86] as [number, number] },
];
/** the rocks of WALL_ROCKS that strike on the given frames, with chips and dust bursting off the wall on each */
export const WallHits: React.FC<{ f: number; hit: number | number[]; flood?: typeof WALL_FLOOD; len?: number }> = ({ f, hit, flood = WALL_FLOOD, len = 34 }) => {
  const hits = Array.isArray(hit) ? hit : [hit];
  return (
  <group>
    {hits.map((h, i) => {
      const r = WALL_ROCKS[i % WALL_ROCKS.length]!;
      const to: [number, number] = [r.x, BACK.z - r.size * 0.45];
      return <Carried key={i} f={f} seed={r.seed} size={r.size} from={r.from} to={to} hit={h} len={len} flood={flood} floor={KT.platformH + r.size * 0.75} />;
    })}
    <ImpactBurst f={f} hits={hits} at={[0.4, KT.platformH + 2.2, BACK.z - 0.1]} dir={[0.1, 0.55, -1]} n={34} spread={1.1} speed={6} floor={KT.platformH} size={0.12} seed="wall" dust dustColor="#8d8174" />
  </group>
  );
};

/** a boulder tumbling down the valley in the water: from (x0, z0) at frame t0, `v` metres a frame downstream (+z),
 * riding the surface (half under), rolling end over end and bobbing; `drift` metres a frame across */
export const Tumbler: React.FC<{ f: number; seed: string; size: number; x0: number; z0: number; t0?: number; v?: number; drift?: number; flood: { front: number; split?: Split | null; level?: number }; sink?: number }> = ({
  f, seed, size, x0, z0, t0 = 0, v = 0.9, drift = 0, flood, sink = 0.25,
}) => {
  const d = f - t0;
  const x = x0 + drift * d, z = z0 + v * d;
  const y = waterY(x, z, f, flood) - size * sink + 0.35 * size * Math.abs(Math.sin(d * 0.11 + size));
  return (
    <group position={[x, y, z]} rotation-y={Math.atan2(drift, v)}>
      <group rotation-x={(v * d) / (size * 0.5)}>
        <Boulder seed={seed} size={size} wet={1} mud={size * 0.3} />
      </group>
    </group>
  );
};
export default {};
