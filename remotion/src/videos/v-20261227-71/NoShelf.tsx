// NoShelf: "पर जहाँ पहाड़ी अचानक बहुत तेज़ उठे, वहाँ उल्टी चाल भी काम न आए?"
// Cut higher up the line, to the ridge behind the zig-zag: the line comes in out of the cedars toward a small hill
// that rises suddenly into a steep green cone. "पहाड़ी": the morning mist in front of it lifts away and the cone stands
// there, steep, the little train puffing toward its foot. "तेज़": the camera comes in to a medium as the train slows at
// the foot of the steep slope, steam labouring, cylinder cocks hissing; "उल्टी": a see-through Z tries to lay itself up
// the cone's side, leg after leg, but every leg comes out just as steep, turns red and fades. The loop is not laid yet:
// only a plain stretch of track runs to the foot.
import React, { useMemo } from "react";
import type { SceneProps } from "../../scenes/kit";
import { motion } from "../../flat/kit";
import { camPath, conePoint, GhostTrack, HillSet, HillWorld, K, LegGlow, Mist, NOSH_END_S, routeLoop, smooth, TrainOn, view, type Pose } from "./hillset";
import type { V3 } from "../../three/daylight/stage";

/** the cone beat's views: from beyond the ridge's +x end, looking back across the knoll toward the valley */
export const NOSHELF_WIDE: Pose = view([10, 22, -41], 138, 34, 66, 40);
export const NOSHELF_MED: Pose = view([10, 21, -43], 136, 36, 52, 38);

/** the face of the cone toward the camera (radians round from +x toward +z) */
const A0 = -0.96;
/** the would-be Z up the cone's side: corners at (radius, angle) */
const CORNERS: [number, number][] = [[9.4, A0 - 0.62], [6.6, A0 + 0.55], [4.0, A0 - 0.5], [1.8, A0 + 0.32]];
function zPath() {
  const pts: V3[] = [];
  for (let i = 0; i < CORNERS.length - 1; i++) {
    const [r0, a0] = CORNERS[i]!, [r1, a1] = CORNERS[i + 1]!;
    for (let k = 0; k < 24; k++) { const t = k / 24; pts.push(conePoint(r0 + (r1 - r0) * t, a0 + (a1 - a0) * t, 0.35)); }
  }
  const [rl, al] = CORNERS[CORNERS.length - 1]!;
  pts.push(conePoint(rl, al, 0.35));
  const cum = [0];
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1]!, b = pts[i]!; cum.push(cum[i - 1]! + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
  const len = cum[cum.length - 1]!;
  const at = (u: number): V3 => {
    const x = Math.min(Math.max(0, u), len);
    let i = 1;
    while (i < cum.length - 1 && cum[i]! < x) i++;
    const a = pts[i - 1]!, b = pts[i]!, t = (x - cum[i - 1]!) / Math.max(1e-6, cum[i]! - cum[i - 1]!);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  };
  return { at, len };
}

const NoShelf: React.FC<SceneProps> = (p) => {
  const m = motion(p);
  const f = m.t;
  const end = p.beat.frames;
  const ph = m.at("पहाड़ी", 23);
  const te = Math.max(m.at("तेज़", 53), ph + 12);
  const ul = Math.max(m.at("उल्टी", 83), te + 12);

  // in toward the foot, slowing; then labouring, barely moving
  const foot = te + 25;
  const u = Math.min(1, f / foot);
  const s = f <= foot ? 14 + 12 * (1 - (1 - u) * (1 - u)) : 26 + (NOSH_END_S - 26) * ((f - foot) / Math.max(1, end - foot));
  const z = useMemo(zPath, []);
  // "काम": the ghost Z turns red and falls away
  const ka = Math.max(m.at("काम", ul + 24), ul + 14);
  const draw = smooth(ul, ka, f);
  const failed = f >= ka;
  const fade = 1 - smooth(ka + 6, Math.min(end - 2, ka + 30), f);

  const cam = camPath(f, [K(0, NOSHELF_WIDE), K(te, NOSHELF_MED, 32)], 20, 0, end);
  return (
    <HillWorld f={f} pose={cam}>
      <HillSet throw={0} loop={false} t={f + 1300} mist={0} />
      <Mist at={[16, 23, -38]} t={f} k={1 - smooth(ph - 4, ph + 14, f)} r={11} n={16} seed="veil" />
      <GhostTrack pts={z.at} len={z.len} k={draw} o={fade} color={failed ? "#ff7a62" : "#bfe8ff"} id="cz" />
      {/* "काम": every leg of the would-be Z flares red, just as steep as the hill, and fades */}
      <LegGlow path={z.at} len={z.len} k={draw} o={failed ? fade * (0.75 + 0.25 * Math.sin((f - ka) * 0.5)) : 0} color="#ff3b30" w={1.5} lift={0.3} id="czr" />
      <TrainOn route={routeLoop} hit={te + 1300} d={s} dir={1} t={f + 1300} work={f < te ? 0.6 : 1} drain={smooth(te, te + 8, f)} />
    </HillWorld>
  );
};
export default NoShelf;
