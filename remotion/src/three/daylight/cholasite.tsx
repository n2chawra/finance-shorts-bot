// The Thanjavur building site (first made for v-20261227-72; its beats import it through videos/v-20261227-72/siteset.tsx). How historians believe
// the Cholas raised the top stone of the Brihadeeswarar vimana: a long earth ramp that grew with the tower and was then
// dug away. Everything here is in metres inside `VimanaScale` (VS stage units per metre):
// - the tower (`Vimana`, vimana.tsx) at the origin, its porch on +z (east); the morning sun from the east and a little
//   north, so the porch face and the ramp's +z side are lit;
// - the ramp (`Ramp`, cholaramp.tsx) against the west face, its local +x running toward the tower (world +x), its upper end
//   butting the face at the current top (`rampEndX`), its foot `L` metres out across the plain (`footX`);
// - `StoneSledge`: the 80-tonne top stone (`TopBlock`, a plain square granite block; the dome only on the finished tower) roped onto a big timber sledge on rollers; `HaulTeam` the whole haul in
//   the ramp's own frame (sledge, two rows of men on ropes, two elephants at the rope's head, lever men, a spare roller
//   carried to the front); `SteepHaul` the haul on the short steep wedge (the steep beat and the hook's frame 0);
// - `Plain`: the flat Kaveri plain (paddy plots, coconut palms, thatched huts, the bare site), or today's lawns, compound
//   wall and visitors;
// - effects: `DustDrift` (wind-blown dust over bare ground), `Puff` (a burst of red dust), `EarthFall` (earth running
//   from a hand or a basket), `GhostRamp` (a see-through ramp that crumbles);
// - camera: `CK` (a key in metres), `camPath`, `CamNow`; `SiteWorld` the stage.
// Pure functions of their props (no clocks, seeded random only); no figure is typed here.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { Freeze, random } from "remotion";
import * as THREE from "three";
import { DayStage, type V3 } from "./stage";
import type { GradeSpec } from "../grade";
import { camPath, CamNow, type PathKey } from "./jamnagar";
import { canvasTexture } from "../textures";
import { glowTexture } from "../core";
import { finish } from "../materials";
import { BevelGeometry } from "../Bevel";
import { Person } from "./models";
import { Capstone, CAPSTONE_SIZE, Vimana, VimanaScale, VIMANA, VIMANA_COURSE, VIMANA_COURSES, VIMANA_TOP, VS, vimanaHalf, vs } from "./vimana";
import {
  BasketCarrier, GraniteBlock, Dust, Elephant, ELEPHANT_STRIDE, elephantHitch, Hauler, Labourer, MAN_STRIDE, Ramp, rampSlope, rampY, Rope, TREAD_TOP, type RampShape,
} from "./cholaramp";

export { Person, ELEPHANT_STRIDE, MAN_STRIDE, BasketCarrier, GraniteBlock, VIMANA_COURSE, vimanaHalf, camPath, CamNow, Vimana, VimanaScale, VIMANA, VIMANA_TOP, VIMANA_COURSES, Capstone, Dust, Elephant, Labourer, Hauler, Rope, Ramp, rampY, rampSlope, TREAD_TOP };
export type { PathKey, RampShape };

const TAU = Math.PI * 2;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a || 1)); return t * t * (3 - 2 * t); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mixV = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const addV = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** 0..1..0 over `len` frames from `hit`: a piece acting on its word */
export const kick = (f: number, hit: number, len = 14) => (f < hit || f > hit + len ? 0 : Math.sin(((f - hit) / len) * Math.PI));
/** eased 0..1 from frame `a` over `len` frames */
export const k01 = (f: number, a: number, len: number) => smooth(a, a + Math.max(1, len), f);

// ---- the tower --------------------------------------------------------------------------------------------------------

/** the top course: where the capstone sits */
export const TOP = VIMANA_TOP;
/** every course laid but the top not set: the top course open */
export const DONE = 1 - 1e-9;
/** the `built` value that shows `n` courses (n = VIMANA_COURSES: every course, the top still open) */
export const builtAt = (n: number) => (n >= VIMANA_COURSES ? DONE : Math.max(0, n) / VIMANA_COURSES);
/** the height of the top of `n` courses */
export const cutOf = (n: number) => Math.min(VIMANA_COURSES, Math.max(0, Math.floor(n))) * VIMANA_COURSE;

/** a new course's granite blocks set one after another along the west edge of the tower's top (at x, on y, from -half
 * to half across z): `k` 0..1 how many have landed, each dropping in from a little above and settling */
export const GraniteRow: React.FC<{ x: number; y: number; half: number; k: number }> = ({ x, y, half, k }) => {
  const n = Math.max(3, Math.round((2 * half) / 2.5));
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const u = clamp01(k * n - i);
        if (u <= 0) return null;
        const drop = (1 - u) * (1 - u) * 1.4;
        const z = -half + 1.25 + (i * (2 * half - 2.5)) / Math.max(1, n - 1);
        return <GraniteBlock key={i} size={[1.5, VIMANA_COURSE, 2.35]} seed={`gr${i % 3}`} holes={false} position={[x, y + drop, z]} rotation={[0, 0, (1 - u) * 0.15]} />;
      })}
    </group>
  );
};

// ---- the ramp -----------------------------------------------------------------------------------------------------------

/** the ramp's width on top and its side batter (1 in RSIDE) */
export const RW = 14;
export const RSIDE = 4;
/** the short steep wedge of the what-ifs and the long gentle ramp of the story */
export const STEEP_L = 62;
export const LONG_L = 760;
/** the long ramp's length per metre of height (it keeps its gentle slope as it grows with the tower) */
export const LONG_K = LONG_L / TOP;
export const shapeOf = (L: number, H: number, gone = 0, rise = 1): RampShape => ({ length: Math.max(4, L), height: Math.max(0.05, H), width: RW, side: RSIDE, rise, gone });
/** world x of the ramp's upper end when it reaches height H (it butts the west face there) */
export const rampEndX = (H: number) => -(vimanaHalf(Math.max(0.3, H - 0.3)) + 0.45);
/** world x of the ramp's foot (its local origin) */
export const footX = (s: RampShape) => rampEndX(s.height * (s.rise ?? 1)) - s.length;
/** a ground point on the ramp (local x along it, z across) in its own frame */
export const gp = (s: RampShape, x: number, z = 0): V3 => [x, x > s.length ? 0 : rampY(x, s), z];
/** ramp-local to world */
export const rw = (s: RampShape, p: V3): V3 => [p[0] + footX(s), p[1], p[2]];
/** the slope under a sledge whose middle is at local x (flat off the foot) */
export const slopeAt = (s: RampShape, x: number) => rampSlope(s) * smooth(-3, 3, x);

