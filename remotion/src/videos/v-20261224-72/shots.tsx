// Shared views and helpers for v-20261224-72. Two stages: the field (metres, the rig at the origin, its hole at HOLE,
// the ground cut open on x = HX toward the camera) and the hole bottom (the hammer's frame at DTH_SCALE, cut open toward
// +z). The hook's close view of the casing mouth is also where the last beat ends (the loop).
import React from "react";
import type { V3 } from "../../three/daylight/stage";
import { BoreRig, BoreSection, DthHammer, DTH_SCALE, HX, type Layer } from "./props";

/** the close view of the casing mouth from behind the rig (frame 0, and the loop's end) */
export const MOUTH = { pos: [-8.3, 1.05, 1.7] as V3, look: [HX, 1.35, 0] as V3, fov: 50 };
/** the wide view of the rig in its field */
export const RIG_WIDE = { pos: [-21, 6.2, 11.5] as V3, look: [-3.4, 4.4, -0.8] as V3, fov: 46 };
/** where the villagers stand: at the plot's edge beside the compressor, ten metres from the hole */
export const CROWD: V3 = [1.5, 0, -10.5];

/** the hole while drilling, and the ground it goes through */
export const DRILL_HOLE = 9.5;
export const DRILL_D = 10.6;
export const DRILL_LAYERS: Layer[] = [{ to: 3.6, kind: "soil" }, { to: DRILL_D, kind: "rock" }];
/** the finished hole for the payoff and the share: soil, rock, the water-bearing layer, rock */
export const DEEP_HOLE = 13;
export const DEEP_D = 14.2;
export const DEEP_LAYERS: Layer[] = [{ to: 3.6, kind: "soil" }, { to: 10.4, kind: "rock" }, { to: 11.9, kind: "wet" }, { to: DEEP_D, kind: "rock" }];
export const TRENCH_W = 9;

/** the drill string's turn (radians) at frame f: about half a turn a second, as a DTH string turns */
export const drillSpin = (f: number, rate = 0.11) => f * rate;
/** the rotary head feeding down slowly as the hole deepens */
export const headAt = (f: number, from = 0.46) => from - 0.0006 * f;

/** the piston's height 0 (on the bit) .. 1 (top of stroke) at frame f, striking every `period` frames from `start`
 * (rises on the air, slams down in the last fifth); strikes at start + n·period */
export function pistonAt(f: number, start: number, period: number): number {
  if (f < start) return 0;
  const u = ((f - start) % period) / period;
  return u < 0.8 ? 1 - Math.pow(1 - u / 0.8, 2) : 1 - Math.pow((u - 0.8) / 0.2, 2);
}
/** frames since the last strike (piston on the bit), large before the first */
export const sinceStrike = (f: number, start: number, period: number) => (f < start ? 1e9 : (f - start) % period);
/** the n-th strike frames from `start` every `period` frames, up to `end` */
export const strikes = (start: number, period: number, end: number) => Array.from({ length: Math.max(0, Math.floor((end - start) / period) + 1) }, (_, i) => start + i * period);

/** the rig drilling over its hole (mast up, compressor beside it) */
export const Rig: React.FC<{ f: number; headY?: number; spin?: number; heap?: number; on?: boolean }> = ({ f, headY, spin, heap = 0.6, on = true }) => (
  <BoreRig mast={1} headY={headY ?? headAt(f)} spin={spin ?? drillSpin(f)} heap={heap} compressorOn={on} />
);
/** the hammer at the bottom of the field's section (metres, hole bottom at 0) */
export const Hammer: React.FC<{ spin: number; piston?: number; cut?: number }> = ({ spin, piston = 0, cut = 0 }) => (
  <group rotation-y={spin}><DthHammer cut={cut} piston={piston} spin={0} pipe={false} /></group>
);
/** the hole bottom in section at stage scale: the rock (its exhaust air `out`, chips blown up the gap `chips`, water
 * seeping `wet`) and the hammer working in it (the air driving it `air`); the hammer's air and the exhaust are separate,
 * so the air can drive the piston before the viewer sees where it goes after */
export const Bottom: React.FC<{ piston?: number; spin?: number; air?: number; out?: number; chips?: number; wet?: number; t: number; lift?: number }> = ({ piston = 0, spin = 0, air = 0, out = 0, chips = 0, wet = 0, t, lift = 0 }) => (
  <group scale={DTH_SCALE}>
    <BoreSection cut={1} chips={chips} air={out} wet={wet} t={t} />
    <DthHammer cut={1} piston={piston} spin={spin} air={air} t={t} lift={lift} />
  </group>
);
export default {};