/** the ramp placed against the tower (children in the ramp's own frame) */
export const SiteRamp: React.FC<{ s: RampShape; children?: React.ReactNode; wear?: boolean }> = ({ s, children, wear = true }) => (
  <group position={[footX(s), 0, 0]}>
    {s.height * (s.rise ?? 1) > 0.06 && (s.gone ?? 0) < 0.999 && <Ramp {...s} wear={wear} />}
    {children}
  </group>
);

// ---- the stone on its sledge ----------------------------------------------------------------------------------------

/** the sledge: roller radius, spacing, count, length; runner half-length, centre lines, height; beam height */
export const SL = { rr: 0.32, gap: 1.78, n: 7, rollerLen: 10, half: 6.2, runZ: 3.1, runH: 0.62, runW: 0.72, beamH: 0.38 };
/** the deck's top above the treads, where the capstone sits */
export const DECK = 2 * SL.rr + SL.runH + SL.beamH;
/** the 80-tonne top stone as it was hauled: one plain square granite block (width, height, depth; metres), the size of
 * the capstone's square part. The octagonal dome and the finial are separate stones and only show on the finished
 * tower (`Vimana` built 1), never on the sledge */
export const TOP_BLOCK: V3 = [CAPSTONE_SIZE[0], 1.8, CAPSTONE_SIZE[2]];
/** the hauled top stone: a plain warm-granite square block, origin at the centre of its bottom face */
export const TopBlock: React.FC = () => <GraniteBlock size={TOP_BLOCK} seed="t72top" holes={false} warm />;
/** the stone's middle above the deck */
export const STONE_MID = TOP_BLOCK[1] * 0.5;
/** a point of the sledge's own frame (x forward, y up from the treads) on the ramp at local x `sx`, tipped by `a` */
export function onSledge(s: RampShape, sx: number, a: number, p: V3): V3 {
  const o = gp(s, sx);
  const c = Math.cos(a), sn = Math.sin(a);
  return [o[0] + p[0] * c - p[1] * sn, o[1] + TREAD_TOP + p[0] * sn + p[1] * c, p[2]];
}
/** where a rope ties on the front bar */
export const TIE_LOCAL = (z: number): V3 => [SL.half + 0.45, 2 * SL.rr + 0.55, z];

const woodTex = (tone: string, key: string) => canvasTexture(`t72-wood-${key}`, 512, 128, (g) => {
  g.fillStyle = tone; g.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 80; i++) {
    g.globalAlpha = 0.22 + random(`t72wg${key}${i}`) * 0.25;
    g.strokeStyle = random(`t72wc${key}${i}`) > 0.5 ? "#3d2a1a" : "#a3825c";
    g.lineWidth = 0.6 + random(`t72ww${key}${i}`) * 1.6;
    const y = random(`t72wy${key}${i}`) * 128;
    g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 512; x += 64) g.lineTo(x, y + Math.sin(x * 0.02 + i) * 2.5);
    g.stroke();
  }
  for (let k = 0; k < 9; k++) {
    g.globalAlpha = 0.65; g.strokeStyle = "#20150d"; g.lineWidth = 1.2;
    const x = random(`t72wk${key}${k}`) * 512, y = random(`t72wl${key}${k}`) * 128;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 + random(`t72wm${key}${k}`) * 60, y + (random(`t72wn${key}${k}`) - 0.5) * 4); g.stroke();
  }
  g.globalAlpha = 1;
});
const endTex = () => canvasTexture("t72-end", 128, 128, (g) => {
  g.fillStyle = "#b08a5e"; g.fillRect(0, 0, 128, 128);
  for (let r = 4; r < 64; r += 4) { g.strokeStyle = "#7d5a38"; g.globalAlpha = 0.5; g.lineWidth = 1; g.beginPath(); g.arc(64, 64, r, 0, TAU); g.stroke(); }
  g.globalAlpha = 1; g.strokeStyle = "#4a3422"; g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 60, 0, TAU); g.stroke();
});
let _mats: ReturnType<typeof makeMats> | null = null;
function makeMats() {
  const w = (tone: string, key: string, rough: number) => finish(new THREE.MeshStandardMaterial({ map: woodTex(tone, key), roughness: rough, metalness: 0 }), "clay");
  return {
    timber: w("#8a6542", "t", 0.8),
    dark: w("#6b4a2e", "d", 0.75),
    roller: w("#957049", "r", 0.55),
    end: new THREE.MeshStandardMaterial({ map: endTex(), roughness: 0.85 }),
    bark: w("#5d4a38", "b", 0.92),
  };
}
const MAT = () => (_mats ??= makeMats());

/** the capstone roped onto a heavy timber sledge with upturned runners on seven rollers. Origin: the middle of the sledge
 * on the treads; x forward. `d` metres rolled (the rollers turn and travel at half speed, taken from the back and set in
 * front again, as on the kit's HaulBlock), `stone` the capstone on the deck (false while it is levered off), `levers`
 * 0..1 two lever poles under the stone's back pressed down, `coils` spare rope coiled on the deck */
export const StoneSledge: React.FC<{ d?: number; stone?: boolean; levers?: number; coils?: boolean }> = ({ d = 0, stone = true, levers = -1, coils = false }) => {
  const m = MAT();
  const { rr, gap, n, rollerLen, half, runZ, runH, runW, beamH } = SL;
  const span = gap * n;
  const rollers = Array.from({ length: n }, (_, i) => {
    const rel = ((((i * gap - d / 2) % span) + span) % span) - span / 2 + gap / 2;
    return { x: rel, ang: -d / (2 * rr) - i * 0.9 };
  });
  const ry = 2 * rr;
  const beams = Array.from({ length: 8 }, (_, i) => -half + 0.7 + (i * (2 * half - 1.4)) / 7);
  const [cw] = TOP_BLOCK;
  const loop: V3[] = useMemo(() => {
    const h = cw / 2 + 0.05, y = DECK + 0.38;
    return [[-h, y, -h], [h, y, -h], [h, y, h], [-h, y, h], [-h, y, -h + 0.01]];
  }, [cw]);
  return (
    <group>
      {rollers.map((r, i) => (
        <group key={i} position={[r.x, rr, 0]} rotation-z={r.ang}>
          <mesh rotation-x={Math.PI / 2} material={m.roller} castShadow receiveShadow><cylinderGeometry args={[rr, rr, rollerLen, 22]} /></mesh>
          {[-1, 1].map((sd) => <mesh key={sd} position={[0, 0, (sd * rollerLen) / 2 + sd * 0.002]} rotation-y={sd > 0 ? 0 : Math.PI} material={m.end}><circleGeometry args={[rr, 22]} /></mesh>)}
          {/* a chalked mark on each roller so its turning reads */}
          <mesh position={[0, rr + 0.003, rollerLen / 2 - 0.6]} rotation-x={-Math.PI / 2}><planeGeometry args={[0.1, 0.5]} /><meshStandardMaterial color="#e9e1cc" roughness={0.9} /></mesh>
        </group>
      ))}
      {/* the runners, their upturned fronts, the cross beams */}
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <mesh position={[0, ry + runH / 2, sd * runZ]} material={m.timber} castShadow receiveShadow><BevelGeometry args={[2 * half, runH, runW]} radius={0.07} /></mesh>
          <mesh position={[half + 0.35, ry + runH / 2 + 0.32, sd * runZ]} rotation={[0, 0, 0.5]} material={m.timber} castShadow receiveShadow><BevelGeometry args={[1.4, runH, runW]} radius={0.07} /></mesh>
        </group>
      ))}
      {beams.map((x) => <mesh key={x} position={[x, ry + runH + beamH / 2, 0]} material={m.dark} castShadow receiveShadow><BevelGeometry args={[0.46, beamH, 2 * runZ + 2.6]} radius={0.05} /></mesh>)}
      {/* the front tie bar */}
      <mesh position={TIE_LOCAL(0)} rotation-x={Math.PI / 2} material={m.dark} castShadow><cylinderGeometry args={[0.15, 0.15, 2 * runZ + 1.2, 16]} /></mesh>
      {stone && (
        <group position={[0, DECK, 0]}>
          <TopBlock />
          <Rope a={loop[0]!} b={loop[loop.length - 1]!} through={loop.map((p) => [p[0], p[1] - DECK, p[2]] as V3)} r={0.07} />
          {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz], i) => (
            <Rope key={i} a={[sx! * (cw / 2 + 0.05), 0.38, sz! * (cw / 2 + 0.05)]} b={[sx! * (cw / 2 - 0.4), ry + runH * 0.6 - DECK, sz! * (runZ + runW / 2 + 0.05)]} tension={0.9} sag={0.1} r={0.06} />
          ))}
        </group>
      )}
      {coils && [[-half + 1.2, -runZ - 0.1], [half - 1.0, runZ + 0.4]].map(([x, z], i) => (
        <group key={i} position={[x!, DECK + 0.08, z!]}>
          {[0, 1, 2].map((k) => <mesh key={k} position={[0, k * 0.1, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.55 - k * 0.06, 0.07, 8, 26]} /><meshStandardMaterial color="#9c7a4e" roughness={0.95} /></mesh>)}
        </group>
      ))}
      {levers >= 0 && [-2.3, 2.3].map((z) => {
        const tipY = DECK + 0.05 + 0.25 * levers, endY = 1.55 - 0.65 * levers;
        const a: V3 = [-cw / 2 + 0.3, tipY, z], b: V3 = [-half - 3.2, endY, z * 1.05];
        const mid: V3 = mixV(a, b, 0.5), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        return (
          <group key={z}>
            <mesh position={mid} rotation-z={Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI / 2} material={m.bark} castShadow><cylinderGeometry args={[0.11, 0.13, len, 12]} /></mesh>
            <mesh position={[-half - 0.2, ry + runH + 0.1, z]} rotation-x={Math.PI / 2} material={m.bark} castShadow><cylinderGeometry args={[0.2, 0.2, 1.2, 12]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** the end of a lever pole (sledge frame) for its men's hands */
export const leverEnd = (z: number, press: number): V3 => [-SL.half - 3.0, 1.62 - 0.65 * press, z * 1.05];

/** the whole haul on the ramp, in the ramp's frame: the sledge at `s` (minus `slip` metres slid back), two rows of men on
 * ropes ahead of it, two elephants at the rope's head (`eleX` their local x; default 26 m ahead), `walk` the men's and
 * the elephants' stride phase (strides: move MAN_STRIDE / ELEPHANT_STRIDE a unit), `pull` how hard they lean, `rows`
 * men per row, `levers` lever men pressing behind the sledge (0..1, -1 none), `carry` 0..1 a spare roller carried from
 * the back to the front by two men (null none), `slack` 0..1 the ropes going slack */
export const HaulTeam: React.FC<{
  s: RampShape; at: number; slip?: number; d?: number; walk?: number; ewalk?: number; pull?: number; rows?: number; eleX?: number | null;
  levers?: number; carry?: number | null; slack?: number; stone?: boolean; men?: boolean; drag?: number; anchors?: boolean; f: number;
  /** where the men's rows start (local x; default 8.5 m ahead of the sledge), the sledge drawn, the ropes let go */
  menX?: number; sledge?: boolean; untie?: boolean;
}> = ({ s, at, slip = 0, d, walk = 0, ewalk, pull = 0.8, rows = 9, eleX, levers = -1, carry = null, slack = 0, stone = true, men = true, drag = 0, anchors = false, f, menX, sledge = true, untie = false }) => {
  const sx = at - slip;
  const a = slopeAt(s, sx);
  const A = rampSlope(s);
  const tie = (z: number) => onSledge(s, sx, a, TIE_LOCAL(z));
  const ex = eleX === null ? null : (eleX ?? sx + 26);
  const ew = ewalk ?? walk;
  // the men are on the same rope as the stone: they move back with it (`drag` adds a stumble)
  const m0 = (menX ?? sx + 8.5) - drag, m1 = m0 + rows * 1.35;
  const tension = 1 - slack;
  return (
    <group>
      {sledge && (
        <group position={addV(gp(s, sx), [0, TREAD_TOP, 0])} rotation-z={a}>
          <StoneSledge d={d ?? sx} stone={stone} levers={levers} />
        </group>
      )}
      {men && [-5.2, 5.2].map((z, i) => (
        <Hauler key={z} from={gp(s, m0, z)} to={gp(s, m1, z)} n={rows} walk={walk + i * 0.31} pull={pull * tension} tie={untie ? undefined : tie(z * 0.62)} seed={`t72h${i}`} />
      ))}
      {ex !== null && [-2.3, 2.3].map((z, i) => {
        const x = ex + (i ? 0.9 : 0);
        const g = gp(s, x, z);
        const w = ew + i * 0.37;
        const hitch = addV(g, elephantHitch(w, pull, A));
        return (
          <group key={z}>
            <group position={g}><Elephant walk={w} pull={pull} slope={A} curl={i ? 0.7 : 0.25} /></group>
            {!untie && <Rope a={tie(z * 0.55)} b={hitch} tension={tension} sag={1.6} r={0.06} />}
            <Dust at={addV(g, [-0.6, 0, 0])} t={f / 30 + i} amount={0.5 + 0.5 * pull} seed={`t72ed${i}`} />
          </group>
        );
      })}
      {levers >= 0 && ([-2.3, 2.3] as const).map((z, i) => {
        const e = onSledge(s, sx, a, leverEnd(z, levers));
        const fx = e[0] - 0.75;
        const feet = gp(s, fx, z * 1.12);
        return <Labourer key={z} feet={feet} hands={[addV(e, [0.05, 0.02, -0.12]), addV(e, [-0.2, -0.04, 0.12])]} lean={0.4 + 0.15 * levers} crouch={0.25 + 0.2 * levers} turban={i ? "#d9832b" : "#f2ede0"} />;
      })}
      {anchors && (() => {
        // two men on the near side of the sledge with a side rope made fast to its runner, leaning up-slope against it
        const z = 5.9;
        const xs = [sx + 1.8, sx + 4.0];
        const grip = xs.map((x) => addV(gp(s, x + 0.35, z - 0.15), [0, 1.0, 0]));
        const start = onSledge(s, sx, a, [-1.2, 2 * SL.rr + 0.35, SL.runZ + SL.runW / 2]);
        const far = addV(gp(s, sx + 18, z - 0.4), [0, 0.15, 0]);
        return (
          <group>
            <Rope a={start} b={far} through={[start, ...grip, far]} r={0.05} />
            {xs.map((x, i) => (
              <Labourer key={i} feet={gp(s, x, z)} hands={[addV(grip[i]!, [0.1, 0.02, -0.06]), addV(grip[i]!, [-0.18, -0.05, 0.08])]} lean={0.5 - 0.15 * slack} crouch={0.35} turban={i ? "#efe6cf" : "#b8362b"} />
            ))}
          </group>
        );
      })()}
      {carry !== null && (() => {
        // the freed roller, carried shoulder-high along the +z side from behind the sledge to its front
        const cx = lerp(sx - SL.half - 2, sx + SL.half + 2.5, clamp01(carry));
        const z = RW / 2 - 1.0;
        const ends: V3[] = [-1, 1].map((k) => gp(s, cx + k * 2.2, z)) as V3[];
        const lift = 1.35;
        const p0 = addV(ends[0]!, [0, lift, 0]), p1 = addV(ends[1]!, [0, lift, 0]);
        const mid = mixV(p0, p1, 0.5);
        const wk = cx / MAN_STRIDE;
        return (
          <group>
            <mesh position={mid} rotation-z={Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) - Math.PI / 2} material={MAT().roller} castShadow><cylinderGeometry args={[SL.rr, SL.rr, 5.6, 18]} /></mesh>
            {[-1, 1].map((k, i) => {
              const ft = gp(s, cx + k * 1.7, z + 0.4);
              const h = addV(gp(s, cx + k * 1.7, z), [0, lift - 0.05, 0]);
              return <Labourer key={k} feet={ft} yaw={0} walk={wk + i * 0.5} hands={[addV(h, [-0.15, 0, 0.05]), addV(h, [0.15, 0, 0.05])]} lean={0.08} turban={i ? "#c9a43a" : "#b8362b"} />;
            })}
          </group>
        );
      })()}
    </group>
  );
};

// ---- the steep wedge (the hook's frame 0 and the steep beat) ----------------------------------------------------------

/** the wedge and where the haul stands on it: its local x (height there `STEEP_S / STEEP_L` of the top) */
export const STEEP = shapeOf(STEEP_L, TOP);
export const STEEP_S = 37;

/** the stone's middle (world metres) with its sledge's middle at local x `sx` on ramp `s` */
export function stoneAt(s: RampShape, sx: number): V3 {
  return rw(s, onSledge(s, sx, slopeAt(s, sx), [0, DECK + STONE_MID, 0]));
}
/** the close side view of the stone on the steep wedge (frame 0 and the steep beat's close), metres; `k` 0..1 a push */
export function stoneClose(c: V3, k = 0): { pos: V3; look: V3 } {
  return { pos: addV(c, [2, 13 - 0.6 * k, 31 - 2.5 * k]), look: addV(c, [2, 0.6, 0]) };
}
/** the elephants' place on a ramp for a haul whose sledge is at `sx`: 26 m ahead, or just short of a short ramp's top */
export const eleFor = (s: RampShape, sx: number) => Math.min(sx + 26, s.length - 3.8);

/** the haul on a ramp against the unfinished tower, the plain round it (the steep what-if, the hook's frame 0) */
export const HaulScene: React.FC<{ s: RampShape; at: number; slip?: number; f: number; walk: number; ewalk?: number; pull: number; slack?: number; eleX?: number; rows?: number; anchors?: boolean; carry?: number | null }> = ({
  s, at, slip = 0, f, walk, ewalk, pull, slack = 0, eleX, rows = 7, anchors = true, carry = null,
}) => (
  <>
    <Plain />
    <Vimana built={DONE} court={false} />
    <SiteRamp s={s}>
      <HaulTeam s={s} at={at} slip={slip} walk={walk} ewalk={ewalk ?? walk * 0.5} pull={pull} slack={slack} rows={rows} eleX={eleX ?? eleFor(s, at)} anchors={anchors} carry={carry} f={f} />
    </SiteRamp>
  </>
);

// ---- the plain ----------------------------------------------------------------------------------------------------------

/** paddy plots of the Kaveri delta in a tileable 256 m square: green and gold plots, a few flooded ones with the sky in
 * them, raised bunds between, a few dry fallow plots; low contrast so the haul stays the loudest thing */
const fieldsTex = () => {
  const t = canvasTexture("t72-fields", 1024, 1024, (g) => {
    g.fillStyle = "#7c8a4a"; g.fillRect(0, 0, 1024, 1024);
    const cols = ["#6f8a3e", "#7f9446", "#8c9a4d", "#a39a56", "#6a823c", "#93a057", "#b19f62", "#8fa3a0"];
    const rows = 8;
    for (let r = 0; r < rows; r++) {
      const y0 = (r * 1024) / rows, h = 1024 / rows;
      let x = 0, k = 0;
      while (x < 1024) {
        const w = Math.min(1024 - x, 70 + Math.floor(random(`t72fw${r}:${k}`) * 120));
        g.fillStyle = cols[Math.floor(random(`t72fc${r}:${k}`) * cols.length)]!;
        g.fillRect(x, y0, w, h);
        // rows of rice seedlings
        g.globalAlpha = 0.08; g.fillStyle = "#2f3f1c";
        for (let yy = y0 + 4; yy < y0 + h; yy += 6) g.fillRect(x, yy, w, 1.5);
        g.globalAlpha = 1;
        // bund on the plot's right edge
        g.fillStyle = "#a08a5c"; g.fillRect(x + w - 3, y0, 3, h);
        x += w; k++;
      }
      g.fillStyle = "#a69062"; g.fillRect(0, y0, 1024, 3);
    }
    for (let i = 0; i < 2500; i++) {
      g.globalAlpha = 0.06 + random(`t72fs${i}`) * 0.08;
      g.fillStyle = random(`t72ft${i}`) > 0.5 ? "#3d4a22" : "#c8bf84";
      g.fillRect(random(`t72fx${i}`) * 1024, random(`t72fy${i}`) * 1024, 2 + random(`t72fz${i}`) * 6, 2 + random(`t72fv${i}`) * 4);
    }
    g.globalAlpha = 1;
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
/** trodden red earth of the site, fading out at its rim (alpha in the texture) */
const siteTex = (lawn: boolean) => canvasTexture(`t72-site-${lawn ? "lawn" : "earth"}`, 1024, 1024, (g) => {
  const grd = g.createRadialGradient(512, 512, 0, 512, 512, 512);
  const base = lawn ? "122,140,70" : "158,110,74";
  grd.addColorStop(0, `rgba(${base},1)`); grd.addColorStop(0.72, `rgba(${base},1)`); grd.addColorStop(1, `rgba(${base},0)`);
  g.fillStyle = grd; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 4000; i++) {
    const x = random(`t72sx${i}`) * 1024, y = random(`t72sy${i}`) * 1024;
    const rr = Math.hypot(x - 512, y - 512) / 512;
    if (rr > 0.95) continue;
    g.globalAlpha = (0.08 + random(`t72sa${i}`) * 0.1) * (1 - rr * rr);
    g.fillStyle = lawn ? (random(`t72sc${i}`) > 0.5 ? "#5f7a36" : "#9aa65a") : (random(`t72sc${i}`) > 0.5 ? "#7d5236" : "#c49a6c");
    g.beginPath(); g.ellipse(x, y, 3 + random(`t72sr${i}`) * 14, 2 + random(`t72se${i}`) * 8, random(`t72so${i}`) * 3, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
});
const thatchTex = () => canvasTexture("t72-thatch", 256, 256, (g) => {
  g.fillStyle = "#a88b55"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) {
    g.globalAlpha = 0.35; g.strokeStyle = random(`t72th${i}`) > 0.5 ? "#7a6136" : "#cdb27a"; g.lineWidth = 1 + random(`t72tw${i}`) * 1.5;
    const x = random(`t72tx${i}`) * 256, y = random(`t72ty${i}`) * 256;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (random(`t72tq${i}`) - 0.5) * 6, y + 14 + random(`t72tl${i}`) * 24); g.stroke();
  }
  g.globalAlpha = 1;
});

const Inst: React.FC<{ geo: THREE.BufferGeometry; mat: THREE.Material; mats: THREE.Matrix4[]; colors?: THREE.Color[]; shadow?: boolean }> = ({ geo, mat, mats, colors, shadow = true }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    mats.forEach((x, i) => m.setMatrixAt(i, x));
    colors?.forEach((c, i) => m.setColorAt(i, c));
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  }, [mats, colors]);
  if (!mats.length) return null;
  return <instancedMesh ref={ref} args={[geo, mat, mats.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};
const mtx = (p: V3, ry = 0, s: V3 = [1, 1, 1], rx = 0, rz = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), new THREE.Vector3(...s));

/** a drooping coconut frond (along +x from the crown, 1 unit long), made once */
const frondGeo = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    const N = 10, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, x = u, y = 0.25 * Math.sin(u * 2.2) - 0.55 * u * u, w = 0.17 * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05));
      pos.push(x, y, -w, x, y - 0.03, 0, x, y, w);
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) {
      const a = i * 3 + j, b = a + 3;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
    g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
})();
const trunkGeo = new THREE.CylinderGeometry(0.16, 0.24, 1, 8, 1);
trunkGeo.translate(0, 0.5, 0);
const crownBallGeo = new THREE.IcosahedronGeometry(1, 1);
const hutWallGeo = new THREE.CylinderGeometry(1, 1.04, 1, 18, 1, true);
const hutRoofGeo = new THREE.ConeGeometry(1, 1, 18, 1, true);

/** where the construction camp's thatched huts stand (south of the ramp's line, west of the tower) */
export const HUTS: { at: V3; r: number }[] = [
  [-98, 30], [-108, 38], [-92, 44], [-121, 29], [-133, 41], [-115, 52], [-146, 33], [-84, 56], [-160, 47], [-128, 62],
  [-60, 58], [-72, 70], [-40, 66], [26, -64], [40, -72], [12, -78],
].map(([x, z], i) => ({ at: [x!, 0, z!] as V3, r: 2.2 + random(`t72hr${i}`) * 0.9 }));
/** the stone's resting place on the bare ground west of the tower (the sledge facing the tower) */
export const STONE_REST: V3 = [-68, 0, 0];

/** the flat plain round the site: paddy plots to the haze, coconut palms along the bunds and round the hamlets, the bare
 * red earth of the site (or, `today`, the temple's lawns and its compound wall), the camp's thatched huts */
export const Plain: React.FC<{ today?: boolean; huts?: boolean }> = ({ today = false, huts = true }) => {
  const mats = useMemo(() => {
    const ft = fieldsTex(); ft.repeat.set(11, 11);
    return {
      fields: finish(new THREE.MeshStandardMaterial({ map: ft, roughness: 0.96, metalness: 0 }), "clay"),
      site: new THREE.MeshStandardMaterial({ map: siteTex(today), transparent: true, depthWrite: false, roughness: 0.98, polygonOffset: true, polygonOffsetFactor: -1 }),
      trunk: new THREE.MeshStandardMaterial({ color: "#7a6650", roughness: 0.92 }),
      frond: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.8, side: THREE.DoubleSide }),
      nuts: new THREE.MeshStandardMaterial({ color: "#5d6b2e", roughness: 0.7 }),
      wall: new THREE.MeshStandardMaterial({ color: "#a36f4a", roughness: 0.97, side: THREE.DoubleSide }),
      thatch: new THREE.MeshStandardMaterial({ map: thatchTex(), roughness: 0.95, side: THREE.DoubleSide }),
      cwall: new THREE.MeshStandardMaterial({ color: "#b9ab92", roughness: 0.9 }),
    };
  }, [today]);
  const palms = useMemo(() => {
    const trunks: THREE.Matrix4[] = [], fronds: THREE.Matrix4[] = [], tints: THREE.Color[] = [], nuts: THREE.Matrix4[] = [];
    const add = (x: number, z: number, i: string) => {
      const h = 8 + random(`t72ph${i}`) * 7, lx = (random(`t72pl${i}`) - 0.5) * 0.25, lz = (random(`t72pm${i}`) - 0.5) * 0.25;
      trunks.push(mtx([x, 0, z], 0, [1, h, 1], lx, lz));
      const top: V3 = [x - Math.sin(lz) * h, h * Math.cos(lx) * Math.cos(lz), z + Math.sin(lx) * h];
      nuts.push(mtx(top, 0, [0.55, 0.45, 0.55]));
      const n = 11, L = 3.6 + random(`t72pf${i}`) * 1.4;
      for (let k = 0; k < n; k++) {
        const yaw = (k / n) * TAU + random(`t72py${i}`) * 3;
        fronds.push(mtx(top, yaw, [L, L, L], 0, (random(`t72pt${i}${k}`) - 0.5) * 0.5));
        tints.push(new THREE.Color().setHSL(0.24 + random(`t72pc${i}${k}`) * 0.05, 0.42, 0.24 + random(`t72pv${i}${k}`) * 0.1));
      }
    };
    let n = 0;
    for (let i = 0; n < 420 && i < 3000; i++) {
      const a = random(`t72pa${i}`) * TAU, r = 150 + Math.sqrt(random(`t72pr${i}`)) * 1150;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.abs(z) < 34 && x < -10 && x > -800) continue; // not on the ramp's line
      add(x, z, `${i}`); n++;
    }
    if (!today) HUTS.forEach((h, i) => { for (let k = 0; k < 2; k++) add(h.at[0] + 6 + random(`t72hp${i}${k}`) * 8, h.at[2] + 5 + k * 6, `h${i}${k}`); });
    return { trunks, fronds, tints, nuts };
  }, [today]);
  const huts_ = useMemo(() => ({
    walls: HUTS.map((h) => mtx([h.at[0], 0, h.at[2]], 0, [h.r, 2.1, h.r])),
    roofs: HUTS.map((h, i) => mtx([h.at[0], 2.1 + 1.2, h.at[2]], random(`t72hy${i}`) * 3, [h.r * 1.35, 2.4, h.r * 1.35])),
  }), []);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.05, 0]} material={mats.fields} receiveShadow><circleGeometry args={[1500, 72]} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[-60, -0.02, 0]} material={mats.site} receiveShadow><circleGeometry args={[today ? 150 : 210, 64]} /></mesh>
      <Inst geo={trunkGeo} mat={mats.trunk} mats={palms.trunks} />
      <Inst geo={frondGeo()} mat={mats.frond} mats={palms.fronds} colors={palms.tints} />
      <Inst geo={crownBallGeo} mat={mats.nuts} mats={palms.nuts} />
      {!today && huts && (
        <>
          <Inst geo={hutWallGeo} mat={mats.wall} mats={huts_.walls} />
          <Inst geo={hutRoofGeo} mat={mats.thatch} mats={huts_.roofs} />
        </>
      )}
      {today && (
        // the outer compound wall round the temple's court and lawns, the east gate tower's base
        <group>
          {[[0, -70, 200, 0], [0, 110, 200, 0], [-100, 20, 180, 1], [100, 20, 180, 1]].map(([x, z, l, r], i) => (
            <mesh key={i} position={[x!, 3, z!]} rotation-y={r ? Math.PI / 2 : 0} material={mats.cwall} castShadow receiveShadow><boxGeometry args={[l!, 6, 1.6]} /></mesh>
          ))}
          <mesh position={[0, 9, 110]} material={mats.cwall} castShadow receiveShadow><boxGeometry args={[26, 18, 12]} /></mesh>
        </group>
      )}
    </group>
  );
};

// ---- the stage ------------------------------------------------------------------------------------------------------------

/** a camera key in metres (frame `at`, camera `pos`, point looked at `look`, `fov`, `glide` frames) */
export const CK = (at: number, pos: V3, look: V3, fov = 40, glide?: number): PathKey => ({ at, pos: vs(pos), look: vs(look), fov, ...(glide !== undefined ? { glide } : {}) });
/** the hot Thanjavur morning: the sun from the east (+z) and a little north, high enough for short hard shadows */
export const SUN_MORNING: V3 = [26, 44, 78];
/** the evening of today: low from the west-south-west, warm */
export const SUN_EVENING: V3 = [-80, 22, 30];
const MORNING: GradeSpec = { base: "day", contrast: 0.34, warmth: 0.14, saturation: 1.08 };
const EVENING: GradeSpec = { base: "day", contrast: 0.36, warmth: 0.34, saturation: 1.12 };

/** this video's daylight; the camera at `pose` (stage units, from camPath), children in metres; haze only far away */
export const SiteWorld: React.FC<{
  f: number; pose: { pos: V3; look: V3; fov: number }; shadowBox?: number; focus?: V3 | null; sun?: V3; exposure?: number;
  evening?: boolean; overlay?: React.ReactNode; children: React.ReactNode;
}> = ({ f, pose, shadowBox, focus = null, sun, exposure, evening = false, overlay, children }) => {
  const d = Math.hypot(pose.pos[0] - pose.look[0], pose.pos[1] - pose.look[1], pose.pos[2] - pose.look[2]);
  const box = shadowBox ?? Math.min(60, Math.max(2.2, d * 0.75));
  const near = Math.max(130, d * 2.4);
  return (
    <Freeze frame={f}>
      <DayStage sun={sun ?? (evening ? SUN_EVENING : SUN_MORNING)} shadowBox={box} shadowAt={[pose.look[0], Math.max(0, Math.min(pose.look[1], 12)), pose.look[2]]}
        quality="fast" softShadows={0} exposure={exposure ?? (evening ? 1.22 : 1.3)} focus={focus} fog={{ near, far: Math.max(near + 120, 300) }}
        fogColor={evening ? "#e2cdb0" : "#dcd8c8"} grade={evening ? EVENING : MORNING} overlay={overlay}>
        <CamNow pose={pose} />
        <VimanaScale>{children}</VimanaScale>
      </DayStage>
    </Freeze>
  );
};
export { VS, vs };

// ---- effects --------------------------------------------------------------------------------------------------------------

/** a soft sprite (dust, haze), metres */
export const Soft: React.FC<{ at: V3; s: number | [number, number]; color: string; o: number }> = ({ at, s, color, o }) => {
  if (o <= 0.005) return null;
  const [w, h] = typeof s === "number" ? [s, s] : s;
  return (
    <sprite position={at} scale={[w, h, 1]}>
      <spriteMaterial map={glowTexture()} color={color} transparent depthWrite={false} opacity={Math.min(1, o)} />
    </sprite>
  );
};

/** red dust blown by the wind across bare ground from `a` toward `b` (metres, on the ground): big soft puffs rolling low,
 * `k` 0..1 how much, `t` the frame */
export const DustDrift: React.FC<{ a: V3; b: V3; t: number; k: number; n?: number; seed?: string; size?: number }> = ({ a, b, t, k, n = 16, seed = "dd", size = 7 }) => {
  if (k < 0.02) return null;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const u = ((t * 0.006 + random(`${seed}u${i}`)) % 1);
        const side = (random(`${seed}s${i}`) - 0.5) * 18;
        const p = mixV(a, b, u);
        const s = size * (0.6 + random(`${seed}z${i}`) * 0.8) * (0.7 + 0.5 * u);
        return <Soft key={i} at={[p[0] + side * 0.4, p[1] + s * 0.28, p[2] + side]} s={[s * 1.6, s * 0.7]} color={i % 3 ? "#c79a6e" : "#b8865c"} o={0.34 * k * Math.sin(Math.PI * u)} />;
      })}
    </group>
  );
};

/** a burst of red dust at `at` (metres) from frame `hit`: soft clouds rolling out and up, clods thrown; `r` its size */
export const Puff: React.FC<{ at: V3; f: number; hit: number; r?: number; seed?: string; len?: number }> = ({ at, f, hit, r = 4, seed = "pf", len = 40 }) => {
  if (f < hit || f > hit + len) return null;
  const u = (f - hit) / len;
  return (
    <group>
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * TAU + random(`${seed}a${i}`);
        const out = r * (0.3 + 1.2 * Math.sqrt(u)) * (0.6 + random(`${seed}o${i}`) * 0.6);
        const s = r * (0.6 + 1.4 * u) * (0.7 + random(`${seed}s${i}`) * 0.6);
        return <Soft key={i} at={[at[0] + Math.cos(a) * out, at[1] + s * 0.3 + u * r * 0.4, at[2] + Math.sin(a) * out]} s={[s * 1.4, s]} color={i % 2 ? "#c49a6c" : "#a8795a"} o={0.7 * (1 - u) * Math.min(1, u * 8)} />;
      })}
      {Array.from({ length: 10 }, (_, i) => {
        const a = random(`${seed}c${i}`) * TAU, v = r * (0.8 + random(`${seed}v${i}`) * 1.2), up = r * (0.6 + random(`${seed}w${i}`));
        const tt = u * 1.1, y = up * tt - 2.2 * r * tt * tt;
        if (y < -0.2) return null;
        return (
          <mesh key={`c${i}`} position={[at[0] + Math.cos(a) * v * tt, at[1] + 0.2 + y, at[2] + Math.sin(a) * v * tt]} scale={0.12 + 0.1 * random(`${seed}q${i}`) * r * 0.3} castShadow>
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#8a5c3d" roughness={1} />
          </mesh>
        );
      })}
    </group>
  );
};

/** earth running down from `at` (metres): grains and small clods falling under gravity onto the ground at `ground`,
 * `k` 0..1 how much is left to fall (the stream thins as it runs out), `t` the frame */
export const EarthFall: React.FC<{ at: V3; ground: number; t: number; k: number; n?: number; seed?: string; spread?: number; grain?: number }> = ({ at, ground, t, k, n = 46, seed = "ef", spread = 0.05, grain = 0.012 }) => {
  if (k <= 0.01) return null;
  const H = Math.max(0.05, at[1] - ground);
  const T = Math.sqrt((2 * H) / 9.8) * 30; // frames to fall
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        if (random(`${seed}k${i}`) > k) return null;
        const u = ((t + random(`${seed}p${i}`) * T) % T) / T;
        const y = at[1] - H * u * u;
        const sx = (random(`${seed}x${i}`) - 0.5) * spread * (1 + 2 * u), sz = (random(`${seed}z${i}`) - 0.5) * spread * (1 + 2 * u);
        const s = grain * (0.6 + random(`${seed}s${i}`) * 1.4);
        return (
          <mesh key={i} position={[at[0] + sx, y, at[2] + sz]} scale={s}>
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={i % 3 ? "#8b5a3a" : "#a87452"} roughness={1} />
          </mesh>
        );
      })}
      {/* the little heap it makes */}
      <mesh position={[at[0], ground, at[2]]} scale={[spread * 3 + 0.04, 0.03 + 0.04 * (1 - k), spread * 3 + 0.04]}>
        <sphereGeometry args={[1, 14, 8, 0, TAU, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#8b5a3a" roughness={1} />
      </mesh>
    </group>
  );
};

/** a see-through ghost of the long ramp against the finished tower (world metres): `o` its opacity, `crumble` 0..1 it
 * slumps, breaks into clods that fall and fades; `t` the frame */
export const GhostRamp: React.FC<{ L?: number; H?: number; o: number; crumble?: number; t: number }> = ({ L = LONG_L, H = TOP, o, crumble = 0, t }) => {
  const x1 = rampEndX(H), x0 = x1 - L;
  const geo = useMemo(() => {
    const w = RW / 2, b = RW / 2 + H / RSIDE;
    const P: V3[] = [[x0, 0, -w], [x0, 0, w], [x1, 0, -b], [x1, 0, b], [x1, H, -w], [x1, H, w]];
    const pos = P.flat();
    const idx = [0, 4, 5, 0, 5, 1, 0, 2, 4, 1, 5, 3, 2, 3, 5, 2, 5, 4];
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [x0, x1, H]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d8945a", emissive: "#a5551f", emissiveIntensity: 0.5, roughness: 1, transparent: true, depthWrite: false, side: THREE.DoubleSide }), []);
  const c = clamp01(crumble);
  mat.opacity = clamp01(o) * (1 - c) * 0.78;
  if (o <= 0.01 || c >= 0.999) return null;
  return (
    <group>
      <group scale={[1, 1 - 0.85 * c, 1]}><mesh geometry={geo} material={mat} /></group>
      {c > 0.01 && Array.from({ length: 60 }, (_, i) => {
        const u = random(`t72gc${i}`), x = lerp(x0, x1, Math.sqrt(u));
        const y0 = H * (x - x0) / (x1 - x0);
        const fall = clamp01(c * 1.6 - random(`t72gd${i}`) * 0.6);
        const y = y0 * (1 - fall * fall);
        return (
          <mesh key={i} position={[x, y, (random(`t72gz${i}`) - 0.5) * RW]} rotation={[t * 0.05 + i, i, 0]} scale={1.2 + random(`t72gs${i}`) * 2.2}>
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#b07a4e" transparent opacity={clamp01(o) * (1 - c) * 0.8} depthWrite={false} roughness={1} />
          </mesh>
        );
      })}
    </group>
  );
};

/** a standing labourer's relaxed hands (world points) for feet `at` facing `yaw` */
export function restHands(at: V3, yaw = 0, up = 0): [V3, V3] {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const p = (lx: number, ly: number, lz: number): V3 => [at[0] + lx * c + lz * s, at[1] + ly, at[2] - lx * s + lz * c];
  return [p(0.08, 0.86 + up, -0.27), p(0.08, 0.86 + up * 0.4, 0.27)];
}

/** the people of the site: men at the huts and by the stone resting place (feet, facing) */
export const CAMP_MEN: { at: V3; yaw: number; turban: string }[] = [
  { at: [-84, 0, 3], yaw: 0.3, turban: "#f2ede0" }, { at: [-86.5, 0, -2.5], yaw: -0.2, turban: "#d9832b" }, { at: [-89, 0, 1], yaw: 0.1, turban: "#b8362b" },
  { at: [-92, 0, 6], yaw: 0.6, turban: "#efe6cf" }, { at: [-95, 0, -1], yaw: 0, turban: "#c9a43a" },
];

/** today's visitors on the court (feet, facing, shirt) */
export const VISITORS: { at: V3; yaw: number; shirt: string }[] = [
  [18, 34, -1.6, "#d84a3a"], [21, 36, -1.2, "#f2c14e"], [-12, 32, 0.4, "#3a6fb0"], [-9, 38, 0.9, "#f4f0e6"], [4, 44, 1.6, "#2f8a6a"],
  [30, 20, 2.6, "#e07a2f"], [-26, 22, -0.6, "#7a3fa0"], [-30, 26, 0.2, "#f4f0e6"], [8, 26, -2.2, "#c23a6a"], [36, 40, 3.0, "#3f9ad1"],
].map(([x, z, y, c]) => ({ at: [x as number, 0, z as number] as V3, yaw: y as number, shirt: c as string }));

export const Visitors: React.FC<{ t: number; skip?: number[] }> = ({ t, skip = [] }) => (
  <group>
    {VISITORS.map((v, i) => skip.includes(i) ? null : (
      <Person key={i} feet={v.at} yaw={v.yaw} hands={restHands(v.at, v.yaw, i % 3 === 0 ? 0.25 + 0.05 * Math.sin(t * 0.08 + i) : 0)} lean={0.04 + 0.02 * Math.sin(t * 0.05 + i)} shirt={v.shirt} />
    ))}
  </group>
);

export default {};
